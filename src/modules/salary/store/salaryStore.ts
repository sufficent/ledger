import { create } from 'zustand'
import type { SalaryData } from '../types'
import { salaryRepo } from '@/database/salaryRepo'

interface SalaryState {
  data: SalaryData | null
  loading: boolean
  thresholdEnabled: boolean

  fetchData: (year: number, month: number, override?: boolean) => Promise<void>
  updateRestDays: (staffId: number, restDays: number) => Promise<void>
  setThresholdEnabled: (v: boolean) => void
}

export const useSalaryStore = create<SalaryState>((set, get) => ({
  data: null,
  loading: false,
  thresholdEnabled: true,

  fetchData: async (year, month, override) => {
    set({ loading: true })
    try {
      const ov = override !== undefined ? override : get().thresholdEnabled
      const data = await salaryRepo.getData(year, month, ov)
      set({ data })
    } catch (e) {
      console.error('获取薪资数据失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  setThresholdEnabled: (v: boolean) => {
    set({ thresholdEnabled: v })
    const { data } = get()
    if (data) {
      get().fetchData(data.year, data.month, v)
    }
  },

  updateRestDays: async (staffId, restDays) => {
    const data = get().data
    if (!data) return
    await salaryRepo.setRestDays(data.year, data.month, staffId, restDays)
    await get().fetchData(data.year, data.month)
  },
}))
