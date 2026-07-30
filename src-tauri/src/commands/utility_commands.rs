use tauri::{AppHandle, State};
use crate::db::Database;
use chrono::{Datelike, Timelike};

/// 备份数据库 — 完整复制 .db 文件到用户选择的位置
#[tauri::command]
pub fn backup_database(app: AppHandle, db: State<'_, Database>) -> Result<String, String> {
    use tauri_plugin_dialog::DialogExt;
    use tauri_plugin_dialog::FilePath;
    use tauri::Manager;

    let app_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let db_path = app_dir.join("order_accounting.db");

    if !db_path.exists() {
        return Err("数据库文件不存在".to_string());
    }

    // 1. 先打开保存对话框（用户操作可能耗时较长）
    let now = chrono::Local::now();
    let default_name = format!(
        "传奇工作室_备份_{}{:02}{:02}_{:02}{:02}.db",
        now.year(), now.month(), now.day(), now.hour(), now.minute()
    );

    let path = app.dialog()
        .file()
        .add_filter("数据库文件", &["db"])
        .set_file_name(&default_name)
        .blocking_save_file();

    let dest = match path {
        Some(FilePath::Path(p)) => p.to_path_buf(),
        _ => return Err("用户取消了备份".to_string()),
    };

    // 2. WAL checkpoint 紧邻复制前执行，确保最新数据写入 .db
    {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        // TRUNCATE: 写入主文件后删除WAL，备份才是完整的
        conn.execute_batch("PRAGMA wal_checkpoint(TRUNCATE);")
            .map_err(|e| format!("数据库准备失败: {}", e))?;
    }

    // 3. 复制数据库文件
    std::fs::copy(&db_path, &dest)
        .map_err(|e| format!("备份文件写入失败: {}", e))?;

    // 4. 验证备份完整性
    {
        let conn = rusqlite::Connection::open(&dest)
            .map_err(|e| format!("备份验证失败（无法打开）: {}", e))?;
        let staff_count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM staff", [], |r| r.get(0)
        ).unwrap_or(0);
        let rec_count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM order_records", [], |r| r.get(0)
        ).unwrap_or(0);
        if staff_count == 0 {
            return Err("备份验证失败：员工表为空".to_string());
        }
        // 成功关闭连接
    }

    Ok(dest.to_string_lossy().to_string())
}

/// 恢复数据库 — 从备份文件恢复，需要重启应用
#[tauri::command]
pub fn restore_database(app: AppHandle, db: State<'_, Database>) -> Result<String, String> {
    use tauri_plugin_dialog::DialogExt;
    use tauri_plugin_dialog::FilePath;
    use tauri::Manager;

    // 1. 选择备份文件
    let path = app.dialog()
        .file()
        .add_filter("数据库文件", &["db"])
        .set_title("选择备份文件进行恢复")
        .blocking_pick_file();

    let src = match path {
        Some(FilePath::Path(p)) => p.to_path_buf(),
        _ => return Err("用户取消了恢复".to_string()),
    };

    if !src.exists() {
        return Err("选择的文件不存在".to_string());
    }

    // 2. 验证备份文件
    let (src_staff, src_records) = {
        let conn = rusqlite::Connection::open(&src)
            .map_err(|e| format!("无法打开备份文件: {}", e))?;

        let mut tables: Vec<String> = Vec::new();
        {
            let mut stmt = conn.prepare("SELECT name FROM sqlite_master WHERE type='table'")
                .map_err(|e| e.to_string())?;
            let rows = stmt.query_map([], |row| row.get::<_, String>(0))
                .map_err(|e| e.to_string())?;
            for r in rows {
                if let Ok(name) = r { tables.push(name); }
            }
        }

        for t in &["staff", "order_records"] {
            if !tables.iter().any(|x| x == t) {
                return Err(format!("备份文件无效：缺少「{}」表", t));
            }
        }

        let sc: i64 = conn.query_row("SELECT COUNT(*) FROM staff", [], |r| r.get(0)).unwrap_or(0);
        let rc: i64 = conn.query_row("SELECT COUNT(*) FROM order_records", [], |r| r.get(0)).unwrap_or(0);
        (sc, rc)
    };

    if src_staff == 0 {
        return Err("备份文件无效：员工表为空".to_string());
    }

    let app_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let db_path = app_dir.join("order_accounting.db");

    // 3. 先 WAL checkpoint 把当前数据全部写入 .db，再备份
    {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        conn.execute_batch("PRAGMA wal_checkpoint(TRUNCATE);")
            .map_err(|e| format!("数据库准备失败: {}", e))?;
    }

    // 4. 备份当前数据库（checkpoint 后已完整）
    if db_path.exists() {
        let now = chrono::Local::now();
        let backup_name = format!(
            "order_accounting.db.restore_backup_{}{:02}{:02}_{:02}{:02}{:02}",
            now.year(), now.month(), now.day(), now.hour(), now.minute(), now.second()
        );
        std::fs::copy(&db_path, &app_dir.join(&backup_name))
            .map_err(|e| format!("备份当前数据库失败: {}", e))?;
    }

    // 5. 覆盖数据库文件（连接已通过 checkpoint 释放）
    std::fs::copy(&src, &db_path)
        .map_err(|e| format!("恢复失败（文件写入错误）: {}", e))?;

    Ok(format!(
        "数据恢复成功！备份包含 {} 名员工、{} 条记录。请立即重启应用。",
        src_staff, src_records
    ))
}
