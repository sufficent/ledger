use rusqlite::{params, Connection};
use crate::models::salary::*;
use crate::models::config::SystemConfig;
use crate::repository::staff_repo::StaffRepository;
use crate::repository::order_repo::OrderRepository;
use crate::repository::config_repo::ConfigRepository;

pub struct SalaryRepository;

fn round2(v: f64) -> f64 { (v * 100.0).round() / 100.0 }

impl SalaryRepository {
    pub fn calculate(conn: &Connection, year: i32, month: i32, threshold_enabled: bool) -> Result<SalaryData, String> {
        let cfg = ConfigRepository::get_config(conn)?;
        let staff_list = StaffRepository::get_all(conn)?;
        let summary = OrderRepository::get_monthly_summary(conn, year, month)?;

        let mut staff_salaries: Vec<SalaryRow> = Vec::new();
        let mut boss_id: Option<i64> = None;
        let mut probation_order_salary_total: f64 = 0.0;
        let mut probation_remaining_total: i64 = 0;

        for s in &staff_list {
            let remaining = summary.per_staff.iter()
                .find(|t| t.staff_id == s.id).map(|t| t.total).unwrap_or(0);
            let rest_days = Self::count_rest_days(conn, year, month, s.id)?;

            // 单价计算：阈值开关关闭 或 员工标记为免审阈值 或 剩余单量达标 → 达标单价，否则未达标单价
            let unit_price = match s.role.as_str() {
                "boss" => cfg.price_boss,
                "probation" => cfg.price_probation,
                _ => if !threshold_enabled || s.threshold_exempt || remaining >= cfg.threshold_3120 as i64 {
                    cfg.price_employee_above
                } else {
                    cfg.price_employee_below
                },
            };

            let order_salary = round2(remaining as f64 * unit_price);
            let rest_penalty = if rest_days > cfg.rest_days_limit {
                ((rest_days - cfg.rest_days_limit) * cfg.rest_penalty_per_day) as f64
            } else { 0.0 };

            let net_salary = if s.role == "probation" {
                // 试用期不发薪，单量薪资全部计为老板提成（单价已是 1.3×0.5=0.65）
                probation_order_salary_total += order_salary;
                probation_remaining_total += remaining;
                0.0
            } else {
                round2(order_salary - rest_penalty)
            };

            if s.role == "boss" { boss_id = Some(s.id); }

            staff_salaries.push(SalaryRow {
                staff_id: s.id, staff_name: s.name.clone(), role: s.role.clone(),
                threshold_exempt: s.threshold_exempt,
                remaining, unit_price, order_salary,
                rest_days, rest_penalty, net_salary,
            });
        }

        // 老板提成
        let boss_income = if let Some(bid) = boss_id {
            let mut details: Vec<BossIncomeDetail> = Vec::new();

            let boss_remaining = staff_salaries.iter()
                .find(|s| s.staff_id == bid).map(|s| s.remaining).unwrap_or(0);
            details.push(BossIncomeDetail {
                source: "自身单量收入".into(), remaining: boss_remaining,
                unit_price: cfg.price_boss, amount: round2(boss_remaining as f64 * cfg.price_boss),
            });

            // 正式员工提成（不含老板和试用期）
            let regular_staff: Vec<&SalaryRow> = staff_salaries.iter()
                .filter(|s| s.staff_id != bid && s.role == "employee").collect();

            if !threshold_enabled {
                let all_reg: i64 = regular_staff.iter().map(|s| s.remaining).sum();
                if all_reg > 0 {
                    details.push(BossIncomeDetail {
                        source: "全部成员提成".into(), remaining: all_reg,
                        unit_price: cfg.commission_above, amount: round2(all_reg as f64 * cfg.commission_above),
                    });
                }
            } else {
                let threshold = cfg.threshold_3120 as i64;
                let high_label = format!("≥{}成员提成", cfg.threshold_3120);
                let low_label = format!("<{}成员提成", cfg.threshold_3120);
                // 免审阈值员工始终归入达标组
                let high: i64 = regular_staff.iter()
                    .filter(|s| s.threshold_exempt || s.remaining >= threshold)
                    .map(|s| s.remaining).sum();
                if high > 0 {
                    details.push(BossIncomeDetail {
                        source: high_label, remaining: high,
                        unit_price: cfg.commission_above, amount: round2(high as f64 * cfg.commission_above),
                    });
                }
                let low: i64 = regular_staff.iter()
                    .filter(|s| !s.threshold_exempt && s.remaining < threshold)
                    .map(|s| s.remaining).sum();
                details.push(BossIncomeDetail {
                    source: low_label, remaining: low,
                    unit_price: cfg.commission_below, amount: round2(low as f64 * cfg.commission_below),
                });
            }

            // 试用期员工提成（单价 1.3 ÷ 2 = 0.65）
            if probation_order_salary_total > 0.0 {
                let probation_unit = cfg.price_probation / 2.0;
                details.push(BossIncomeDetail {
                    source: "试用期员工提成".into(),
                    remaining: probation_remaining_total,
                    unit_price: round2(probation_unit),
                    amount: round2(probation_remaining_total as f64 * probation_unit),
                });
            }

            let total = round2(details.iter().map(|d| d.amount).sum());
            let boss_name = staff_list.iter().find(|s| s.id == bid).map(|s| s.name.clone()).unwrap_or_default();
            Some(BossSalaryData { staff_id: bid, staff_name: boss_name, details, total })
        } else { None };

        Ok(SalaryData { year, month, staff_salaries, boss_income })
    }

    fn count_rest_days(conn: &Connection, year: i32, month: i32, staff_id: i64) -> Result<i32, String> {
        Ok(conn.query_row(
            "SELECT COUNT(*) FROM order_records WHERE year=?1 AND month=?2 AND staff_id=?3 AND is_rest=1",
            params![year, month, staff_id], |row| row.get::<_, i32>(0),
        ).unwrap_or(0))
    }

    pub fn set_rest_days(conn: &Connection, year: i32, month: i32, staff_id: i64, rest_days: i32) -> Result<(), String> {
        conn.execute(
            "INSERT INTO monthly_rest_days (year, month, staff_id, rest_days, updated_at)
             VALUES (?1,?2,?3,?4,datetime('now','localtime'))
             ON CONFLICT(year, month, staff_id) DO UPDATE SET rest_days=excluded.rest_days, updated_at=datetime('now','localtime')",
            params![year, month, staff_id, rest_days],
        ).map_err(|e| e.to_string())?;
        Ok(())
    }
}
