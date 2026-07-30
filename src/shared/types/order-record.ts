/** 订单记录（对应Rust OrderRecord） */
export interface OrderRecord {
  id: number
  year: number
  month: number
  day: number
  staff_id: number
  staff_name: string
  daily_order: number
  penalty: number
  remaining: number    // daily_order - penalty
  is_rest: boolean
  remark: string
  created_at: string
  updated_at: string
}

/** 新增/更新订单输入 */
export interface OrderRecordInput {
  year: number
  month: number
  day: number
  staff_id: number
  daily_order: number
  is_rest?: boolean
  remark?: string
}

/** 员工月度汇总项 */
export interface StaffMonthlyTotal {
  staff_id: number
  staff_name: string
  total: number          // 剩余单量合计
  record_count: number
  penalty_total: number  // 扣罚单合计
}

/** 月度汇总 */
export interface MonthlySummary {
  year: number
  month: number
  per_staff: StaffMonthlyTotal[]
  grand_total: number    // 全员剩余单量合计
  grand_penalty: number  // 全员扣罚单合计
}

/** 月度总量（趋势图） */
export interface MonthTotal {
  year: number
  month: number
  total: number
}

/** 多员工月度趋势数据 */
export interface MonthlyStaffData {
  year: number
  month: number
  staff_name: string
  total: number
}

/** 日维度汇总 */
export interface DailySummary {
  day: number
  staff_count: number
  daily_order_total: number
  penalty_total: number
  remaining_total: number
  records: OrderRecord[]
}

/** 月度扣罚单数据 */
export interface MonthlyPenalty {
  year: number
  month: number
  penalty: number
}

/** 含扣罚单的月度汇总 */
export interface MonthlySummaryWithPenalty {
  year: number
  month: number
  penalty: number
  grand_total: number
  remaining: number
}

/** 仪表盘KPI数据 */
export interface DashboardData {
  current_total: number
  prev_total: number
  staff_count: number
  daily_avg: number
}
