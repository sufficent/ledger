import { create } from 'zustand'
import type { DashboardData, MonthTotal, StaffMonthlyTotal, MonthlyStaffData } from '@/shared/types'
import { orderRepo } from '@/database/orderRepo'

interface DashboardState {
  kpiData: DashboardData | null
  trendData: MonthTotal[]
  barData: StaffMonthlyTotal[]
  lineData: MonthlyStaffData[]
  selectedStaffIds: number[]
  loading: boolean

  fetchAll: (year: number, month: number) => Promise<void>
  setSelectedStaffIds: (ids: number[]) => void
  fetchMultiTrend: (year: number, staffIds: number[]) => Promise<void>
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  kpiData: null,
  trendData: [],
  barData: [],
  lineData: [],
  selectedStaffIds: [],
  loading: false,

  fetchAll: async (year: number, month: number) => {
    set({ loading: true })
    try {
      const [kpiData, trendData, barData] = await Promise.all([
        orderRepo.getDashboardData(year, month),
        orderRepo.getTrend(12),
        orderRepo.getEmployeeCompare(year, month),
      ])
      set({ kpiData, trendData, barData })
    } catch (e) {
      console.error('获取仪表盘数据失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  setSelectedStaffIds: (ids: number[]) => {
    set({ selectedStaffIds: ids })
    if (ids.length > 0) {
      get().fetchMultiTrend(new Date().getFullYear(), ids)
    } else {
      set({ lineData: [] })
    }
  },

  fetchMultiTrend: async (year: number, staffIds: number[]) => {
    if (staffIds.length === 0) {
      set({ lineData: [] })
      return
    }
    try {
      const lineData = await orderRepo.getMultiEmployeeTrend(year, staffIds)
      set({ lineData })
    } catch (e) {
      console.error('获取多员工趋势失败:', e)
    }
  },
}))
