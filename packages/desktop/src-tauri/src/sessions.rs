//! A window owns navigation and chrome. Only windows on the same real directory share a Studio.
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Mutex, OnceLock};

use tauri::{AppHandle, Manager, Url, WebviewWindow};

use crate::{messages, prepare_examples, remember, runtime, show_launcher, studio};
use studio::LaunchError;

#[derive(Default)]
pub struct Desktop {
    pub sessions: Mutex<Sessions>,
    pub launcher: OnceLock<Url>,
    pub recents: Mutex<()>,
    serial: AtomicU64,
    // Serialize service startup and final shutdown. A new process must not borrow a dying host.
    opening: tauri::async_runtime::Mutex<()>,
}

#[derive(Default)]
pub struct Sessions {
    pub windows: HashMap<String, View>,
    studios: HashMap<u64, studio::Running>,
}

#[derive(Default)]
pub struct View {
    pub starting: Option<String>,
    pub login: Option<Url>,
    pub focus_after_fullscreen: bool,
    pub log: Option<PathBuf>,
    studio: Option<u64>,
}

impl View {
    pub fn new(starting: Option<String>) -> Self {
        Self { starting, ..Self::default() }
    }
}

impl Desktop {
    pub fn next_id(&self) -> u64 {
        self.serial.fetch_add(1, Ordering::Relaxed) + 1
    }
}

impl Sessions {
    pub fn is_idle(&self, label: &str) -> bool {
        self.windows.get(label).is_some_and(|view| view.studio.is_none() && view.starting.is_none())
    }

    pub fn studio(&self, label: &str) -> Option<&studio::Running> {
        self.studios.get(&self.windows.get(label)?.studio?)
    }

    fn unused(&self, id: u64) -> bool {
        self.windows.values().all(|view| view.studio != Some(id))
    }

    fn detach(&mut self, id: u64) -> Vec<String> {
        let mut labels = Vec::new();
        for (label, view) in &mut self.windows {
            if view.studio == Some(id) {
                view.studio = None;
                view.login = None;
                view.focus_after_fullscreen = false;
                labels.push(label.clone());
            }
        }
        labels
    }
}

pub fn close_window(app: &AppHandle, label: &str) {
    let desktop = app.state::<Desktop>();
    let removed = desktop.sessions.lock().unwrap().windows.remove(label);
    let Some(id) = removed.and_then(|view| view.studio) else { return };
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let desktop = app.state::<Desktop>();
        let _opening = desktop.opening.lock().await;
        stop_unused(&desktop, id).await;
    });
}

async fn stop_unused(desktop: &Desktop, id: u64) {
    let running = {
        let mut sessions = desktop.sessions.lock().unwrap();
        if !sessions.unused(id) {
            return;
        }
        sessions.studios.remove(&id)
    };
    if let Some(running) = running {
        let _ = tauri::async_runtime::spawn_blocking(move || running.stop()).await;
    }
}

pub fn stop_all(app: &AppHandle) {
    let studios = {
        let desktop = app.state::<Desktop>();
        let mut sessions = desktop.sessions.lock().unwrap();
        for view in sessions.windows.values_mut() {
            *view = View::default();
        }
        std::mem::take(&mut sessions.studios)
    };
    for running in studios.into_values() {
        running.stop();
    }
}

fn ended(app: &AppHandle, id: u64) {
    let (gone, labels) = {
        let desktop = app.state::<Desktop>();
        let mut sessions = desktop.sessions.lock().unwrap();
        (sessions.studios.remove(&id), sessions.detach(id))
    };
    if let Some(gone) = gone {
        gone.stop();
    }
    for label in labels {
        show_launcher(app, &label, &[("error", "studio-ended")]);
    }
}

fn start(
    handle: AppHandle,
    workspace: PathBuf,
    id: u64,
    runtime: studio::Runtime,
) -> Result<studio::Running, LaunchError> {
    prepare_examples(&handle, &runtime, &workspace)?;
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
    let log = runtime.log.clone();
    let running = studio::start(&runtime, &workspace, spawn, move || ended(&handle, id))?;
    if let Err(error) = studio::local_launch_url(&running.url) {
        running.stop();
        studio::log_session_error(&log, error);
        return Err(LaunchError::StartFailed);
    }
    Ok(running)
}

fn navigate(window: WebviewWindow, id: u64, workspace: &Path, mut url: Url, fragment: Option<String>) {
    let name = workspace.file_name().unwrap_or_default().to_string_lossy().to_string();
    let handle = window.app_handle().clone();
    let _ = handle.run_on_main_thread(move || {
        url.set_fragment(fragment.as_deref());
        // Establish the local site before the login redirect. WebKit withholds Strict cookies
        // on a redirect chain starting at tauri://localhost.
        let mut site = url.clone();
        site.set_query(None);
        {
            let desktop = window.state::<Desktop>();
            let mut sessions = desktop.sessions.lock().unwrap();
            let Some(view) = sessions.windows.get_mut(window.label()) else { return };
            if view.studio != Some(id) {
                return;
            }
            view.login = Some(url);
        }
        let _ = window.set_title(&format!("{name} — {}", messages::current().title));
        let _ = window.navigate(site);
    });
}

fn attach_existing(
    desktop: &Desktop,
    window: &WebviewWindow,
    workspace: &Path,
    fragment: &mut Option<String>,
) -> Result<bool, LaunchError> {
    let (id, url) = {
        let mut sessions = desktop.sessions.lock().unwrap();
        let Some(view) = sessions.windows.get(window.label()) else { return Ok(true) };
        if view.studio.is_some() {
            return Ok(true);
        }
        let Some((&id, running)) =
            sessions.studios.iter().find(|(_, running)| running.workspace == workspace && running.is_alive())
        else {
            return Ok(false);
        };
        let url = Url::parse(&running.url).map_err(|_| LaunchError::StartFailed)?;
        let log = running.log.clone();
        let view = sessions.windows.get_mut(window.label()).unwrap();
        view.studio = Some(id);
        view.log = Some(log);
        view.starting = None;
        (id, url)
    };
    remember(window.app_handle(), workspace);
    navigate(window.clone(), id, workspace, url, fragment.take());
    Ok(true)
}

pub async fn open(window: WebviewWindow, path: PathBuf, mut fragment: Option<String>) -> Result<(), LaunchError> {
    let app = window.app_handle().clone();
    let desktop = app.state::<Desktop>();
    let workspace = path.canonicalize().unwrap_or(path);

    // A second view can join immediately even if another workspace is still booting.
    let _opening = match desktop.opening.try_lock() {
        Ok(guard) => guard,
        Err(_) => {
            if attach_existing(&desktop, &window, &workspace, &mut fragment)? {
                return Ok(());
            }
            desktop.opening.lock().await
        }
    };
    if attach_existing(&desktop, &window, &workspace, &mut fragment)? {
        return Ok(());
    }

    let id = desktop.next_id();
    let mut runtime = runtime(&app).ok_or(LaunchError::StartFailed)?;
    runtime.log.set_file_name(format!("{}.log", window.label()));
    if let Some(view) = desktop.sessions.lock().unwrap().windows.get_mut(window.label()) {
        view.log = Some(runtime.log.clone());
    }
    let handle = app.clone();
    let root = workspace.clone();
    let running = tauri::async_runtime::spawn_blocking(move || start(handle, root, id, runtime))
        .await
        .map_err(|_| LaunchError::StartFailed)??;
    {
        let mut sessions = desktop.sessions.lock().unwrap();
        if !running.is_alive() {
            return Err(LaunchError::StartFailed);
        }
        sessions.studios.insert(id, running);
    }
    if !attach_existing(&desktop, &window, &workspace, &mut fragment)? {
        return Err(LaunchError::StartFailed);
    }
    // The requester may have closed before the Studio process was ready.
    stop_unused(&desktop, id).await;
    Ok(())
}
