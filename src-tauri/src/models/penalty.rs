use serde::{Deserialize, Serialize};

/// 月度扣罚单数据
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MonthlyPenalty {
    pub year: i32,
    pub month: i32,
    pub penalty: i32,
}

/// 月度扣罚单输入
#[derive(Debug, Serialize, Deserialize)]
pub struct PenaltyInput {
    pub year: i32,
    pub month: i32,
    pub penalty: i32,
}

/// 含剩余单的汇总（在月度汇总基础上增加扣罚单和剩余单量）
#[derive(Debug, Serialize, Deserialize)]
pub struct MonthlySummaryWithPenalty {
    pub year: i32,
    pub month: i32,
    pub penalty: i32,
    pub grand_total: i64,
    pub remaining: i64,   // grand_total - penalty
}
