/** 成员薪资明细行 */
export interface SalaryRow {
  staff_id: number
  staff_name: string
  role: string
  threshold_exempt: boolean  // 免审月任务阈值
  remaining: number          // 月剩余单量
  unit_price: number         // 单价
  order_salary: number       // 单量薪资
  rest_days: number          // 休息天数
  rest_penalty: number       // 休息扣款
  net_salary: number         // 实发薪资
}

/** 老板收益明细项 */
export interface BossIncomeDetail {
  source: string
  remaining: number
  unit_price: number
  amount: number
}

/** 老板收益 */
export interface BossSalaryData {
  staff_id: number
  staff_name: string
  details: BossIncomeDetail[]
  total: number
}

/** 薪资完整数据 */
export interface SalaryData {
  year: number
  month: number
  staff_salaries: SalaryRow[]
  boss_income: BossSalaryData | null
}
