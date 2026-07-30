use tauri::State;
use chrono::Datelike;
use crate::db::Database;
use crate::models::order_record::*;
use crate::models::penalty::*;
use crate::repository::order_repo::OrderRepository;
use crate::repository::penalty_repo::PenaltyRepository;

/// 获取月度汇总（每位员工当月总量 + 全员总计）
#[tauri::command]
pub fn get_monthly_summary(db: State<Database>, year: i32, month: i32) -> Result<MonthlySummary, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_monthly_summary(&conn, year, month)
}

/// 获取近N个月的全员单量趋势
#[tauri::command]
pub fn get_monthly_trend(db: State<Database>, months: i32) -> Result<Vec<MonthTotal>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_monthly_trend(&conn, months)
}

/// 获取指定月份员工单量对比
#[tauri::command]
pub fn get_employee_monthly_compare(db: State<Database>, year: i32, month: i32) -> Result<Vec<StaffMonthlyTotal>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_employee_monthly_compare(&conn, year, month)
}

/// 获取多位员工的月度单量趋势（多选员工对比折线图）
#[tauri::command]
pub fn get_multi_employee_trend(db: State<Database>, year: i32, staff_ids: Vec<i64>) -> Result<Vec<MonthlyStaffData>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    OrderRepository::get_multi_employee_trend(&conn, year, &staff_ids)
}

/// 获取仪表盘KPI数据
#[tauri::command]
pub fn get_dashboard_data(db: State<Database>, year: i32, month: i32) -> Result<DashboardData, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // 当月总单量（剩余单量）
    let current_total = conn.query_row(
        "SELECT COALESCE(SUM(daily_order - penalty), 0) FROM order_records WHERE year = ?1 AND month = ?2",
        rusqlite::params![year, month],
        |row| row.get::<_, i64>(0),
    ).map_err(|e| e.to_string())?;

    // 上月总单量（用于环比，剩余单量）
    let (prev_year, prev_month) = if month == 1 { (year - 1, 12) } else { (year, month - 1) };
    let prev_total = conn.query_row(
        "SELECT COALESCE(SUM(daily_order - penalty), 0) FROM order_records WHERE year = ?1 AND month = ?2",
        rusqlite::params![prev_year, prev_month],
        |row| row.get::<_, i64>(0),
    ).map_err(|e| e.to_string())?;

    // 员工数量
    let staff_count = conn.query_row("SELECT COUNT(*) FROM staff", [], |row| row.get::<_, i64>(0))
        .map_err(|e| e.to_string())?;

    // 日均单量（按当月有记录的天数计算，剩余单量）
    let daily_avg = conn.query_row(
        "SELECT CASE WHEN COUNT(DISTINCT day) > 0
                THEN CAST(SUM(daily_order - penalty) AS REAL) / COUNT(DISTINCT day)
                ELSE 0 END
         FROM order_records WHERE year = ?1 AND month = ?2",
        rusqlite::params![year, month],
        |row| row.get::<_, f64>(0),
    ).map_err(|e| e.to_string())?;

    Ok(DashboardData {
        current_total,
        prev_total,
        staff_count,
        daily_avg: (daily_avg * 10.0).round() / 10.0,
    })
}

/// 获取当前年月
#[tauri::command]
pub fn get_current_year_month() -> (i32, i32) {
    let now = chrono::Local::now();
    (now.year(), now.month() as i32)
}

// ========== 扣罚单 ==========

/// 获取指定月份的扣罚单数量
#[tauri::command]
pub fn get_penalty(db: State<Database>, year: i32, month: i32) -> Result<MonthlyPenalty, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    PenaltyRepository::get(&conn, year, month)
}

/// 设置指定月份的扣罚单数量
#[tauri::command]
pub fn set_penalty(db: State<Database>, year: i32, month: i32, penalty: i32) -> Result<MonthlyPenalty, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    PenaltyRepository::set(&conn, year, month, penalty)
}

/// 获取含扣罚单的月度汇总
#[tauri::command]
pub fn get_summary_with_penalty(db: State<Database>, year: i32, month: i32) -> Result<MonthlySummaryWithPenalty, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let summary = OrderRepository::get_monthly_summary(&conn, year, month)?;
    let penalty_data = PenaltyRepository::get(&conn, year, month)?;

    Ok(MonthlySummaryWithPenalty {
        year,
        month,
        penalty: penalty_data.penalty,
        grand_total: summary.grand_total,
        remaining: summary.grand_total - penalty_data.penalty as i64,
    })
}
