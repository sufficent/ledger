/** 格式化数字，添加千位分隔符 */
export function formatNumber(num: number): string {
  return num.toLocaleString('zh-CN')
}

/** 计算环比变化百分比 */
export function calcMomChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return Math.round(((current - previous) / previous) * 1000) / 10
}

/** 格式化为2位小数的字符串 */
export function formatDecimal(num: number): string {
  return num.toFixed(2)
}
