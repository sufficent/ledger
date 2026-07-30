import { Row, Col, Card, Statistic, Spin } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import type { DashboardData } from '@/shared/types'
import { calcMomChange } from '@/shared/utils/number'

interface KpiCardsProps {
  data: DashboardData | null
  loading: boolean
}

function KpiCards({ data, loading }: KpiCardsProps): JSX.Element {
  if (loading || !data) {
    return (
      <Row gutter={16} style={{ marginBottom: 20 }}>
        {[1, 2, 3, 4].map(i => (
          <Col xs={24} sm={12} lg={6} key={i}>
            <Card><Spin /></Card>
          </Col>
        ))}
      </Row>
    )
  }

  const momChange = calcMomChange(data.current_total, data.prev_total)
  const trendColor = momChange !== null && momChange >= 0 ? '#52c41a' : '#ff4d4f'
  const trendIcon = momChange !== null && momChange >= 0
    ? <ArrowUpOutlined />
    : <ArrowDownOutlined />

  return (
    <Row gutter={16} style={{ marginBottom: 20 }}>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="本月总单量"
            value={data.current_total}
            suffix="单"
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <div style={{ marginBottom: 8, fontSize: 14, color: '#7F8C9B' }}>环比变化</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: trendColor }}>
            {momChange !== null ? (
              <span>{trendIcon} {Math.abs(momChange)}%</span>
            ) : (
              <span style={{ fontSize: 16, color: '#999' }}>上月无数据</span>
            )}
          </div>
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="员工数量"
            value={data.staff_count}
            suffix="人"
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="日均单量"
            value={data.daily_avg}
            suffix="单/天"
            precision={1}
          />
        </Card>
      </Col>
    </Row>
  )
}

export default KpiCards
