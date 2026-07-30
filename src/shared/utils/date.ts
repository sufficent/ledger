/** 格式化年月显示 */
export function formatYearMonth(year: number, month: number): string {
  return `${year}年${month}月`
}

/** 格式化日期显示 */
export function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** 获取当前年月 */
export function getCurrentYearMonth(): { year: number; month: number } {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

/** 获取上个月的年月 */
export function getPrevYearMonth(year: number, month: number): { year: number; month: number } {
  if (month === 1) {
    return { year: year - 1, month: 12 }
  }
  return { year, month: month - 1 }
}

/** 获取下个月的年月 */
export function getNextYearMonth(year: number, month: number): { year: number; month: number } {
  if (month === 12) {
    return { year: year + 1, month: 1 }
  }
  return { year, month: month + 1 }
}

/** 生成近N个月的列表 */
export function getRecentMonths(count: number): { year: number; month: number }[] {
  const result: { year: number; month: number }[] = []
  const now = new Date()
  let year = now.getFullYear()
  let month = now.getMonth() + 1

  for (let i = 0; i < count; i++) {
    result.unshift({ year, month })
    const prev = getPrevYearMonth(year, month)
    year = prev.year
    month = prev.month
  }
  return result
}
