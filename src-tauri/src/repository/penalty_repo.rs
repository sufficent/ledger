use rusqlite::{params, Connection};
use crate::models::penalty::*;

/// 月度扣罚单数据仓库
pub struct PenaltyRepository;

impl PenaltyRepository {
    /// 获取指定月份的扣罚单数量，不存在则返回0
    pub fn get(conn: &Connection, year: i32, month: i32) -> Result<MonthlyPenalty, String> {
        let result = conn.query_row(
            "SELECT year, month, penalty FROM monthly_penalties WHERE year = ?1 AND month = ?2",
            params![year, month],
            |row| {
                Ok(MonthlyPenalty {
                    year: row.get(0)?,
                    month: row.get(1)?,
                    penalty: row.get(2)?,
                })
            },
        );

        match result {
            Ok(p) => Ok(p),
            Err(rusqlite::Error::QueryReturnedNoRows) => {
                Ok(MonthlyPenalty { year, month, penalty: 0 })
            }
            Err(e) => Err(e.to_string()),
        }
    }

    /// 设置（新增或更新）指定月份的扣罚单数量
    pub fn set(conn: &Connection, year: i32, month: i32, penalty: i32) -> Result<MonthlyPenalty, String> {
        conn.execute(
            "INSERT INTO monthly_penalties (year, month, penalty, updated_at)
             VALUES (?1, ?2, ?3, datetime('now', 'localtime'))
             ON CONFLICT(year, month) DO UPDATE SET
                penalty = excluded.penalty,
                updated_at = datetime('now', 'localtime')",
            params![year, month, penalty],
        ).map_err(|e| e.to_string())?;

        Ok(MonthlyPenalty { year, month, penalty })
    }
}
