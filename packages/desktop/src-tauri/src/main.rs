// The main WebView hosts Studio and the document assistant together.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod messages;
mod studio;
mod updates;
mod chrome;

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Mutex;

use serde::Serialize;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::webview::{DownloadEvent, NewWindowResponse, PageLoadEvent};
use tauri::{AppHandle, Manager, RunEvent, State, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_dialog::DialogExt;

const MAIN: &str = "main";
const OPEN_WORKSPACE: &str = "open-workspace";
const RECENT_LIMIT: usize = 12;

#[derive(Default)]
struct Desktop {
    running: Mutex<Option<studio::Running>>,
    login: Mutex<Option<Url>>,
    opening: tauri::async_runtime::Mutex<()>,
    /// Which start the running Studio came from, so an old one ending does not disturb a newer one.
    generation: AtomicU64,
    current: AtomicU64,
    focus_after_fullscreen: AtomicBool,
    /// The launcher page's address, to return to it from Studio.
    launcher: Mutex<Option<Url>>,
    /// Startup is owned by the app, even if the launcher's first paint is still pending.
    starting: Mutex<Option<String>>,
}

#[derive(Serialize)]
struct LauncherState {
    locale: &'static str,
    recent: Vec<String>,
    starting: Option<String>,
}

fn recent_file(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|dir| dir.join("workspaces.json"))
}

fn read_recent(app: &AppHandle) -> Vec<String> {
    recent_file(app)
        .and_then(|file| std::fs::read_to_string(file).ok())
        .and_then(|text| serde_json::from_str::<Vec<String>>(&text).ok())
        .unwrap_or_default()
}

fn write_recent(app: &AppHandle, recent: &[String]) {
    if let Some(file) = recent_file(app) {
        if let Some(dir) = file.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        if let Ok(text) = serde_json::to_string_pretty(recent) {
            let _ = std::fs::write(file, text);
        }
    }
}

fn remember(app: &AppHandle, workspace: &Path) {
    let path = workspace.to_string_lossy().to_string();
    let mut recent = read_recent(app);
    recent.retain(|other| other != &path);
    recent.insert(0, path);
    recent.truncate(RECENT_LIMIT);
    write_recent(app, &recent);
}

fn runtime(app: &AppHandle) -> Option<studio::Runtime> {
    let exe = std::env::current_exe().ok()?;
    let node = exe.parent()?.join(if cfg!(windows) { "presmium-node.exe" } else { "presmium-node" });
    let editor = app.path().resource_dir().ok()?.join("runtime/editor.mjs");
    let log = app.path().app_log_dir().ok()?.join("studio.log");
    Some(studio::Runtime { node, editor, log })
}

fn main_window(app: &AppHandle) -> Option<WebviewWindow> {
    app.get_webview_window(MAIN)
}

fn navigate_studio(app: &AppHandle, workspace: &Path, url: Url) {
    let name = workspace.file_name().map(|name| name.to_string_lossy().to_string()).unwrap_or_default();
    if let Some(window) = main_window(app) {
        let _ = window.set_title(&format!("{name} — {}", messages::current().title));
        // Establish the local site before Studio's login redirect. WebKit withholds
        // the Strict session cookie on a redirect chain starting at tauri://localhost.
        let mut site = url.clone();
        site.set_query(None);
        *app.state::<Desktop>().login.lock().unwrap() = Some(url);
        let _ = window.navigate(site);
    }
}

fn stop_studio(app: &AppHandle) {
    app.state::<Desktop>().login.lock().unwrap().take();
    if let Some(running) = app.state::<Desktop>().running.lock().unwrap().take() { running.stop(); }
}

fn example_workspace(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_local_data_dir().ok().map(|dir| dir.join("gallery-workspace"))
}

fn current_workspace(app: &AppHandle, workspace: &Path) -> Option<String> {
    let canonical = std::fs::canonicalize(workspace).ok()?;
    let desktop = app.state::<Desktop>();
    let running = desktop.running.lock().unwrap();
    running.as_ref().filter(|running| std::fs::canonicalize(&running.workspace).ok().as_ref() == Some(&canonical) && running.is_alive()).map(|running| running.url.clone())
}

fn prepare_examples(app: &AppHandle, runtime: &studio::Runtime, workspace: &Path) -> Result<(), studio::LaunchError> {
    if example_workspace(app).as_deref() != Some(workspace) {
        return Ok(());
    }
    // Most opens need neither a Node process nor a copy. Still repair legacy configs and moved app links.
    if workspace.join("presmium.workspace.yaml").is_file() {
        let link = workspace.join("node_modules");
        let linked = std::fs::symlink_metadata(&link).ok().is_some_and(|stat| {
            if stat.file_type().is_symlink() {
                let expected = app.path().resource_dir().ok().and_then(|dir| std::fs::canonicalize(dir.join("runtime/node_modules")).ok());
                expected.is_some() && std::fs::canonicalize(&link).ok() == expected
            } else { stat.is_dir() }
        });
        let legacy = std::fs::read_to_string(workspace.join("tsconfig.json")).ok()
            .and_then(|text| serde_json::from_str::<serde_json::Value>(&text).ok())
            .is_some_and(|config| config.get("extends").and_then(|value| value.as_str()) == Some("../../tsconfig.base.json") && !workspace.join("../../tsconfig.base.json").is_file());
        if linked && !legacy { return Ok(()); }
    }
    let prepare = || -> std::io::Result<()> {
        let resources = app.path().resource_dir().map_err(std::io::Error::other)?;
        let mut command = std::process::Command::new(&runtime.node);
        command.arg(resources.join("gallery.mjs"))
            .arg(resources.join("gallery"))
            .arg(workspace)
            .arg(resources.join("runtime/node_modules"));
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x0800_0000);
        }
        let output = command.output()?;
        if output.status.success() { return Ok(()); }
        Err(std::io::Error::other(String::from_utf8_lossy(&output.stderr).into_owned()))
    };
    prepare().map_err(|error| {
        if let Some(dir) = runtime.log.parent() { let _ = std::fs::create_dir_all(dir); }
        let _ = std::fs::write(&runtime.log, format!("Could not prepare example workspace: {error}\n"));
        studio::LaunchError::ExamplesFailed
    })
}

/// Back to the launcher page, with what it should do there.
fn show_launcher(app: &AppHandle, query: &[(&str, &str)]) {
    let desktop = app.state::<Desktop>();
    let Some(mut url) = desktop.launcher.lock().unwrap().clone() else { return };
    url.query_pairs_mut().clear().extend_pairs(query);
    if let Some(window) = main_window(app) {
        let _ = window.set_title(messages::current().title);
        let _ = window.navigate(url);
    }
}

// Recovery can be requested while the native window is still being built. Queue it on
// the UI thread so the launcher URL and main window are both available by then.
fn show_error(app: &AppHandle, code: String) {
    let handle = app.clone();
    let _ = app.run_on_main_thread(move || show_launcher(&handle, &[("error", &code)]));
}

#[tauri::command]
fn launcher_state(app: AppHandle, desktop: State<'_, Desktop>) -> LauncherState {
    LauncherState { locale: messages::locale(), recent: read_recent(&app), starting: desktop.starting.lock().unwrap().clone() }
}

fn reopen_last(app: &AppHandle) {
    let recent = read_recent(app);
    let path = if recent.is_empty() {
        example_workspace(app).map(|path| path.to_string_lossy().to_string())
    } else {
        recent.first().filter(|path| Path::new(path).is_dir()).cloned()
    };
    let Some(path) = path else { return };
    *app.state::<Desktop>().starting.lock().unwrap() = Some(path.clone());
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let result = open_workspace(app.clone(), path).await;
        *app.state::<Desktop>().starting.lock().unwrap() = None;
        if let Err(code) = result { show_error(&app, code); }
    });
}

#[tauri::command]
fn forget_workspace(app: AppHandle, path: String) -> Vec<String> {
    let mut recent = read_recent(&app);
    recent.retain(|other| other != &path);
    write_recent(&app, &recent);
    recent
}

#[tauri::command]
async fn choose_workspace(app: AppHandle) -> Option<String> {
    let picked = app.dialog().file().set_title(messages::current().open_workspace).blocking_pick_folder()?;
    picked.into_path().ok().map(|path| path.to_string_lossy().to_string())
}

#[tauri::command]
async fn open_workspace(app: AppHandle, path: String) -> Result<(), String> {
    let desktop = app.state::<Desktop>();
    let _opening = desktop.opening.lock().await;
    let workspace = PathBuf::from(&path);
    if let Some(url) = current_workspace(&app, &workspace) {
        if let Some(window) = main_window(&app) {
            if window.url().ok().is_some_and(|current| chrome::is_launcher(&app, &current)) {
                if let Ok(url) = Url::parse(&url) { navigate_studio(&app, &workspace, url); }
            }
            let _ = window.set_focus();
        }
        return Ok(());
    }
    let runtime = runtime(&app).ok_or_else(|| studio::LaunchError::StartFailed.code().to_string())?;
    let log = runtime.log.clone();
    let handle = app.clone();
    let started = tauri::async_runtime::spawn_blocking(move || {
        let desktop = handle.state::<Desktop>();
        prepare_examples(&handle, &runtime, &workspace)?;
        let previous = {
            let mut active = desktop.running.lock().unwrap();
            desktop.current.store(0, Ordering::SeqCst);
            active.take()
        };
        if let Some(previous) = previous {
            previous.stop();
        }
        let generation = desktop.generation.fetch_add(1, Ordering::SeqCst) + 1;
        let ended = handle.clone();
        // Only Linux ties PDEATHSIG to the lifetime of the spawning thread. Elsewhere
        // the sidecar can start on this worker while the main thread constructs WebKit.
        #[cfg(not(target_os = "linux"))]
        let spawn = |mut command: std::process::Command| command.spawn();
        #[cfg(target_os = "linux")]
        let spawner = handle.clone();
        #[cfg(target_os = "linux")]
        let spawn = move |mut command: std::process::Command| {
            let (sent, spawned) = std::sync::mpsc::channel();
            spawner
                .run_on_main_thread(move || {
                    let _ = sent.send(command.spawn());
                })
                .map_err(std::io::Error::other)?;
            spawned.recv().map_err(std::io::Error::other)?
        };
        let ready = handle.clone();
        let opened = workspace.clone();
        studio::start(&runtime, &workspace, spawn, move || remember(&ready, &opened), move || {
            let desktop = ended.state::<Desktop>();
            let gone = {
                let mut active = desktop.running.lock().unwrap();
                if desktop.current.load(Ordering::SeqCst) != generation {
                    return;
                }
                active.take()
            };
            if let Some(gone) = gone {
                gone.stop();
            }
            show_error(&ended, "studio-ended".into());
        })
        .map(|running| (generation, running))
    })
    .await
    .map_err(|_| studio::LaunchError::StartFailed.code().to_string())?;

    let (generation, running) = started.map_err(|error| error.code().to_string())?;
    let url = match studio::local_launch_url(&running.url) {
        Ok(url) => url,
        Err(error) => {
            let _ = tauri::async_runtime::spawn_blocking(move || running.stop()).await;
            studio::log_session_error(&log, error);
            return Err(studio::LaunchError::StartFailed.code().to_string());
        }
    };
    let workspace = running.workspace.clone();
    {
        let mut active = desktop.running.lock().unwrap();
        if !running.is_alive() {
            studio::log_session_error(&log, "Studio exited before the workbench opened");
            return Err(studio::LaunchError::StartFailed.code().to_string());
        }
        desktop.current.store(generation, Ordering::SeqCst);
        *active = Some(running);
    }
    let handle = app.clone();
    app.run_on_main_thread(move || {
        if handle.state::<Desktop>().current.load(Ordering::SeqCst) == generation {
            navigate_studio(&handle, &workspace, url);
        }
    }).map_err(|_| studio::LaunchError::StartFailed.code().to_string())
}

/// The details of a failed start: Studio's output, in the system's viewer for text.
#[tauri::command]
fn show_details(app: AppHandle) {
    if let Some(runtime) = runtime(&app) {
        let _ = tauri_plugin_opener::open_path(&runtime.log, None::<&str>);
    }
}

fn is_loopback(url: &Url) -> bool {
    matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]" | "::1"))
}

fn menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let t = messages::current();
    let open = MenuItem::with_id(app, OPEN_WORKSPACE, t.open_workspace, true, Some("CmdOrCtrl+Shift+O"))?;
    let check_updates = updates::menu_item(app)?;
    #[cfg(not(target_os = "macos"))]
    let workspace = Submenu::with_items(app, t.workspace, true, &[&open, &check_updates, &PredefinedMenuItem::separator(app)?, &PredefinedMenuItem::quit(app, Some(t.quit))?])?;
    #[cfg(target_os = "macos")]
    let workspace = Submenu::with_items(app, t.workspace, true, &[&open, &PredefinedMenuItem::separator(app)?, &PredefinedMenuItem::quit(app, Some(t.quit))?])?;
    // macOS routes copy, paste and undo through the Edit menu; without it these shortcuts do nothing in the page.
    let edit = Submenu::with_items(app, t.edit, true, &[
        &PredefinedMenuItem::undo(app, None)?,
        &PredefinedMenuItem::redo(app, None)?,
        &PredefinedMenuItem::separator(app)?,
        &PredefinedMenuItem::cut(app, None)?,
        &PredefinedMenuItem::copy(app, None)?,
        &PredefinedMenuItem::paste(app, None)?,
        &PredefinedMenuItem::select_all(app, None)?,
    ])?;
    let window = Submenu::with_items(app, t.window, true, &[
        &PredefinedMenuItem::minimize(app, None)?,
        &PredefinedMenuItem::fullscreen(app, None)?,
    ])?;
    #[cfg(target_os = "macos")]
    {
        let about = Submenu::with_items(app, t.title, true, &[
            &PredefinedMenuItem::about(app, None, None)?,
            &check_updates,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::services(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::hide(app, None)?,
            &PredefinedMenuItem::hide_others(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, None)?,
        ])?;
        return Menu::with_items(app, &[&about, &workspace, &edit, &window]);
    }
    #[cfg(not(target_os = "macos"))]
    Menu::with_items(app, &[&workspace, &edit, &window])
}

fn create_window(app: &AppHandle) -> tauri::Result<WebviewWindow> {
    let builder = WebviewWindowBuilder::new(app, MAIN, WebviewUrl::App("index.html".into()));
    #[cfg(target_os = "macos")]
    let builder = builder.title_bar_style(tauri::TitleBarStyle::Overlay).hidden_title(true);
    let window = builder
        // Let the WebView deliver HTML dragover/drop to BlockNote and the document tree.
        // Tauri's native file-drop handler consumes even drags without files on macOS.
        .disable_drag_drop_handler()
        .title(messages::current().title)
        .initialization_script(include_str!("../../build/ui/bridge.js"))
        .initialization_script_for_all_frames(include_str!("../../build/ui/scroll.js"))
        .inner_size(1440.0, 900.0)
        .min_inner_size(720.0, 480.0)
        .on_page_load(|window, payload| {
            let page = payload.url();
            if window.label() != MAIN || !matches!(payload.event(), PageLoadEvent::Finished) || page.path() != "/" { return; }
            let desktop = window.state::<Desktop>();
            let login = desktop.login.lock().unwrap().take_if(|url| url.origin() == page.origin());
            if let Some(url) = login {
                let _ = window.navigate(url);
            }
        })
        // Links out of Studio open in the browser; its own pages (presenting, previews) stay in the app.
        .on_new_window(move |url, _features| {
            if is_loopback(&url) || url.as_str() == "about:blank" {
                return NewWindowResponse::Allow;
            }
            if matches!(url.scheme(), "http" | "https" | "mailto") {
                let _ = tauri_plugin_opener::open_url(url.as_str(), None::<&str>);
            }
            NewWindowResponse::Deny
        })
        // Exports land in the Downloads folder and are shown there.
        .on_download(|webview, event| {
            match event {
                DownloadEvent::Requested { url, destination } => {
                    if !destination.is_absolute() {
                        if let Ok(downloads) = webview.app_handle().path().download_dir() {
                            let name = destination
                                .file_name()
                                .map(|name| name.to_os_string())
                                .or_else(|| url.path_segments().and_then(|mut segments| segments.next_back()).filter(|name| !name.is_empty()).map(Into::into))
                                .unwrap_or_else(|| "download".into());
                            *destination = downloads.join(name);
                        }
                    }
                }
                DownloadEvent::Finished { path: Some(path), success: true, .. } => {
                    let _ = tauri_plugin_opener::reveal_item_in_dir(path);
                }
                _ => {}
            }
            true
        })
        .build()?;
    *app.state::<Desktop>().launcher.lock().unwrap() = window.url().ok();
    Ok(window)
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = main_window(app) {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Desktop::default())
        .manage(updates::Updates::default())
        .invoke_handler(tauri::generate_handler![launcher_state, forget_workspace, choose_workspace, open_workspace, show_details,
            chrome::desktop_state, chrome::activate_app_update, chrome::drag_window, chrome::toggle_window, chrome::set_presentation_fullscreen])
        .menu(|app| menu(app))
        .on_menu_event(|app, event| {
            if event.id() == updates::CHECK_UPDATES { updates::check(app.clone(), true); }
            if event.id() == OPEN_WORKSPACE {
                let app = app.clone();
                app.dialog().file().set_title(messages::current().open_workspace).pick_folder(move |picked| {
                    if let Some(path) = picked.and_then(|picked| picked.into_path().ok()) {
                        if current_workspace(&app, &path).is_some() {
                            if let Some(window) = main_window(&app) { let _ = window.set_focus(); }
                        } else {
                            show_launcher(&app, &[("workspace", &path.to_string_lossy())]);
                        }
                    }
                });
            }
        })
        .setup(|app| {
            reopen_last(app.handle());
            create_window(app.handle())?;
            updates::start(app.handle());
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("Presmium Studio could not start");

    app.run(|app, event| {
        if let RunEvent::WindowEvent { label, event: tauri::WindowEvent::Resized(_), .. } = &event {
            if label == MAIN { chrome::publish(app); }
        }
        if let RunEvent::Exit = event {
            updates::stop(app);
            stop_studio(app);
        }
    });
}
