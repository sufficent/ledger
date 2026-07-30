import { useState, useEffect } from 'react'
import { Card, Select, DatePicker, Button, App } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Staff } from '@/shared/types'
import { staffRepo } from '@/database/staffRepo'
import { exportRepo } from '@/database/orderRepo'

function EmployeeExportCard(): JSX.Element {
  const { message } = App.useApp()
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [staffId, setStaffId] = useState<number | undefined>()
  const [startMonth, setStartMonth] = useState<dayjs.Dayjs>(dayjs().subtract(3, 'month'))
  const [endMonth, setEndMonth] = useState<dayjs.Dayjs>(dayjs())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    staffRepo.getAll().then(setStaffList)
  }, [])

  const handleExport = async (): Promise<void> => {
    if (!staffId) {
      message.warning('请选择员工')
      return
    }
    setLoading(true)
    try {
      const path = await exportRepo.employeeRange(
        staffId,
        startMonth.year(), startMonth.month() + 1,
        endMonth.year(), endMonth.month() + 1,
      )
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
      title="员工维度导出"
      style={{ marginBottom: 16 }}
    >
      <p style={{ color: '#7F8C9B', marginBottom: 16 }}>
        导出指定员工在某个时间范围内所有明细（按月份分Sheet）
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Select
          placeholder="选择员工"
          style={{ width: 180 }}
          options={staffList.map(s => ({ label: s.name, value: s.id }))}
          value={staffId}
          onChange={setStaffId}
          showSearch
          filterOption={(input, option) =>
            (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
          }
        />
        <DatePicker
          picker="month"
          value={startMonth}
          onChange={(v) => v && setStartMonth(v)}
          allowClear={false}
        />
        <span>至</span>
        <DatePicker
          picker="month"
          value={endMonth}
          onChange={(v) => v && setEndMonth(v)}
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
      </div>
    </Card>
  )
}

export default EmployeeExportCard
