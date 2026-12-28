// Each workspace window hosts Studio and the document assistant together.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod messages;
mod studio;
mod sessions;
mod updates;
mod chrome;

use std::path::{Path, PathBuf};
use sessions::Desktop;

use serde::Serialize;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::webview::{DownloadEvent, NewWindowResponse, PageLoadEvent};
use tauri::{AppHandle, Manager, RunEvent, State, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_dialog::DialogExt;

const NEW_WINDOW: &str = "new-window";
const OPEN_WORKSPACE: &str = "open-workspace";
const RECENT_LIMIT: usize = 12;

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
    let desktop = app.state::<Desktop>();
    let _recent = desktop.recents.lock().unwrap();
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

fn focused_window(app: &AppHandle) -> Option<WebviewWindow> {
    app.webview_windows().into_values().find(|window| window.is_focused().unwrap_or(false))
}

fn example_workspace(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_local_data_dir().ok().map(|dir| dir.join("gallery-workspace"))
}

fn prepare_examples(app: &AppHandle, runtime: &studio::Runtime, workspace: &Path) -> Result<(), studio::LaunchError> {
    if example_workspace(app).map(|root| root.canonicalize().unwrap_or(root)).as_deref() != Some(workspace) {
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

fn show_launcher(app: &AppHandle, label: &str, query: &[(&str, &str)]) {
    let desktop = app.state::<Desktop>();
    let Some(mut url) = desktop.launcher.get().cloned() else { return };
    url.query_pairs_mut().clear().extend_pairs(query);
    if let Some(window) = app.get_webview_window(label) {
        let _ = window.set_title(messages::current().title);
        let _ = window.navigate(url);
    }
}

#[tauri::command]
fn launcher_state(app: AppHandle, window: WebviewWindow, desktop: State<'_, Desktop>) -> LauncherState {
    let starting = desktop.sessions.lock().unwrap().windows.get(window.label()).and_then(|view| view.starting.clone());
    let _recent = desktop.recents.lock().unwrap();
    LauncherState { locale: messages::locale(), recent: read_recent(&app), starting }
}

fn last_workspace(app: &AppHandle) -> Option<PathBuf> {
    let recent = read_recent(app);
    if recent.is_empty() {
        example_workspace(app)
    } else {
        recent.first().map(PathBuf::from).filter(|path| path.is_dir())
    }
}

#[tauri::command]
fn forget_workspace(app: AppHandle, path: String) -> Vec<String> {
    let desktop = app.state::<Desktop>();
    let _recent = desktop.recents.lock().unwrap();
    let mut recent = read_recent(&app);
    recent.retain(|other| other != &path);
    write_recent(&app, &recent);
    recent
}

#[tauri::command]
async fn choose_workspace(app: AppHandle, window: WebviewWindow) -> Option<String> {
    let picked = app.dialog().file().set_parent(&window).set_title(messages::current().open_workspace).blocking_pick_folder()?;
    picked.into_path().ok().map(|path| path.to_string_lossy().to_string())
}

#[tauri::command]
async fn open_workspace(window: WebviewWindow, path: String) -> Result<(), String> {
    sessions::open(window, path.into(), None).await.map_err(|error| error.code().into())
}

#[tauri::command]
fn show_details(window: WebviewWindow) {
    let desktop = window.state::<Desktop>();
    let log = desktop.sessions.lock().unwrap().windows.get(window.label()).and_then(|view| view.log.clone());
    if let Some(log) = log {
        let _ = tauri_plugin_opener::open_path(log, None::<&str>);
    }
}

fn is_loopback(url: &Url) -> bool {
    matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]" | "::1"))
}

fn menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let t = messages::current();
    let new = MenuItem::with_id(app, NEW_WINDOW, t.new_window, true, Some("CmdOrCtrl+Shift+N"))?;
    let close = PredefinedMenuItem::close_window(app, Some(t.close_window))?;
    let open = MenuItem::with_id(app, OPEN_WORKSPACE, t.open_workspace, true, Some("CmdOrCtrl+Shift+O"))?;
    let check_updates = updates::menu_item(app)?;
    #[cfg(not(target_os = "macos"))]
    let workspace = Submenu::with_items(app, t.workspace, true, &[&new, &open, &close, &check_updates, &PredefinedMenuItem::separator(app)?, &PredefinedMenuItem::quit(app, Some(t.quit))?])?;
    #[cfg(target_os = "macos")]
    let workspace = Submenu::with_items(app, t.workspace, true, &[&new, &open, &PredefinedMenuItem::separator(app)?, &close])?;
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
    let window = Submenu::with_id_and_items(app, tauri::menu::WINDOW_SUBMENU_ID, t.window, true, &[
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
            &PredefinedMenuItem::quit(app, Some(t.quit))?,
        ])?;
        return Menu::with_items(app, &[&about, &workspace, &edit, &window]);
    }
    #[cfg(not(target_os = "macos"))]
    Menu::with_items(app, &[&workspace, &edit, &window])
}

fn create_window(app: &AppHandle, workspace: Option<PathBuf>, fragment: Option<String>) -> tauri::Result<WebviewWindow> {
    let desktop = app.state::<Desktop>();
    let label = format!("studio-{}", desktop.next_id());
    let starting = workspace.as_ref().map(|path| path.to_string_lossy().into_owned());
    desktop.sessions.lock().unwrap().windows.insert(label.clone(), sessions::View::new(starting));
    let builder = WebviewWindowBuilder::new(app, &label, WebviewUrl::App("index.html".into()));
    #[cfg(target_os = "macos")]
    let builder = builder.title_bar_style(tauri::TitleBarStyle::Overlay).hidden_title(true);
    let builder = if let Some(parent) = focused_window(app) {
        // Offset new windows while keeping them on the current display.
        if let (Ok(position), Ok(scale), Ok(size), Ok(monitor)) = (parent.outer_position(), parent.scale_factor(), parent.inner_size(), parent.current_monitor()) {
            let mut origin = position.to_logical::<f64>(scale);
            let size = size.to_logical::<f64>(scale);
            if let Some(monitor) = monitor {
                let bounds = monitor.work_area();
                let start = bounds.position.to_logical::<f64>(scale);
                let end = bounds.size.to_logical::<f64>(scale);
                origin.x = (origin.x + 24.0).min(start.x + end.width - size.width).max(start.x);
                origin.y = (origin.y + 24.0).min(start.y + end.height - size.height).max(start.y);
            }
            builder.position(origin.x, origin.y).inner_size(size.width, size.height)
        } else { builder }
    } else { builder.inner_size(1440.0, 900.0) };
    let window = builder
        // Let the WebView deliver HTML dragover/drop to BlockNote and the document tree.
        // Tauri's native file-drop handler consumes even drags without files on macOS.
        .disable_drag_drop_handler()
        .title(messages::current().title)
        .initialization_script(include_str!("../../build/ui/bridge.js"))
        .initialization_script_for_all_frames(include_str!("../../build/ui/scroll.js"))
        .min_inner_size(720.0, 480.0)
        .on_document_title_changed(|window, title| {
            let desktop = window.state::<Desktop>();
            let workspace = desktop.sessions.lock().unwrap().studio(window.label()).map(|running| running.workspace.clone());
            if let Some(workspace) = workspace {
                let name = workspace.file_name().unwrap_or_default().to_string_lossy();
                if let Some(document) = title.strip_suffix(" — Presmium") {
                    let _ = window.set_title(&format!("{document} — {name}"));
                } else if title == "Presmium" {
                    let _ = window.set_title(&format!("{name} — {}", messages::current().title));
                }
            }
        })
        .on_page_load(|window, payload| {
            let page = payload.url();
            if !matches!(payload.event(), PageLoadEvent::Finished) || page.path() != "/" { return; }
            let desktop = window.state::<Desktop>();
            let login = desktop.sessions.lock().unwrap().windows.get_mut(window.label())
                .and_then(|view| view.login.take_if(|url| url.origin() == page.origin()));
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
        .build().inspect_err(|_| { desktop.sessions.lock().unwrap().windows.remove(&label); })?;
    if let Ok(url) = window.url() { let _ = desktop.launcher.set(url); }
    if let Some(path) = workspace { start_window(window.clone(), path, fragment); }
    Ok(window)
}

fn start_window(window: WebviewWindow, path: PathBuf, fragment: Option<String>) {
    tauri::async_runtime::spawn(async move {
        if let Err(error) = sessions::open(window.clone(), path, fragment).await {
            let desktop = window.state::<Desktop>();
            if let Some(view) = desktop.sessions.lock().unwrap().windows.get_mut(window.label()) {
                view.starting = None;
            }
            show_launcher(window.app_handle(), window.label(), &[("error", error.code())]);
        }
    });
}

fn new_window(app: &AppHandle, workspace: Option<PathBuf>) {
    let handle = app.clone();
    let _ = app.run_on_main_thread(move || {
        if let Err(error) = create_window(&handle, workspace, None) {
            eprintln!("Could not open Studio window: {error}");
        }
    });
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| new_window(app, None)))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Desktop::default())
        .manage(updates::Updates::default())
        .invoke_handler(tauri::generate_handler![launcher_state, forget_workspace, choose_workspace, open_workspace, show_details,
            chrome::open_document_window, chrome::desktop_state, chrome::activate_app_update, chrome::drag_window, chrome::toggle_window, chrome::set_presentation_fullscreen])
        .menu(|app| menu(app))
        .on_menu_event(|app, event| {
            if event.id() == updates::CHECK_UPDATES { updates::check(app.clone(), true); }
            if event.id() == NEW_WINDOW { new_window(app, None); }
            if event.id() == OPEN_WORKSPACE {
                let app = app.clone();
                let source = focused_window(&app);
                let mut dialog = app.dialog().file().set_title(messages::current().open_workspace);
                if let Some(window) = &source { dialog = dialog.set_parent(window); }
                dialog.pick_folder(move |picked| {
                    let Some(path) = picked.and_then(|picked| picked.into_path().ok()) else { return };
                    if let Some(window) = source {
                        let desktop = app.state::<Desktop>();
                        let available = {
                            let sessions = desktop.sessions.lock().unwrap();
                            sessions.is_idle(window.label())
                        };
                        if available {
                            show_launcher(&app, window.label(), &[("workspace", &path.to_string_lossy())]);
                            return;
                        }
                    }
                    new_window(&app, Some(path));
                });
            }
        })
        .setup(|app| {
            create_window(app.handle(), last_workspace(app.handle()), None)?;
            updates::start(app.handle());
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("Presmium Studio could not start");

    app.run(|app, event| {
        match event {
            RunEvent::WindowEvent { label, event: tauri::WindowEvent::Resized(_), .. } => {
                if let Some(window) = app.get_webview_window(&label) { chrome::publish(&window); }
            }
            RunEvent::WindowEvent { label, event: tauri::WindowEvent::Destroyed, .. } => sessions::close_window(app, &label),
            RunEvent::Exit => {
                updates::stop(app);
                sessions::stop_all(app);
            }
            _ => {}
        }
    });
}
