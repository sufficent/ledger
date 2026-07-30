use tauri::State;
use crate::db::Database;
use crate::models::salary::*;
use crate::repository::salary_repo::SalaryRepository;

/// 获取月份薪资数据
#[tauri::command]
pub fn get_salary_data(db: State<Database>, year: i32, month: i32, thresholdEnabled: Option<bool>) -> Result<SalaryData, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    SalaryRepository::calculate(&conn, year, month, thresholdEnabled.unwrap_or(true))
}

/// 获取当月所有成员的休息天数
#[tauri::command]
pub fn get_all_rest_days(db: State<Database>, year: i32, month: i32) -> Result<Vec<(i64, i32)>, String> {
    use rusqlite::params;
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT staff_id, rest_days FROM monthly_rest_days WHERE year=?1 AND month=?2"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map(params![year, month], |row| {
        Ok((row.get::<_, i64>(0)?, row.get::<_, i32>(1)?))
    }).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for r in rows { result.push(r.map_err(|e| e.to_string())?); }
    Ok(result)
}

/// 设置成员休息天数
#[tauri::command]
pub fn set_rest_days(db: State<Database>, year: i32, month: i32, staff_id: i64, rest_days: i32) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    SalaryRepository::set_rest_days(&conn, year, month, staff_id, rest_days)
}
