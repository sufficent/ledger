use serde::{Deserialize, Serialize};

/// 员工数据结构
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Staff {
    pub id: i64,
    pub name: String,
    pub role: String,        // "boss" | "employee"
    pub is_active: bool,
    pub created_at: String,
}

/// 新增/更新员工输入
#[derive(Debug, Serialize, Deserialize)]
pub struct StaffInput {
    pub name: String,
    pub role: String,
}
