import { useEffect } from 'react'
import { Card, Select } from 'antd'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { MonthlyStaffData } from '@/shared/types'
import { staffRepo } from '@/database/staffRepo'
import { formatYearMonth } from '@/shared/utils/date'
import { useDashboardStore } from '../store/dashboardStore'

const COLORS = ['#4F6EF7', '#FF6B6B', '#69DB7C', '#FFD43B',
  '#DA77F2', '#FFA94D', '#38D9A9', '#F783AC']

function MultiEmployeeLineChart(): JSX.Element {
  const selectedStaffIds = useDashboardStore(s => s.selectedStaffIds)
  const setSelectedStaffIds = useDashboardStore(s => s.setSelectedStaffIds)
  const lineData = useDashboardStore(s => s.lineData)

  // 加载员工列表用于选择器
  const [staffOptions, setStaffOptions] = React.useState<{ label: string; value: number }[]>([])
  useEffect(() => {
    staffRepo.getAll().then(list =>
      setStaffOptions(list.map(s => ({ label: s.name, value: s.id })))
    )
  }, [])

  // 将数据按月份分组，每个月份一条记录，包含所有选中员工的单量
  const chartData = (() => {
    const map = new Map<string, Record<string, number | string>>()
    lineData.forEach(d => {
      const key = formatYearMonth(d.year, d.month)
      if (!map.has(key)) {
        map.set(key, { month: key })
      }
      map.get(key)![d.staff_name] = d.total
    })
    return Array.from(map.values())
  })()

  // 获取选中员工的名称列表
  const selectedNames = staffOptions
    .filter(o => selectedStaffIds.includes(o.value))
    .map(o => o.label)

  return (
    <Card
      title="员工月度趋势对比"
      extra={
        <Select
          mode="multiple"
          placeholder="选择员工进行对比"
          style={{ minWidth: 240 }}
          options={staffOptions}
          value={selectedStaffIds}
          onChange={setSelectedStaffIds as (ids: (number | string)[]) => void}
          maxTagCount={3}
          allowClear
        />
      }
    >
      <div className="chart-container">
        {chartData.length === 0 || selectedStaffIds.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 100, color: '#999' }}>
            请选择员工查看趋势对比
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Legend />
              {selectedNames.map((name, idx) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={COLORS[idx % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  )
}

// Need React for hooks
import React from 'react'

export default MultiEmployeeLineChart
