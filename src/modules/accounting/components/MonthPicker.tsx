import { Button, Space, DatePicker, App } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { getPrevYearMonth, getNextYearMonth, formatYearMonth } from '@/shared/utils/date'
import { useAccountingStore } from '../store/accountingStore'
import dayjs from 'dayjs'

function MonthPicker(): JSX.Element {
  const year = useAccountingStore(s => s.year)
  const month = useAccountingStore(s => s.month)
  const setYearMonth = useAccountingStore(s => s.setYearMonth)
  const { message } = App.useApp()

  // 使用 dayjs 对象避免字符串解析问题
  const currentValue = dayjs().year(year).month(month - 1).startOf('month')

  const handlePrev = (): void => {
    const prev = getPrevYearMonth(year, month)
    setYearMonth(prev.year, prev.month)
  }

  const handleNext = (): void => {
    const next = getNextYearMonth(year, month)
    setYearMonth(next.year, next.month)
  }

  // 从 dayjs 对象中提取年月，避免字符串解析格式不匹配
  const handleJump = (value: dayjs.Dayjs | null): void => {
    if (value && value.isValid()) {
      const y = value.year()
      const m = value.month() + 1 // dayjs month 从0开始
      setYearMonth(y, m)
      message.success(`已切换到 ${formatYearMonth(y, m)}`)
    }
  }

  return (
    <Space>
      <Button icon={<LeftOutlined />} onClick={handlePrev} />
      <span style={{ fontSize: 18, fontWeight: 600, minWidth: 140, textAlign: 'center' }}>
        {isNaN(year) || isNaN(month) ? '加载中...' : formatYearMonth(year, month)}
      </span>
      <Button icon={<RightOutlined />} onClick={handleNext} />
      <DatePicker
        picker="month"
        value={currentValue}
        onChange={handleJump}
        format="YYYY年MM月"
        style={{ marginLeft: 8 }}
        allowClear={false}
      />
    </Space>
  )
}

export default MonthPicker
