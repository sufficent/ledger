use serde::{Deserialize, Serialize};

/// 成员薪资明细行
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SalaryRow {
    pub staff_id: i64,
    pub staff_name: String,
    pub role: String,
    pub threshold_exempt: bool,  // 免审月任务阈值
    pub remaining: i64,          // 月剩余单量
    pub unit_price: f64,         // 单价
    pub order_salary: f64,       // 单量薪资
    pub rest_days: i32,          // 休息天数
    pub rest_penalty: f64,       // 休息扣款
    pub net_salary: f64,         // 实发薪资
}

/// 老板收益明细
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct BossIncomeDetail {
    pub source: String,      // 来源描述
    pub remaining: i64,      // 剩余单量
    pub unit_price: f64,     // 单价
    pub amount: f64,         // 金额
}

/// 月份薪资完整数据
#[derive(Debug, Serialize, Deserialize)]
pub struct SalaryData {
    pub year: i32,
    pub month: i32,
    pub staff_salaries: Vec<SalaryRow>,       // 成员薪资明细
    pub boss_income: Option<BossSalaryData>,   // 老板收益（仅当存在老板时）
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct BossSalaryData {
    pub staff_id: i64,
    pub staff_name: String,
    pub details: Vec<BossIncomeDetail>,
    pub total: f64,
}

/// 休息天数输入
#[derive(Debug, Serialize, Deserialize)]
pub struct RestDaysInput {
    pub year: i32,
    pub month: i32,
    pub staff_id: i64,
    pub rest_days: i32,
}
