import { invoke } from '@tauri-apps/api/core'
import type { SalaryData } from '@/modules/salary/types'

export const salaryRepo = {
  getData: (year: number, month: number, thresholdEnabled?: boolean) =>
    invoke<SalaryData>('get_salary_data', { year, month, thresholdEnabled }),

  getAllRestDays: (year: number, month: number) =>
    invoke<[number, number][]>('get_all_rest_days', { year, month }),

  setRestDays: (year: number, month: number, staffId: number, restDays: number) =>
    invoke<void>('set_rest_days', { year, month, staffId, restDays }),
}
