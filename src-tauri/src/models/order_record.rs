use serde::{Deserialize, Serialize};

/// 订单记录（含员工名称，通过JOIN查询）
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OrderRecord {
    pub id: i64,
    pub year: i32,
    pub month: i32,
    pub day: i32,
    pub staff_id: i64,
    pub staff_name: String,
    pub daily_order: i32,
    pub penalty: i32,
    pub remaining: i32,      // daily_order - penalty，由SQL计算
    pub is_rest: bool,
    pub remark: String,
    pub created_at: String,
    pub updated_at: String,
}

/// 新增/更新订单记录输入
#[derive(Debug, Serialize, Deserialize)]
pub struct OrderRecordInput {
    pub year: i32,
    pub month: i32,
    pub day: i32,
    pub staff_id: i64,
    pub daily_order: i32,
    pub is_rest: Option<bool>,
    pub remark: Option<String>,
}

/// 员工月度汇总（以剩余单量为准）
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct StaffMonthlyTotal {
    pub staff_id: i64,
    pub staff_name: String,
    pub total: i64,          // 剩余单量合计
    pub record_count: i64,
    pub penalty_total: i64,  // 扣罚单合计
}

/// 月度汇总（包含每位员工的汇总 + 全员总计）
#[derive(Debug, Serialize, Deserialize)]
pub struct MonthlySummary {
    pub year: i32,
    pub month: i32,
    pub per_staff: Vec<StaffMonthlyTotal>,
    pub grand_total: i64,    // 全员剩余单量合计
    pub grand_penalty: i64,  // 全员扣罚单合计
}

/// 月度总量（用于趋势图，以剩余单量为准）
#[derive(Debug, Serialize, Deserialize)]
pub struct MonthTotal {
    pub year: i32,
    pub month: i32,
    pub total: i64,          // 剩余单量合计
}

/// 多员工月度趋势数据（以剩余单量为准）
#[derive(Debug, Serialize, Deserialize)]
pub struct MonthlyStaffData {
    pub year: i32,
    pub month: i32,
    pub staff_name: String,
    pub total: i64,          // 剩余单量合计
}

/// 日维度汇总
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DailySummary {
    pub day: i32,
    pub staff_count: i64,
    pub daily_order_total: i64,
    pub penalty_total: i64,
    pub remaining_total: i64,
    pub records: Vec<OrderRecord>,
}

/// 仪表盘KPI数据（以剩余单量为准）
#[derive(Debug, Serialize, Deserialize)]
pub struct DashboardData {
    pub current_total: i64,
    pub prev_total: i64,
    pub staff_count: i64,
    pub daily_avg: f64,
}

/// 导出配置
#[derive(Debug, Serialize, Deserialize)]
pub struct ExportConfig {
    pub export_type: String,
    pub year: i32,
    pub month: Option<i32>,
    pub staff_id: Option<i64>,
    pub start_year: Option<i32>,
    pub start_month: Option<i32>,
    pub end_year: Option<i32>,
    pub end_month: Option<i32>,
    pub periods: Option<Vec<(i32, i32)>>,
}
