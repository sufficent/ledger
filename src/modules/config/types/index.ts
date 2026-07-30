/** 系统配置 */
export interface SystemConfig {
  daily_task: number
  threshold_3120: number
  price_employee_above: number
  price_employee_below: number
  price_boss: number
  price_probation: number
  commission_above: number
  commission_below: number
  commission_probation: number
  rest_days_limit: number
  rest_penalty_per_day: number
}
