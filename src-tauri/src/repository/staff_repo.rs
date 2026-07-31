use rusqlite::{params, Connection};
use crate::models::staff::*;

pub struct StaffRepository;

impl StaffRepository {
    /// 获取全部成员（老板置顶，然后按id排序）
    pub fn get_all(conn: &Connection) -> Result<Vec<Staff>, String> {
        let mut stmt = conn.prepare(
            "SELECT id, name, role, is_active, threshold_exempt, created_at FROM staff
             ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END, id ASC"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map([], |row| {
            Ok(Staff {
                id: row.get(0)?, name: row.get(1)?,
                role: row.get::<_, String>(2).unwrap_or_else(|_| "employee".into()),
                is_active: row.get::<_, i32>(3).unwrap_or(1) != 0,
                threshold_exempt: row.get::<_, i32>(4).unwrap_or(0) != 0,
                created_at: row.get::<_, String>(5).unwrap_or_default(),
            })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }

    /// 获取在职成员
    pub fn get_active(conn: &Connection) -> Result<Vec<Staff>, String> {
        let mut stmt = conn.prepare(
            "SELECT id, name, role, is_active, threshold_exempt, created_at FROM staff WHERE is_active = 1
             ORDER BY CASE WHEN role = 'boss' THEN 0 ELSE 1 END, id ASC"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map([], |row| {
            Ok(Staff {
                id: row.get(0)?, name: row.get(1)?,
                role: row.get::<_, String>(2).unwrap_or_else(|_| "employee".into()),
                is_active: true,
                threshold_exempt: row.get::<_, i32>(4).unwrap_or(0) != 0,
                created_at: row.get::<_, String>(5).unwrap_or_default(),
            })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }

    pub fn get_by_id(conn: &Connection, id: i64) -> Result<Staff, String> {
        conn.query_row(
            "SELECT id, name, role, is_active, threshold_exempt, created_at FROM staff WHERE id = ?1",
            params![id],
            |row| Ok(Staff {
                id: row.get(0)?, name: row.get(1)?,
                role: row.get::<_, String>(2).unwrap_or_else(|_| "employee".into()),
                is_active: row.get::<_, i32>(3).unwrap_or(1) != 0,
                threshold_exempt: row.get::<_, i32>(4).unwrap_or(0) != 0,
                created_at: row.get::<_, String>(5).unwrap_or_default(),
            }),
        ).map_err(|e| e.to_string())
    }

    pub fn insert(conn: &Connection, name: &str, role: &str, threshold_exempt: bool) -> Result<Staff, String> {
        let te = if threshold_exempt { 1 } else { 0 };
        conn.execute(
            "INSERT INTO staff (name, role, threshold_exempt) VALUES (?1, ?2, ?3)",
            params![name, role, te],
        )
            .map_err(|e| if e.to_string().contains("UNIQUE") {
                format!("成员「{}」已存在", name)
            } else { e.to_string() })?;

        let id = conn.last_insert_rowid();
        Self::get_by_id(conn, id)
    }

    pub fn update(conn: &Connection, id: i64, name: &str, role: &str, threshold_exempt: bool) -> Result<Staff, String> {
        let te = if threshold_exempt { 1 } else { 0 };
        conn.execute(
            "UPDATE staff SET name=?1, role=?2, threshold_exempt=?3 WHERE id=?4",
            params![name, role, te, id],
        )
            .map_err(|e| if e.to_string().contains("UNIQUE") {
                format!("成员「{}」已存在", name)
            } else { e.to_string() })?;
        Self::get_by_id(conn, id)
    }

    pub fn toggle_active(conn: &Connection, id: i64, is_active: bool) -> Result<Staff, String> {
        let val = if is_active { 1 } else { 0 };
        conn.execute("UPDATE staff SET is_active=?1 WHERE id=?2", params![val, id])
            .map_err(|e| e.to_string())?;
        Self::get_by_id(conn, id)
    }

    pub fn delete(conn: &Connection, id: i64) -> Result<bool, String> {
        Ok(conn.execute("DELETE FROM staff WHERE id=?1", params![id])
            .map_err(|e| if e.to_string().contains("FOREIGN KEY") {
                "该成员存在历史订单记录，请选择「同时清除历史数据」后删除".to_string()
            } else { e.to_string() })? > 0)
    }

    pub fn delete_with_records(conn: &Connection, id: i64) -> Result<bool, String> {
        conn.execute("DELETE FROM order_records WHERE staff_id=?1", params![id])
            .map_err(|e| e.to_string())?;
        conn.execute("DELETE FROM staff WHERE id=?1", params![id])
            .map_err(|e| e.to_string())?;
        Ok(true)
    }
}
