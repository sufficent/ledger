use tauri::{AppHandle, State};
use crate::db::Database;
use crate::export::{monthly_detail, employee_range, monthly_comparison};

/// 导出月度明细Excel
#[tauri::command]
pub async fn export_monthly_detail(
    app: AppHandle,
    db: State<'_, Database>,
    year: i32,
    month: i32,
) -> Result<String, String> {
    // 在block内完成数据库操作，确保MutexGuard在await前被drop
    let (data, filename) = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let data = monthly_detail::build_monthly_detail(&conn, year, month)?;
        let filename = format!("{}年{:02}月_员工单量统计表.xlsx", year, month);
        (data, filename)
    };

    save_file(&app, &filename, &data).await
}

/// 导出员工维度Excel（指定时间范围）
#[tauri::command]
pub async fn export_employee_range(
    app: AppHandle,
    db: State<'_, Database>,
    staff_id: i64,
    start_year: i32,
    start_month: i32,
    end_year: i32,
    end_month: i32,
) -> Result<String, String> {
    let (data, filename) = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let data = employee_range::build_employee_range(
            &conn, staff_id, start_year, start_month, end_year, end_month,
        )?;
        let filename = format!("员工单量明细_{}年{}月-{}年{}月.xlsx",
            start_year, start_month, end_year, end_month);
        (data, filename)
    };

    save_file(&app, &filename, &data).await
}

/// 导出月度汇总对比Excel
#[tauri::command]
pub async fn export_monthly_comparison(
    app: AppHandle,
    db: State<'_, Database>,
    periods: Vec<(i32, i32)>,
) -> Result<String, String> {
    let (data, filename) = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let data = monthly_comparison::build_monthly_comparison(&conn, &periods)?;
        let filename = "月度汇总对比表.xlsx".to_string();
        (data, filename)
    };

    save_file(&app, &filename, &data).await
}

/// 打开系统保存对话框并将数据写入用户选择的路径
async fn save_file(app: &AppHandle, default_name: &str, data: &[u8]) -> Result<String, String> {
    use tauri_plugin_dialog::DialogExt;
    use tauri_plugin_dialog::FilePath;

    let path = app.dialog()
        .file()
        .add_filter("Excel文件", &["xlsx"])
        .set_file_name(default_name)
        .blocking_save_file();

    match path {
        Some(FilePath::Path(p)) => {
            let path_str = p.to_string_lossy().to_string();
            std::fs::write(&path_str, data).map_err(|e| format!("保存文件失败: {}", e))?;
            Ok(path_str)
        }
        _ => Err("用户取消了保存".to_string()),
    }
}
