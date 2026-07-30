import { create } from 'zustand'
import type { OrderRecord, DailySummary, MonthlySummary } from '@/shared/types'
import { orderRepo } from '@/database/orderRepo'

type ViewMode = 'month' | 'day'

interface AccountingState {
  year: number
  month: number
  records: OrderRecord[]
  dailyData: DailySummary[]
  summary: MonthlySummary | null
  loading: boolean
  selectedRowKeys: number[]
  viewMode: ViewMode

  setYearMonth: (year: number, month: number) => void
  setViewMode: (mode: ViewMode) => void
  fetchRecords: () => Promise<void>
  fetchDailySummary: () => Promise<void>
  fetchSummary: () => Promise<void>
  refreshData: () => Promise<void>
  addRecord: (input: Parameters<typeof orderRepo.add>[0]) => Promise<OrderRecord>
  updateRecord: (id: number, dailyOrder: number, remark?: string) => Promise<void>
  updatePenalty: (id: number, penalty: number) => Promise<void>
  updateRecordFull: (id: number, year: number, month: number, day: number,
    staffId: number, dailyOrder: number, remark?: string) => Promise<void>
  deleteRecord: (id: number) => Promise<void>
  batchDelete: () => Promise<void>
  setSelectedRowKeys: (keys: number[]) => void
}

export const useAccountingStore = create<AccountingState>((set, get) => ({
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  records: [],
  dailyData: [],
  summary: null,
  loading: false,
  selectedRowKeys: [],
  viewMode: 'month' as ViewMode,

  setYearMonth: (year: number, month: number) => {
    set({ year, month })
    get().refreshData()
  },

  setViewMode: (mode: ViewMode) => {
    set({ viewMode: mode })
    // 切换视图时重新加载对应数据
    if (mode === 'day') {
      get().fetchDailySummary()
    }
  },

  // 统一刷新方法
  refreshData: async () => {
    const { year, month, viewMode } = get()
    set({ loading: true })
    try {
      if (viewMode === 'day') {
        const [dailyData, summary] = await Promise.all([
          orderRepo.getDailySummary(year, month),
          orderRepo.getMonthlySummary(year, month),
        ])
        set({ dailyData, summary, selectedRowKeys: [] })
      } else {
        const [records, summary] = await Promise.all([
          orderRepo.getMonthly(year, month),
          orderRepo.getMonthlySummary(year, month),
        ])
        set({ records, summary, selectedRowKeys: [] })
      }
    } catch (e) {
      console.error('刷新数据失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  fetchDailySummary: async () => {
    const { year, month } = get()
    set({ loading: true })
    try {
      const [dailyData, summary] = await Promise.all([
        orderRepo.getDailySummary(year, month),
        orderRepo.getMonthlySummary(year, month),
      ])
      set({ dailyData, summary })
    } catch (e) {
      console.error('获取日汇总失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  fetchRecords: async () => {
    const { year, month } = get()
    set({ loading: true })
    try {
      const records = await orderRepo.getMonthly(year, month)
      set({ records, selectedRowKeys: [] })
    } catch (e) {
      console.error('获取记录失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  fetchSummary: async () => {
    const { year, month } = get()
    try {
      const summary = await orderRepo.getMonthlySummary(year, month)
      set({ summary })
    } catch (e) {
      console.error('获取汇总失败:', e)
    }
  },

  addRecord: async (input) => {
    const record = await orderRepo.add(input)
    await get().refreshData()
    return record
  },

  updateRecord: async (id, dailyOrder, remark) => {
    await orderRepo.update(id, dailyOrder, remark)
    await get().refreshData()
  },

  updatePenalty: async (id, penalty) => {
    await orderRepo.updatePenalty(id, penalty)
    await get().refreshData()
  },

  updateRecordFull: async (id, year, month, day, staffId, dailyOrder, remark) => {
    await orderRepo.updateFull(id, year, month, day, staffId, dailyOrder, remark)
    await get().refreshData()
  },

  deleteRecord: async (id) => {
    await orderRepo.delete(id)
    await get().refreshData()
  },

  batchDelete: async () => {
    const { selectedRowKeys } = get()
    if (selectedRowKeys.length > 0) {
      await orderRepo.batchDelete(selectedRowKeys)
      await get().refreshData()
    }
  },

  setSelectedRowKeys: (keys) => set({ selectedRowKeys: keys }),
}))
