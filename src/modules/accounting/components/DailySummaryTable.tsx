import { Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DailySummary, OrderRecord } from '@/shared/types'
import { useAccountingStore } from '../store/accountingStore'

function DailySummaryTable(): JSX.Element {
  const dailyData = useAccountingStore(s => s.dailyData)
  const loading = useAccountingStore(s => s.loading)
  const year = useAccountingStore(s => s.year)
  const month = useAccountingStore(s => s.month)

  const mainColumns: ColumnsType<DailySummary> = [
    {
      title: '日期', dataIndex: 'day', key: 'day', width: 140,
      render: (day: number) => `${month}月${day}日`,
    },
    {
      title: '员工数', dataIndex: 'staff_count', key: 'staff_count', width: 100,
    },
    {
      title: '日单量', dataIndex: 'daily_order_total', key: 'daily_order_total', width: 120,
      sorter: (a, b) => a.daily_order_total - b.daily_order_total,
    },
    {
      title: '扣罚单', dataIndex: 'penalty_total', key: 'penalty_total', width: 120,
    },
    {
      title: '剩余单量', dataIndex: 'remaining_total', key: 'remaining_total', width: 130,
      sorter: (a, b) => a.remaining_total - b.remaining_total,
      render: (val: number) => (
        <span style={{ fontWeight: 700, color: val >= 0 ? '#1A8A4A' : '#E55353' }}>
          {val}
        </span>
      ),
    },
  ]

  // 展开行：当天每位员工明细
  const detailColumns: ColumnsType<OrderRecord> = [
    { title: '员工', dataIndex: 'staff_name', key: 'staff_name', width: 120 },
    { title: '日单量', dataIndex: 'daily_order', key: 'daily_order', width: 100 },
    { title: '扣罚单', dataIndex: 'penalty', key: 'penalty', width: 100 },
    {
      title: '剩余', dataIndex: 'remaining', key: 'remaining', width: 100,
      render: (val: number) => (
        <span style={{ fontWeight: 600, color: val >= 0 ? '#1A8A4A' : '#E55353' }}>
          {val}
        </span>
      ),
    },
    { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true, render: (v: string) => v || '-' },
  ]

  return (
    <div style={{
      background: '#fff', borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      <Table<DailySummary>
        columns={mainColumns}
        dataSource={dailyData}
        rowKey="day"
        loading={loading}
        expandable={{
          expandedRowRender: (record) => (
            <Table<OrderRecord>
              columns={detailColumns}
              dataSource={record.records}
              rowKey="id"
              pagination={false}
              size="small"
            />
          ),
        }}
        scroll={{ y: 480 }}
        pagination={false}
        locale={{ emptyText: '本月暂无记录' }}
        summary={() => {
          const totalOrder = dailyData.reduce((s, d) => s + d.daily_order_total, 0)
          const totalPenalty = dailyData.reduce((s, d) => s + d.penalty_total, 0)
          const totalRemaining = dailyData.reduce((s, d) => s + d.remaining_total, 0)
          return (
            <Table.Summary.Row style={{ fontWeight: 700, background: '#FAFBFC' }}>
              <Table.Summary.Cell index={0}>月度合计</Table.Summary.Cell>
              <Table.Summary.Cell index={1}>{dailyData.length}天</Table.Summary.Cell>
              <Table.Summary.Cell index={2}>{totalOrder}</Table.Summary.Cell>
              <Table.Summary.Cell index={3}>{totalPenalty}</Table.Summary.Cell>
              <Table.Summary.Cell index={4}>
                <span style={{ color: totalRemaining >= 0 ? '#1A8A4A' : '#E55353' }}>
                  {totalRemaining}
                </span>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )
        }}
      />
    </div>
  )
}

export default DailySummaryTable
