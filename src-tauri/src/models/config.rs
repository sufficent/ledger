use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// 系统配置项
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ConfigItem {
    pub key: String,
    pub value: String,
}

/// 所有可配置参数
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SystemConfig {
    pub daily_task: i32,
    pub threshold_3120: i32,
    pub price_employee_above: f64,
    pub price_employee_below: f64,
    pub price_boss: f64,
    pub price_probation: f64,
    pub commission_above: f64,
    pub commission_below: f64,
    pub commission_probation: f64,
    pub rest_days_limit: i32,
    pub rest_penalty_per_day: i32,
}

impl Default for SystemConfig {
    fn default() -> Self {
        Self {
            daily_task: 120,
            threshold_3120: 3120,
            price_employee_above: 1.0,
            price_employee_below: 0.8,
            price_boss: 1.3,
            price_probation: 1.3,
            commission_above: 0.15,
            commission_below: 0.25,
            commission_probation: 0.5,
            rest_days_limit: 4,
            rest_penalty_per_day: 200,
        }
    }
}

impl SystemConfig {
    pub fn from_map(map: &HashMap<String, String>) -> Self {
        let d = Self::default();
        Self {
            daily_task: map.get("daily_task").and_then(|v| v.parse().ok()).unwrap_or(d.daily_task),
            threshold_3120: map.get("threshold_3120").and_then(|v| v.parse().ok()).unwrap_or(d.threshold_3120),
            price_employee_above: map.get("price_employee_above").and_then(|v| v.parse().ok()).unwrap_or(d.price_employee_above),
            price_employee_below: map.get("price_employee_below").and_then(|v| v.parse().ok()).unwrap_or(d.price_employee_below),
            price_boss: map.get("price_boss").and_then(|v| v.parse().ok()).unwrap_or(d.price_boss),
            price_probation: map.get("price_probation").and_then(|v| v.parse().ok()).unwrap_or(d.price_probation),
            commission_above: map.get("commission_above").and_then(|v| v.parse().ok()).unwrap_or(d.commission_above),
            commission_below: map.get("commission_below").and_then(|v| v.parse().ok()).unwrap_or(d.commission_below),
            commission_probation: map.get("commission_probation").and_then(|v| v.parse().ok()).unwrap_or(d.commission_probation),
            rest_days_limit: map.get("rest_days_limit").and_then(|v| v.parse().ok()).unwrap_or(d.rest_days_limit),
            rest_penalty_per_day: map.get("rest_penalty_per_day").and_then(|v| v.parse().ok()).unwrap_or(d.rest_penalty_per_day),
        }
    }
}
