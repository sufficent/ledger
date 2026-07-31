import { useEffect, useState } from 'react'
import { Table, App, Space, Button, Tag, Switch } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useSalaryStore } from '../store/salaryStore'
import type { SalaryRow, BossIncomeDetail } from '../types'
import { orderRepo } from '@/database/orderRepo'
import { useConfigStore } from '@/modules/config/store/configStore'
import { formatYearMonth, getPrevYearMonth, getNextYearMonth } from '@/shared/utils/date'

function SalaryPage(): JSX.Element {
  const { } = App.useApp()
  const fetchData = useSalaryStore(s => s.fetchData)
  const data = useSalaryStore(s => s.data)
  const loading = useSalaryStore(s => s.loading)
  const thresholdEnabled = useSalaryStore(s => s.thresholdEnabled)
  const setThresholdEnabled = useSalaryStore(s => s.setThresholdEnabled)
  const config = useConfigStore(s => s.config)

  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)

  useEffect(() => {
    orderRepo.getCurrentYearMonth().then(([y, m]) => { setYear(y); setMonth(m) })
  }, [])

  useEffect(() => { fetchData(year, month) }, [year, month, fetchData])

  const staffColumns: ColumnsType<SalaryRow> = [
    { title: '成员', dataIndex: 'staff_name', key: 'name', width: 100, fixed: 'left',
      render: (name: string, row: SalaryRow) => <span>{name}</span>,
    },
    { title: '角色', dataIndex: 'role', key: 'role', width: 110,
      render: (role: string, row: SalaryRow) => {
        const labels: Record<string, { text: string; color: string }> = {
          boss: { text: '老板', color: 'gold' },
          employee: { text: '正式员工', color: 'blue' },
          probation: { text: '试用期员工', color: 'orange' },
        }
        const info = labels[role] || { text: role, color: 'default' }
        return (
          <Space size={4}>
            <Tag color={info.color} style={{ fontSize: 12 }}>{info.text}</Tag>
            {/* {row.threshold_exempt && (
              <Tag color="purple" style={{ fontSize: 11 }}>免审</Tag>
            )} */}
          </Space>
        )
      },
    },
    { title: '剩余单量', dataIndex: 'remaining', key: 'remaining', width: 100, align: 'right' },
    { title: '单价', dataIndex: 'unit_price', key: 'price', width: 80, align: 'right',
      render: (v: number) => `¥${v.toFixed(2)}` },
    { title: '单量薪资', dataIndex: 'order_salary', key: 'order', width: 110, align: 'right',
      render: (v: number) => <span style={{ fontWeight: 500 }}>¥{v.toFixed(2)}</span> },
    { title: '休息天', dataIndex: 'rest_days', key: 'rest', width: 100, align: 'center',
      render: (val: number) => <span>{val}</span>,
    },
    { title: '扣款', dataIndex: 'rest_penalty', key: 'penalty', width: 90, align: 'right',
      render: (v: number) => v > 0 ? <span style={{ color: '#E55353' }}>-¥{v}</span> : '-' },
    {
      title: '实发薪资', dataIndex: 'net_salary', key: 'net', width: 130, align: 'right', fixed: 'right',
      render: (v: number, row: SalaryRow) => {
        if (row.role === 'probation' && v === 0) {
          return <span style={{ fontSize: 12, color: '#bbb' }}>试用期不发薪</span>
        }
        return (
          <span style={{ fontSize: 15, fontWeight: 700, color: v >= 0 ? '#1A8A4A' : '#E55353' }}>
            ¥{v.toFixed(2)}
          </span>
        )
      },
    },
  ]

  const bossColumns: ColumnsType<BossIncomeDetail> = [
    { title: '来源', dataIndex: 'source', key: 'source', width: 150 },
    { title: '剩余单量', dataIndex: 'remaining', key: 'remaining', width: 110, align: 'right' },
    { title: '单价', dataIndex: 'unit_price', key: 'price', width: 90, align: 'right',
      render: (v: number) => `¥${v.toFixed(2)}` },
    { title: '金额', dataIndex: 'amount', key: 'amount', width: 120, align: 'right',
      render: (v: number) => <span style={{ fontWeight: 600 }}>¥{v.toFixed(2)}</span> },
  ]

  return (
    <App>
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>薪资管理</h2>
          <Space>
            <Switch
              size="small"
              checked={thresholdEnabled}
              onChange={setThresholdEnabled}
            />
            <span style={{ fontSize: 13, color: thresholdEnabled ? '#4F6EF7' : '#7F8C9B' }}>
              {thresholdEnabled ? `已开启${config?.threshold_3120 || 3120}` : `已关闭${config?.threshold_3120 || 3120}`}
            </span>
            <Button icon={<LeftOutlined />} onClick={() => {
              const p = getPrevYearMonth(year, month); setYear(p.year); setMonth(p.month)
            }} />
            <span style={{ fontSize: 16, fontWeight: 600, minWidth: 120, textAlign: 'center' }}>
              {formatYearMonth(year, month)}
            </span>
            <Button icon={<RightOutlined />} onClick={() => {
              const n = getNextYearMonth(year, month); setYear(n.year); setMonth(n.month)
            }} />
          </Space>
        </div>

        {/* 成员薪资明细 */}
        <div style={{ background: '#fff', borderRadius: 8, padding: 16, marginBottom: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>成员薪资明细</h3>
          <Table<SalaryRow> columns={staffColumns} dataSource={data?.staff_salaries || []}
            rowKey="staff_id" loading={loading} pagination={false} size="small"
            scroll={{ x: 700 }}
            rowClassName={(_, index) => index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}
            summary={() => {
              if (!data) return null
              const totalNet = data.staff_salaries.reduce((s, r) => s + r.net_salary, 0)
              return (
                <Table.Summary.Row style={{ fontWeight: 700, background: '#FAFBFC' }}>
                  <Table.Summary.Cell index={0}>合计</Table.Summary.Cell>
                  <Table.Summary.Cell index={1} />
                  <Table.Summary.Cell index={2} />
                  <Table.Summary.Cell index={3} />
                  <Table.Summary.Cell index={4} align="right">
                    {data.staff_salaries.reduce((s, r) => s + r.order_salary, 0).toFixed(2)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} />
                  <Table.Summary.Cell index={6} align="right">
                    -{data.staff_salaries.reduce((s, r) => s + r.rest_penalty, 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} align="right">
                    <span style={{ fontSize: 15, color: '#1A8A4A' }}>¥{totalNet.toFixed(2)}</span>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )
            }}
          />
        </div>

        {/* 老板收益 */}
        {data?.boss_income && (
          <div style={{ background: '#fff', borderRadius: 8, padding: 16,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h3 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>
              老板收益（{data.boss_income.staff_name}）
            </h3>
            <Table<BossIncomeDetail> columns={bossColumns}
              dataSource={data.boss_income.details} rowKey="source"
              pagination={false} size="small"
              summary={() => (
                <Table.Summary.Row style={{ fontWeight: 700, background: '#FAFBFC' }}>
                  <Table.Summary.Cell index={0}>老板合计</Table.Summary.Cell>
                  <Table.Summary.Cell index={1} />
                  <Table.Summary.Cell index={2} />
                  <Table.Summary.Cell index={3} align="right">
                    <span style={{ fontSize: 16, color: '#1A8A4A' }}>¥{data.boss_income!.total.toFixed(2)}</span>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </div>
        )}
      </div>
    </App>
  )
}

export default SalaryPage
