use serde::{Deserialize, Serialize};

/// 员工数据结构
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Staff {
    pub id: i64,
    pub name: String,
    pub role: String,              // "boss" | "employee" | "probation"
    pub is_active: bool,
    pub threshold_exempt: bool,    // 免审月任务阈值（不受threshold_3120影响，始终用达标单价）
    pub created_at: String,
}

/// 新增/更新员工输入
#[derive(Debug, Serialize, Deserialize)]
pub struct StaffInput {
    pub name: String,
    pub role: String,
}
