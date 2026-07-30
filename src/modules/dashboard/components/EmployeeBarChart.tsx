import { Card } from 'antd'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import type { StaffMonthlyTotal } from '@/shared/types'
import { formatYearMonth } from '@/shared/utils/date'
import { useAccountingStore } from '@/modules/accounting/store/accountingStore'
import { formatNumber } from '@/shared/utils/number'

interface EmployeeBarChartProps {
  data: StaffMonthlyTotal[]
}

function EmployeeBarChart({ data }: EmployeeBarChartProps): JSX.Element {
  const year = useAccountingStore(s => s.year)
  const month = useAccountingStore(s => s.month)

  const chartData = data
    .filter(d => d.total > 0)
    .map(d => ({
      name: d.staff_name,
      total: d.total,
    }))

  return (
    <Card title={`${formatYearMonth(year, month)} 员工单量对比`}>
      <div className="chart-container">
        {chartData.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 100, color: '#999' }}>
            暂无数据
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" fontSize={12} />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                fontSize={12}
              />
              <Tooltip
                formatter={(value: number) => [`${formatNumber(value)} 单`, '单量']}
              />
              <Bar dataKey="total" fill="#69DB7C" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  )
}

export default EmployeeBarChart
