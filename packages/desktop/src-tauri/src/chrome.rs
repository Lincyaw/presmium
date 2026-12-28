//! The remote Studio gets only these bounded chrome actions, never launcher/file/process commands.
use serde::Serialize;
use tauri::{AppHandle, Manager, WebviewWindow};

#[derive(Serialize)]
pub struct DesktopState {
    version: String,
    platform: &'static str,
    fullscreen: bool,
    update: super::updates::UpdateState,
}

fn authorized(app: &AppHandle, window: &WebviewWindow) -> Result<(), String> {
    let url = window.url().map_err(|_| "desktop-origin-denied")?;
    if is_launcher(app, &url) { return Ok(()); }
    let desktop = app.state::<super::Desktop>();
    let sessions = desktop.sessions.lock().unwrap();
    if sessions.studio(window.label()).and_then(|running| tauri::Url::parse(&running.url).ok())
        .is_some_and(|studio| studio.origin() == url.origin() && url.path() == "/") { return Ok(()); }
    Err("desktop-origin-denied".into())
}

fn is_launcher(app: &AppHandle, url: &tauri::Url) -> bool {
    let Some(mut launcher) = app.state::<super::Desktop>().launcher.get().cloned() else { return false };
    let mut candidate = url.clone();
    launcher.set_query(None); launcher.set_fragment(None);
    candidate.set_query(None); candidate.set_fragment(None);
    // `tauri:` has an opaque URL origin, so comparing origin() rejects even the same launcher URL.
    launcher == candidate
}

fn snapshot(app: &AppHandle, window: &WebviewWindow) -> DesktopState {
    DesktopState {
        version: app.package_info().version.to_string(),
        platform: if cfg!(target_os = "macos") { "darwin" } else if cfg!(windows) { "win32" } else { "linux" },
        fullscreen: window.is_fullscreen().unwrap_or(false),
        update: app.state::<super::updates::Updates>().snapshot(),
    }
}

pub fn publish(window: &WebviewWindow) {
    let app = window.app_handle();
    if authorized(app, window).is_err() { return; }
    let state = snapshot(app, window);
    // AppKit can make the window itself first responder on returning from fullscreen.
    if !state.fullscreen && app.state::<super::Desktop>().sessions.lock().unwrap().windows.get_mut(window.label())
        .is_some_and(|view| std::mem::take(&mut view.focus_after_fullscreen)) {
        let _ = window.as_ref().set_focus();
    }
    if let Ok(json) = serde_json::to_string(&state) {
        let _ = window.eval(format!("window.dispatchEvent(new CustomEvent('presmium-desktop-state',{{detail:{json}}}))"));
    }
}

#[tauri::command]
pub async fn open_document_window(app: AppHandle, window: WebviewWindow, directory: String, document_id: String) -> Result<(), String> {
    authorized(&app, &window)?;
    // The caller can name only a document. Its workspace and the login URL come from this window.
    let workspace = app.state::<super::Desktop>().sessions.lock().unwrap().studio(window.label())
        .map(|running| running.workspace.clone()).ok_or("desktop-origin-denied")?;
    let query = url::form_urlencoded::Serializer::new(String::new())
        .append_pair("document", &directory).append_pair("id", &document_id).finish();
    let fragment = format!("presmium?{query}");
    if document_id.is_empty() || fragment.len() >= 8192 { return Err("desktop-invalid-document".into()); }
    super::create_window(&app, Some(workspace), Some(fragment)).map(|_| ()).map_err(|_| "desktop-window-unavailable".into())
}

#[tauri::command]
pub fn desktop_state(app: AppHandle, window: WebviewWindow) -> Result<DesktopState, String> {
    authorized(&app, &window)?;
    Ok(snapshot(&app, &window))
}

#[tauri::command]
pub fn activate_app_update(app: AppHandle, window: WebviewWindow) -> Result<(), String> {
    authorized(&app, &window)?;
    super::updates::activate(app);
    Ok(())
}

#[tauri::command]
pub fn drag_window(app: AppHandle, window: WebviewWindow) -> Result<(), String> {
    authorized(&app, &window)?;
    window.start_dragging().map_err(|_| "desktop-window-unavailable".into())
}

#[tauri::command]
pub fn set_presentation_fullscreen(app: AppHandle, window: WebviewWindow, fullscreen: bool) -> Result<(), String> {
    authorized(&app, &window)?;
    let desktop = app.state::<super::Desktop>();
    if let Some(view) = desktop.sessions.lock().unwrap().windows.get_mut(window.label()) {
        view.focus_after_fullscreen = !fullscreen;
    }
    window.set_fullscreen(fullscreen).map_err(|_| {
        if let Some(view) = desktop.sessions.lock().unwrap().windows.get_mut(window.label()) {
            view.focus_after_fullscreen = false;
        }
        "desktop-window-unavailable".to_string()
    })
}

#[tauri::command]
pub fn toggle_window(app: AppHandle, window: WebviewWindow) -> Result<(), String> {
    authorized(&app, &window)?;
    if window.is_maximized().unwrap_or(false) { window.unmaximize() } else { window.maximize() }
        .map_err(|_| "desktop-window-unavailable".into())
}
