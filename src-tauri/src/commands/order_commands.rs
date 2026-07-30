use tauri::State;
use crate::db::Database;
use crate::models::order_record::*;
use crate::repository::order_repo::OrderRepository;

/// 获取指定月份的订单记录
#[tauri::command]
pub fn get_monthly_records(db: State<Database>, year: i32, month: i32) -> Result<Vec<OrderRecord>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_monthly(&conn, year, month)
}

/// 新增订单记录
#[tauri::command]
pub fn add_order_record(db: State<Database>, input: OrderRecordInput) -> Result<OrderRecord, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::insert(&conn, &input)
}

/// 更新订单记录（日单量 + 备注）
#[tauri::command]
pub fn update_order_record(
    db: State<Database>,
    id: i64,
    daily_order: i32,
    remark: Option<String>,
) -> Result<OrderRecord, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::update(&conn, id, daily_order, remark.as_deref())
}

/// 完整更新订单记录（含日期、员工、单量、备注）
#[tauri::command]
pub fn update_order_record_full(
    db: State<Database>,
    id: i64,
    year: i32,
    month: i32,
    day: i32,
    staff_id: i64,
    daily_order: i32,
    remark: Option<String>,
) -> Result<OrderRecord, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::update_full(&conn, id, year, month, day, staff_id, daily_order, remark.as_deref())
}

/// 删除单条订单记录
#[tauri::command]
pub fn delete_order_record(db: State<Database>, id: i64) -> Result<bool, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::delete(&conn, id)
}

/// 批量删除订单记录
#[tauri::command]
pub fn batch_delete_order_records(db: State<Database>, ids: Vec<i64>) -> Result<usize, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::batch_delete(&conn, &ids)
}

/// 跨月复制：将上月全部订单记录复制到指定月份（单量清零，员工名单保留）
#[tauri::command]
pub fn copy_previous_month(db: State<Database>, year: i32, month: i32) -> Result<usize, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::copy_previous_month(&conn, year, month)
}

/// 更新扣罚单
#[tauri::command]
pub fn update_order_penalty(db: State<Database>, id: i64, penalty: i32) -> Result<OrderRecord, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::update_penalty(&conn, id, penalty)
}

/// 获取日维度汇总
#[tauri::command]
pub fn get_daily_summary(db: State<Database>, year: i32, month: i32) -> Result<Vec<DailySummary>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_daily_summary(&conn, year, month)
}

/// 获取全部订单记录（无月份筛选，用于"导出全部数据"）
#[tauri::command]
pub fn get_all_records(db: State<Database>) -> Result<Vec<OrderRecord>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_all(&conn)
}
