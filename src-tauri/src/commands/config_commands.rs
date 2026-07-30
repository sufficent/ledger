use tauri::State;
use crate::db::Database;
use crate::models::config::*;
use crate::repository::config_repo::ConfigRepository;

#[tauri::command]
pub fn get_config(db: State<Database>) -> Result<SystemConfig, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    ConfigRepository::get_config(&conn)
}

#[tauri::command]
pub fn set_config_value(db: State<Database>, key: String, value: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    ConfigRepository::set(&conn, &key, &value)
}
