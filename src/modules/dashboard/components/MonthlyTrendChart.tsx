import { Card } from 'antd'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts'
import type { MonthTotal } from '@/shared/types'
import { formatYearMonth } from '@/shared/utils/date'

interface MonthlyTrendChartProps {
  data: MonthTotal[]
}

function MonthlyTrendChart({ data }: MonthlyTrendChartProps): JSX.Element {
  const chartData = data.map(d => ({
    name: formatYearMonth(d.year, d.month),
    total: d.total,
  }))

  return (
    <Card title="近12个月全员单量趋势" style={{ marginBottom: 20 }}>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip
              formatter={(value: number) => [`${value} 单`, '总单量']}
            />
            <Bar dataKey="total" fill="#4F6EF7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default MonthlyTrendChart
