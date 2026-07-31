use tauri::State;
use crate::db::Database;
use crate::models::staff::*;
use crate::repository::staff_repo::StaffRepository;

#[tauri::command]
pub fn get_all_staff(db: State<Database>) -> Result<Vec<Staff>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    StaffRepository::get_all(&conn)
}

#[tauri::command]
pub fn get_active_staff(db: State<Database>) -> Result<Vec<Staff>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    StaffRepository::get_active(&conn)
}

#[tauri::command]
pub fn add_staff(db: State<Database>, name: String, role: String, threshold_exempt: Option<bool>) -> Result<Staff, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    StaffRepository::insert(&conn, &name, &role, threshold_exempt.unwrap_or(false))
}

#[tauri::command]
pub fn update_staff(db: State<Database>, id: i64, name: String, role: String, threshold_exempt: Option<bool>) -> Result<Staff, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    StaffRepository::update(&conn, id, &name, &role, threshold_exempt.unwrap_or(false))
}

#[tauri::command]
pub fn toggle_staff_active(db: State<Database>, id: i64, is_active: bool) -> Result<Staff, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    StaffRepository::toggle_active(&conn, id, is_active)
}

#[tauri::command]
pub fn delete_staff(db: State<Database>, id: i64, delete_records: bool) -> Result<bool, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    if delete_records {
        StaffRepository::delete_with_records(&conn, id)
    } else {
        StaffRepository::delete(&conn, id)
    }
}

/// 验证系统密码
#[tauri::command]
pub fn verify_system_password(password: String) -> Result<bool, String> {
    if password == "mf19970627" {
        Ok(true)
    } else {
        Err("系统密码错误".to_string())
    }
}
