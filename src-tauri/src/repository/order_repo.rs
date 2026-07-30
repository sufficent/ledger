use rusqlite::{params, Connection};
use chrono::Datelike;
use crate::models::order_record::*;
use std::collections::BTreeMap;

/// 订单记录数据仓库
pub struct OrderRepository;

impl OrderRepository {
    // ========== CRUD ==========

    /// 获取指定月份的订单记录
    pub fn get_monthly(conn: &Connection, year: i32, month: i32) -> Result<Vec<OrderRecord>, String> {
        let mut stmt = conn.prepare(
            "SELECT o.id, o.year, o.month, o.day, o.staff_id, s.name,
                    o.daily_order, o.penalty, (o.daily_order - o.penalty) as remaining,
                    o.is_rest, o.remark, o.created_at, o.updated_at
             FROM order_records o
             JOIN staff s ON o.staff_id = s.id
             WHERE o.year = ?1 AND o.month = ?2
             ORDER BY o.day DESC, o.id DESC"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map(params![year, month], |row| {
            Ok(OrderRecord {
                id: row.get(0)?, year: row.get(1)?, month: row.get(2)?, day: row.get(3)?,
                staff_id: row.get(4)?, staff_name: row.get(5)?,
                daily_order: row.get(6)?, penalty: row.get(7)?, remaining: row.get(8)?,
                is_rest: row.get::<_, i32>(9).unwrap_or(0) != 0,
                remark: row.get::<_, String>(10).unwrap_or_default(),
                created_at: row.get::<_, String>(11).unwrap_or_default(),
                updated_at: row.get::<_, String>(12).unwrap_or_default(),
            })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }

    /// 新增订单记录（penalty 默认 0）
    pub fn insert(conn: &Connection, input: &OrderRecordInput) -> Result<OrderRecord, String> {
        let remark = input.remark.as_deref().unwrap_or("");
        let is_rest = if input.is_rest.unwrap_or(false) { 1 } else { 0 };
        conn.execute(
            "INSERT INTO order_records (year, month, day, staff_id, daily_order, penalty, is_rest, remark)
             VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6, ?7)",
            params![input.year, input.month, input.day, input.staff_id, input.daily_order, is_rest, remark],
        ).map_err(|e| {
            if e.to_string().contains("UNIQUE") { "该员工当天已有记录，请检查日期".to_string() }
            else { e.to_string() }
        })?;

        let id = conn.last_insert_rowid();
        Self::get_by_id(conn, id)
    }

    /// 更新日单量和备注
    pub fn update(conn: &Connection, id: i64, daily_order: i32, remark: Option<&str>) -> Result<OrderRecord, String> {
        let remark = remark.unwrap_or("");
        conn.execute(
            "UPDATE order_records SET daily_order = ?1, remark = ?2,
             updated_at = datetime('now', 'localtime') WHERE id = ?3",
            params![daily_order, remark, id],
        ).map_err(|e| e.to_string())?;
        Self::get_by_id(conn, id)
    }

    /// 更新扣罚单
    pub fn update_penalty(conn: &Connection, id: i64, penalty: i32) -> Result<OrderRecord, String> {
        conn.execute(
            "UPDATE order_records SET penalty = ?1, updated_at = datetime('now', 'localtime') WHERE id = ?2",
            params![penalty, id],
        ).map_err(|e| e.to_string())?;
        Self::get_by_id(conn, id)
    }

    /// 完整更新（日期、员工、单量、备注）
    pub fn update_full(conn: &Connection, id: i64, year: i32, month: i32, day: i32,
                       staff_id: i64, daily_order: i32, remark: Option<&str>) -> Result<OrderRecord, String> {
        let remark = remark.unwrap_or("");
        conn.execute(
            "UPDATE order_records SET year=?1, month=?2, day=?3, staff_id=?4,
             daily_order=?5, remark=?6, updated_at=datetime('now','localtime') WHERE id=?7",
            params![year, month, day, staff_id, daily_order, remark, id],
        ).map_err(|e| {
            if e.to_string().contains("UNIQUE") { "该员工当天已有记录，请检查日期".to_string() }
            else { e.to_string() }
        })?;
        Self::get_by_id(conn, id)
    }

    /// 获取全部记录
    pub fn get_all(conn: &Connection) -> Result<Vec<OrderRecord>, String> {
        let mut stmt = conn.prepare(
            "SELECT o.id, o.year, o.month, o.day, o.staff_id, s.name,
                    o.daily_order, o.penalty, (o.daily_order - o.penalty) as remaining,
                    o.is_rest, o.remark, o.created_at, o.updated_at
             FROM order_records o JOIN staff s ON o.staff_id = s.id
             ORDER BY o.year DESC, o.month DESC, o.day DESC"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map([], |row| {
            Ok(OrderRecord {
                id: row.get(0)?, year: row.get(1)?, month: row.get(2)?, day: row.get(3)?,
                staff_id: row.get(4)?, staff_name: row.get(5)?,
                daily_order: row.get(6)?, penalty: row.get(7)?, remaining: row.get(8)?,
                is_rest: row.get::<_, i32>(9).unwrap_or(0) != 0,
                remark: row.get::<_, String>(10).unwrap_or_default(),
                created_at: row.get::<_, String>(11).unwrap_or_default(),
                updated_at: row.get::<_, String>(12).unwrap_or_default(),
            })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }

    /// 跨月复制
    pub fn copy_previous_month(conn: &Connection, year: i32, month: i32) -> Result<usize, String> {
        let (prev_year, prev_month) = if month == 1 { (year - 1, 12) } else { (year, month - 1) };

        let mut stmt = conn.prepare(
            "SELECT DISTINCT o.staff_id, o.day
             FROM order_records o JOIN staff s ON o.staff_id = s.id
             WHERE o.year = ?1 AND o.month = ?2 AND s.is_active = 1
             ORDER BY o.day, o.staff_id"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map(params![prev_year, prev_month], |row| {
            Ok((row.get::<_, i64>(0)?, row.get::<_, i32>(1)?))
        }).map_err(|e| e.to_string())?;

        let mut count = 0;
        for r in rows {
            let (staff_id, day) = r.map_err(|e| e.to_string())?;
            let exists: bool = conn.query_row(
                "SELECT COUNT(*)>0 FROM order_records WHERE year=?1 AND month=?2 AND day=?3 AND staff_id=?4",
                params![year, month, day, staff_id], |row| row.get(0),
            ).unwrap_or(false);

            if !exists {
                conn.execute(
                    "INSERT INTO order_records (year, month, day, staff_id, daily_order, penalty) VALUES (?1,?2,?3,?4,0,0)",
                    params![year, month, day, staff_id],
                ).map_err(|e| e.to_string())?;
                count += 1;
            }
        }
        Ok(count)
    }

    pub fn delete(conn: &Connection, id: i64) -> Result<bool, String> {
        Ok(conn.execute("DELETE FROM order_records WHERE id = ?1", params![id]).map_err(|e| e.to_string())? > 0)
    }

    pub fn batch_delete(conn: &Connection, ids: &[i64]) -> Result<usize, String> {
        let mut count = 0;
        for id in ids { count += conn.execute("DELETE FROM order_records WHERE id = ?1", params![id]).map_err(|e| e.to_string())?; }
        Ok(count)
    }

    fn get_by_id(conn: &Connection, id: i64) -> Result<OrderRecord, String> {
        conn.query_row(
            "SELECT o.id, o.year, o.month, o.day, o.staff_id, s.name,
                    o.daily_order, o.penalty, (o.daily_order - o.penalty) as remaining,
                    o.is_rest, o.remark, o.created_at, o.updated_at
             FROM order_records o JOIN staff s ON o.staff_id = s.id WHERE o.id = ?1",
            params![id],
            |row| Ok(OrderRecord {
                id: row.get(0)?, year: row.get(1)?, month: row.get(2)?, day: row.get(3)?,
                staff_id: row.get(4)?, staff_name: row.get(5)?,
                daily_order: row.get(6)?, penalty: row.get(7)?, remaining: row.get(8)?,
                is_rest: row.get::<_, i32>(9).unwrap_or(0) != 0,
                remark: row.get::<_, String>(10).unwrap_or_default(),
                created_at: row.get::<_, String>(11).unwrap_or_default(),
                updated_at: row.get::<_, String>(12).unwrap_or_default(),
            }),
        ).map_err(|e| e.to_string())
    }

    // ========== 统计汇总（以剩余单量为准） ==========

    /// 月度汇总（每位员工剩余单量合计 + 扣罚单合计）
    pub fn get_monthly_summary(conn: &Connection, year: i32, month: i32) -> Result<MonthlySummary, String> {
        let mut stmt = conn.prepare(
            "SELECT s.id, s.name,
                    COALESCE(SUM(o.daily_order - o.penalty), 0) as total_remaining,
                    COUNT(o.id) as record_count,
                    COALESCE(SUM(o.penalty), 0) as total_penalty
             FROM staff s
             LEFT JOIN order_records o ON s.id = o.staff_id AND o.year = ?1 AND o.month = ?2
             GROUP BY s.id, s.name
             ORDER BY total_remaining DESC"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map(params![year, month], |row| {
            Ok(StaffMonthlyTotal {
                staff_id: row.get(0)?, staff_name: row.get(1)?,
                total: row.get(2)?, record_count: row.get(3)?,
                penalty_total: row.get(4)?,
            })
        }).map_err(|e| e.to_string())?;

        let mut per_staff = Vec::new();
        let mut grand_total: i64 = 0;
        let mut grand_penalty: i64 = 0;
        for r in rows {
            let item = r.map_err(|e| e.to_string())?;
            grand_total += item.total;
            grand_penalty += item.penalty_total;
            per_staff.push(item);
        }

        Ok(MonthlySummary { year, month, per_staff, grand_total, grand_penalty })
    }

    /// 近N个月趋势（以剩余单量为准）
    pub fn get_monthly_trend(conn: &Connection, months: i32) -> Result<Vec<MonthTotal>, String> {
        let now = chrono::Local::now();
        let start = now - chrono::Duration::days((months as i64 - 1) * 31);
        let (sy, sm) = (start.year(), start.month() as i32);
        let (ey, em) = (now.year(), now.month() as i32);

        let mut stmt = conn.prepare(
            "SELECT year, month, COALESCE(SUM(daily_order - penalty), 0) as total
             FROM order_records
             WHERE (year > ?1 OR (year = ?1 AND month >= ?2))
               AND (year < ?3 OR (year = ?3 AND month <= ?4))
             GROUP BY year, month ORDER BY year, month"
        ).map_err(|e| e.to_string())?;

        let rows = stmt.query_map(params![sy, sm, ey, em], |row| {
            Ok(MonthTotal { year: row.get(0)?, month: row.get(1)?, total: row.get(2)? })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }

    /// 日维度汇总：按天分组统计，含每日明细
    pub fn get_daily_summary(conn: &Connection, year: i32, month: i32) -> Result<Vec<DailySummary>, String> {
        // 先获取当月全部记录
        let records = Self::get_monthly(conn, year, month)?;

        // 按 day 分组
        let mut days: BTreeMap<i32, DailySummary> = BTreeMap::new();

        for rec in &records {
            let entry = days.entry(rec.day).or_insert_with(|| DailySummary {
                day: rec.day,
                staff_count: 0,
                daily_order_total: 0,
                penalty_total: 0,
                remaining_total: 0,
                records: Vec::new(),
            });
            entry.staff_count += 1;
            entry.daily_order_total += rec.daily_order as i64;
            entry.penalty_total += rec.penalty as i64;
            entry.remaining_total += rec.remaining as i64;
            entry.records.push(rec.clone());
        }

        // day 降序
        let mut result: Vec<DailySummary> = days.into_values().collect();
        result.sort_by(|a, b| b.day.cmp(&a.day));
        Ok(result)
    }

    pub fn get_employee_monthly_compare(conn: &Connection, year: i32, month: i32) -> Result<Vec<StaffMonthlyTotal>, String> {
        Ok(Self::get_monthly_summary(conn, year, month)?.per_staff)
    }

    /// 多员工月度趋势（以剩余单量为准）
    pub fn get_multi_employee_trend(conn: &Connection, year: i32, staff_ids: &[i64]) -> Result<Vec<MonthlyStaffData>, String> {
        if staff_ids.is_empty() { return Ok(Vec::new()); }

        let placeholders: String = staff_ids.iter().enumerate()
            .map(|(i, _)| format!("?{}", i + 2)).collect::<Vec<_>>().join(", ");

        let sql = format!(
            "SELECT o.year, o.month, s.name, COALESCE(SUM(o.daily_order - o.penalty), 0) as total
             FROM order_records o JOIN staff s ON o.staff_id = s.id
             WHERE o.year = ?1 AND o.staff_id IN ({})
             GROUP BY o.year, o.month, s.name ORDER BY o.year, o.month, s.name",
            placeholders
        );

        let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
        let mut params: Vec<Box<dyn rusqlite::types::ToSql>> = vec![Box::new(year)];
        for id in staff_ids { params.push(Box::new(*id)); }
        let refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();

        let rows = stmt.query_map(refs.as_slice(), |row| {
            Ok(MonthlyStaffData { year: row.get(0)?, month: row.get(1)?, staff_name: row.get(2)?, total: row.get(3)? })
        }).map_err(|e| e.to_string())?;

        let mut result = Vec::new();
        for r in rows { result.push(r.map_err(|e| e.to_string())?); }
        Ok(result)
    }
}
