import { create } from 'zustand'
import { getCurrentYearMonth } from '@/shared/utils/date'

/** 全局共享状态 */
interface GlobalState {
  /** 当前选中的年份 */
  currentYear: number
  /** 当前选中的月份 */
  currentMonth: number
  /** 设置当前年月 */
  setYearMonth: (year: number, month: number) => void
}

/** 全局Store — 跨模块共享的基础状态 */
export const useGlobalStore = create<GlobalState>((set) => {
  const { year, month } = getCurrentYearMonth()
  return {
    currentYear: year,
    currentMonth: month,
    setYearMonth: (year: number, month: number) => set({ currentYear: year, currentMonth: month }),
  }
})
