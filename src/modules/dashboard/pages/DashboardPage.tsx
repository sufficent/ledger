import { useEffect } from 'react'
import { App, Row, Col, DatePicker, Button, Space } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useDashboardStore } from '../store/dashboardStore'
import { useGlobalStore } from '@/store'
import KpiCards from '../components/KpiCards'
import MonthlyTrendChart from '../components/MonthlyTrendChart'
import EmployeeBarChart from '../components/EmployeeBarChart'
import MultiEmployeeLineChart from '../components/MultiEmployeeLineChart'
import { orderRepo } from '@/database/orderRepo'
import { formatYearMonth, getPrevYearMonth, getNextYearMonth } from '@/shared/utils/date'

function DashboardPage(): JSX.Element {
  const kpiData = useDashboardStore(s => s.kpiData)
  const trendData = useDashboardStore(s => s.trendData)
  const barData = useDashboardStore(s => s.barData)
  const loading = useDashboardStore(s => s.loading)
  const fetchAll = useDashboardStore(s => s.fetchAll)

  const currentYear = useGlobalStore(s => s.currentYear)
  const currentMonth = useGlobalStore(s => s.currentMonth)
  const setYearMonth = useGlobalStore(s => s.setYearMonth)

  useEffect(() => {
    orderRepo.getCurrentYearMonth().then(([year, month]) => {
      setYearMonth(year, month)
    }).catch(() => {
      const now = new Date()
      setYearMonth(now.getFullYear(), now.getMonth() + 1)
    })
  }, [setYearMonth])

  useEffect(() => {
    fetchAll(currentYear, currentMonth)
  }, [currentYear, currentMonth, fetchAll])

  const handlePrev = () => {
    const prev = getPrevYearMonth(currentYear, currentMonth)
    setYearMonth(prev.year, prev.month)
  }

  const handleNext = () => {
    const next = getNextYearMonth(currentYear, currentMonth)
    setYearMonth(next.year, next.month)
  }

  return (
    <App>
      <div className="page-container">
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 20,
        }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>工作台</h2>
          <Space>
            <Button icon={<LeftOutlined />} onClick={handlePrev} />
            <span style={{ fontSize: 16, fontWeight: 600, minWidth: 120, textAlign: 'center' }}>
              {formatYearMonth(currentYear, currentMonth)}
            </span>
            <Button icon={<RightOutlined />} onClick={handleNext} />
            <DatePicker
              picker="month"
              value={dayjs().year(currentYear).month(currentMonth - 1).startOf('month')}
              onChange={(v) => {
                if (v) setYearMonth(v.year(), v.month() + 1)
              }}
              format="YYYY年MM月"
              allowClear={false}
              style={{ marginLeft: 8 }}
            />
          </Space>
        </div>

        <KpiCards data={kpiData} loading={loading} />

        <Row gutter={20}>
          <Col xs={24} lg={12}>
            <MonthlyTrendChart data={trendData} />
          </Col>
          <Col xs={24} lg={12}>
            <EmployeeBarChart data={barData} />
          </Col>
        </Row>

        <MultiEmployeeLineChart />
      </div>
    </App>
  )
}

export default DashboardPage
