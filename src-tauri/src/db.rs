use rusqlite::{params, Connection};
use std::sync::Mutex;

/// 数据库管理结构体，使用Mutex确保线程安全
pub struct Database {
    pub conn: Mutex<Connection>,
}

impl Database {
    /// 初始化数据库：创建目录、打开连接、建表
    pub fn new(app_dir: &std::path::Path) -> Result<Self, Box<dyn std::error::Error>> {
        std::fs::create_dir_all(app_dir)?;
        let db_path = app_dir.join("order_accounting.db");
        let conn = Connection::open(db_path)?;

        // 启用WAL模式提升并发读取性能，启用外键约束
        conn.execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA foreign_keys=ON;"
        )?;

        // 创建员工表
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS staff (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
            );"
        )?;

        // 兼容旧表：如果 is_active 列不存在则添加
        let mut has_column = false;
        if let Ok(mut stmt) = conn.prepare("PRAGMA table_info(staff)") {
            if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
                for col in rows.flatten() {
                    if col == "is_active" { has_column = true; break; }
                }
            }
        }
        if !has_column {
            conn.execute_batch("ALTER TABLE staff ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;")?;
        }

        // 兼容旧表：如果 role 列不存在则添加
        let mut has_role = false;
        if let Ok(mut stmt) = conn.prepare("PRAGMA table_info(staff)") {
            if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
                for col in rows.flatten() {
                    if col == "role" { has_role = true; break; }
                }
            }
        }
        if !has_role {
            conn.execute_batch("ALTER TABLE staff ADD COLUMN role TEXT NOT NULL DEFAULT 'employee';")?;
        }

        // 兼容旧表：如果 threshold_exempt 列不存在则添加（免审月任务阈值标记）
        let mut has_threshold_exempt = false;
        if let Ok(mut stmt) = conn.prepare("PRAGMA table_info(staff)") {
            if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
                for col in rows.flatten() {
                    if col == "threshold_exempt" { has_threshold_exempt = true; break; }
                }
            }
        }
        if !has_threshold_exempt {
            conn.execute_batch("ALTER TABLE staff ADD COLUMN threshold_exempt INTEGER NOT NULL DEFAULT 0;")?;
        }

        // 创建订单记录表，UNIQUE约束确保同一员工同一天仅一条记录
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS order_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                year INTEGER NOT NULL,
                month INTEGER NOT NULL,
                day INTEGER NOT NULL,
                staff_id INTEGER NOT NULL,
                daily_order INTEGER NOT NULL DEFAULT 0,
                penalty INTEGER NOT NULL DEFAULT 0,
                remark TEXT DEFAULT '',
                created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE RESTRICT,
                UNIQUE(year, month, day, staff_id)
            );

            CREATE INDEX IF NOT EXISTS idx_order_records_ym
                ON order_records(year, month);
            CREATE INDEX IF NOT EXISTS idx_order_records_staff
                ON order_records(staff_id);"
        )?;

        // 兼容旧表：如果 penalty 列不存在则添加
        {
            let mut has_penalty = false;
            if let Ok(mut stmt) = conn.prepare("PRAGMA table_info(order_records)") {
                if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
                    for col in rows.flatten() {
                        if col == "penalty" { has_penalty = true; break; }
                    }
                }
            }
            if !has_penalty {
                conn.execute_batch("ALTER TABLE order_records ADD COLUMN penalty INTEGER NOT NULL DEFAULT 0;")?;
            }
        }

        // 兼容旧表：如果 is_rest 列不存在则添加
        {
            let mut has_is_rest = false;
            if let Ok(mut stmt) = conn.prepare("PRAGMA table_info(order_records)") {
                if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
                    for col in rows.flatten() {
                        if col == "is_rest" { has_is_rest = true; break; }
                    }
                }
            }
            if !has_is_rest {
                conn.execute_batch("ALTER TABLE order_records ADD COLUMN is_rest INTEGER NOT NULL DEFAULT 0;")?;
            }
        }

        // 创建系统配置表
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS config (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
            );"
        )?;

        // 初始化默认配置（不存在则插入）
        let defaults = [
            ("daily_task", "120"),
            ("threshold_3120", "3120"),
            ("price_employee_above", "1.0"),
            ("price_employee_below", "0.8"),
            ("price_boss", "1.3"),
            ("price_probation", "1.3"),
            ("commission_above", "0.15"),
            ("commission_below", "0.25"),
            ("commission_probation", "0.5"),
            ("rest_days_limit", "4"),
            ("rest_penalty_per_day", "200"),
        ];
        for (k, v) in &defaults {
            conn.execute(
                "INSERT OR IGNORE INTO config (key, value) VALUES (?1, ?2)",
                params![k, v],
            )?;
        }

        // 创建月度休息天数表
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS monthly_rest_days (
                year INTEGER NOT NULL,
                month INTEGER NOT NULL,
                staff_id INTEGER NOT NULL,
                rest_days INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                FOREIGN KEY (staff_id) REFERENCES staff(id),
                UNIQUE(year, month, staff_id)
            );"
        )?;

        // 创建月度扣罚单表
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS monthly_penalties (
                year INTEGER NOT NULL,
                month INTEGER NOT NULL,
                penalty INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
                UNIQUE(year, month)
            );"
        )?;

        Ok(Database {
            conn: Mutex::new(conn),
        })
    }
}
