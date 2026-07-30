import { invoke } from '@tauri-apps/api/core'
import type {
  OrderRecord,
  OrderRecordInput,
  DailySummary,
  MonthlySummary,
  MonthlyPenalty,
  MonthlySummaryWithPenalty,
  MonthTotal,
  StaffMonthlyTotal,
  MonthlyStaffData,
  DashboardData,
} from '@/shared/types'

/** 订单记录数据仓库 — 封装所有订单相关的Tauri调用 */
export const orderRepo = {
  /** 获取月度记录 */
  getMonthly: (year: number, month: number) =>
    invoke<OrderRecord[]>('get_monthly_records', { year, month }),

  /** 获取日维度汇总 */
  getDailySummary: (year: number, month: number) =>
    invoke<DailySummary[]>('get_daily_summary', { year, month }),

  /** 新增记录 */
  add: (input: OrderRecordInput) =>
    invoke<OrderRecord>('add_order_record', { input }),

  /** 更新记录 */
  update: (id: number, dailyOrder: number, remark?: string) =>
    invoke<OrderRecord>('update_order_record', { id, dailyOrder, remark }),

  /** 删除单条记录 */
  delete: (id: number) => invoke<boolean>('delete_order_record', { id }),

  /** 批量删除 */
  batchDelete: (ids: number[]) => invoke<number>('batch_delete_order_records', { ids }),

  /** 月度汇总 */
  getMonthlySummary: (year: number, month: number) =>
    invoke<MonthlySummary>('get_monthly_summary', { year, month }),

  /** 月度趋势 */
  getTrend: (months: number) =>
    invoke<MonthTotal[]>('get_monthly_trend', { months }),

  /** 员工月度对比 */
  getEmployeeCompare: (year: number, month: number) =>
    invoke<StaffMonthlyTotal[]>('get_employee_monthly_compare', { year, month }),

  /** 多员工趋势 */
  getMultiEmployeeTrend: (year: number, staffIds: number[]) =>
    invoke<MonthlyStaffData[]>('get_multi_employee_trend', { year, staffIds }),

  /** 仪表盘KPI */
  getDashboardData: (year: number, month: number) =>
    invoke<DashboardData>('get_dashboard_data', { year, month }),

  /** 获取全部记录（不限月份） */
  getAll: () => invoke<OrderRecord[]>('get_all_records'),

  /** 更新扣罚单 */
  updatePenalty: (id: number, penalty: number) =>
    invoke<OrderRecord>('update_order_penalty', { id, penalty }),

  /** 完整更新记录（含日期、员工） */
  updateFull: (id: number, year: number, month: number, day: number,
    staffId: number, dailyOrder: number, remark?: string) =>
    invoke<OrderRecord>('update_order_record_full', {
      id, year, month, day, staffId, dailyOrder, remark,
    }),

  /** 跨月复制（复制上月在职员工结构到当月） */
  copyPreviousMonth: (year: number, month: number) =>
    invoke<number>('copy_previous_month', { year, month }),

  /** 获取当前年月 */
  getCurrentYearMonth: () => invoke<[number, number]>('get_current_year_month'),

  /** 获取月度扣罚单 */
  getPenalty: (year: number, month: number) =>
    invoke<MonthlyPenalty>('get_penalty', { year, month }),

  /** 设置月度扣罚单 */
  setPenalty: (year: number, month: number, penalty: number) =>
    invoke<MonthlyPenalty>('set_penalty', { year, month, penalty }),

  /** 获取含扣罚单的月度汇总 */
  getSummaryWithPenalty: (year: number, month: number) =>
    invoke<MonthlySummaryWithPenalty>('get_summary_with_penalty', { year, month }),

  /** 备份数据库 */
  backupDatabase: () => invoke<string>('backup_database'),

  /** 恢复数据库 */
  restoreDatabase: () => invoke<string>('restore_database'),
}

/** Excel导出仓库 */
export const exportRepo = {
  /** 导出月度明细 */
  monthlyDetail: (year: number, month: number) =>
    invoke<string>('export_monthly_detail', { year, month }),

  /** 导出员工维度 */
  employeeRange: (
    staffId: number, startYear: number, startMonth: number,
    endYear: number, endMonth: number,
  ) => invoke<string>('export_employee_range', {
    staffId, startYear, startMonth, endYear, endMonth,
  }),

  /** 导出月度汇总对比 */
  monthlyComparison: (periods: [number, number][]) =>
    invoke<string>('export_monthly_comparison', { periods }),
}
