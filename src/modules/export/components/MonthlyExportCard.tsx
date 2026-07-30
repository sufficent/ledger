import { useState } from 'react'
import { Card, DatePicker, Button, App } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { exportRepo } from '@/database/orderRepo'
import { formatYearMonth } from '@/shared/utils/date'

function MonthlyExportCard(): JSX.Element {
  const { message } = App.useApp()
  const [month, setMonth] = useState<dayjs.Dayjs>(dayjs())
  const [loading, setLoading] = useState(false)

  const handleExport = async (): Promise<void> => {
    setLoading(true)
    try {
      const year = month.year()
      const mon = month.month() + 1
      const path = await exportRepo.monthlyDetail(year, mon)
      message.success(`已导出: ${formatYearMonth(year, mon)} → ${path}`)
    } catch (e: unknown) {
      if (String(e).includes('用户取消了保存')) return
      message.error(`导出失败: ${String(e)}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      title="月度明细导出"
      style={{ marginBottom: 16 }}
    >
      <p style={{ color: '#7F8C9B', marginBottom: 16 }}>
        导出指定月份的完整明细数据（含每位员工月度汇总）
      </p>
      <DatePicker
        picker="month"
        value={month}
        onChange={(v) => v && setMonth(v)}
        style={{ marginRight: 12, width: 200 }}
        allowClear={false}
      />
      <Button
        type="primary"
        icon={<DownloadOutlined />}
        onClick={handleExport}
        loading={loading}
      >
        导出 Excel
      </Button>
    </Card>
  )
}

export default MonthlyExportCard
