use rusqlite::{params, Connection};
use std::collections::HashMap;
use crate::models::config::*;

pub struct ConfigRepository;

impl ConfigRepository {
    pub fn get_all(conn: &Connection) -> Result<HashMap<String, String>, String> {
        let mut stmt = conn.prepare("SELECT key, value FROM config")
            .map_err(|e| e.to_string())?;
        let mut map = HashMap::new();
        let rows = stmt.query_map([], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
        }).map_err(|e| e.to_string())?;
        for r in rows {
            let (k, v) = r.map_err(|e| e.to_string())?;
            map.insert(k, v);
        }
        Ok(map)
    }

    pub fn get_config(conn: &Connection) -> Result<SystemConfig, String> {
        let map = Self::get_all(conn)?;
        Ok(SystemConfig::from_map(&map))
    }

    pub fn set(conn: &Connection, key: &str, value: &str) -> Result<(), String> {
        conn.execute(
            "INSERT INTO config (key, value, updated_at) VALUES (?1, ?2, datetime('now','localtime'))
             ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=datetime('now','localtime')",
            params![key, value],
        ).map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn set_batch(conn: &Connection, items: &[(String, String)]) -> Result<(), String> {
        for (k, v) in items { Self::set(conn, k, v)?; }
        Ok(())
    }
}
