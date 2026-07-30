import { useState } from 'react'
import { Card, DatePicker, Button, App, Tag } from 'antd'
import { DownloadOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { exportRepo } from '@/database/orderRepo'
import { formatYearMonth } from '@/shared/utils/date'

function ComparisonExportCard(): JSX.Element {
  const { message } = App.useApp()
  const [months, setMonths] = useState<dayjs.Dayjs[]>([dayjs()])
  const [loading, setLoading] = useState(false)

  const addMonth = (): void => {
    if (months.length >= 12) {
      message.warning('最多选择12个月')
      return
    }
    setMonths([...months, dayjs()])
  }

  const removeMonth = (index: number): void => {
    if (months.length <= 1) return
    setMonths(months.filter((_, i) => i !== index))
  }

  const handleExport = async (): Promise<void> => {
    setLoading(true)
    try {
      const periods: [number, number][] = months.map(m => [
        m.year(), m.month() + 1,
      ])
      const path = await exportRepo.monthlyComparison(periods)
      message.success(`已导出 → ${path}`)
    } catch (e: unknown) {
      if (String(e).includes('用户取消了保存')) return
      message.error(`导出失败: ${String(e)}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      title="月度汇总对比导出"
      style={{ marginBottom: 16 }}
    >
      <p style={{ color: '#7F8C9B', marginBottom: 16 }}>
        导出多个月份的员工单量横向对比表（列：月份，行：员工）
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {months.map((m, idx) => (
          <Tag
            key={idx}
            closable={months.length > 1}
            onClose={() => removeMonth(idx)}
            color="blue"
            style={{ padding: '4px 12px', fontSize: 14 }}
          >
            {formatYearMonth(m.year(), m.month() + 1)}
          </Tag>
        ))}
        <Button
          size="small"
          icon={<PlusOutlined />}
          onClick={addMonth}
          disabled={months.length >= 12}
        >
          添加月份
        </Button>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {months.map((m, idx) => (
          <DatePicker
            key={idx}
            picker="month"
            value={m}
            onChange={(v) => {
              if (v) {
                const newMonths = [...months]
                newMonths[idx] = v
                setMonths(newMonths)
              }
            }}
            allowClear={false}
            style={{ width: 160 }}
          />
        ))}
      </div>

      <div style={{ marginTop: 16 }}>
        <Button
          type="primary"
          icon={<DownloadOutlined />}
          onClick={handleExport}
          loading={loading}
        >
          导出 Excel
        </Button>
      </div>
    </Card>
  )
}

export default ComparisonExportCard
