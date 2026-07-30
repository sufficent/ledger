import { useEffect } from 'react'
import { Table, InputNumber, App, Spin } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useConfigStore } from '../store/configStore'

interface ConfigRow {
  key: string
  label: string
  value: number
  step: number
  unit: string
}

function ConfigPage(): JSX.Element {
  const { message } = App.useApp()
  const fetchConfig = useConfigStore(s => s.fetchConfig)
  const setValue = useConfigStore(s => s.setValue)
  const config = useConfigStore(s => s.config)
  const loading = useConfigStore(s => s.loading)
  const saving = useConfigStore(s => s.saving)

  useEffect(() => { fetchConfig() }, [fetchConfig])

  if (!config) return <Spin style={{ display: 'block', marginTop: 100 }} />

  const dataSource: ConfigRow[] = [
    { key: 'daily_task', label: '日任务单量', value: config.daily_task, step: 10, unit: '单/天' },
    { key: 'threshold_3120', label: '月任务单量', value: config.threshold_3120, step: 100, unit: '单/月' },
    { key: 'price_employee_above', label: '正式员工达标单价', value: config.price_employee_above, step: 0.1, unit: '元/单' },
    { key: 'price_employee_below', label: '正式员工未达标单价', value: config.price_employee_below, step: 0.1, unit: '元/单' },
    { key: 'price_boss', label: '老板单价', value: config.price_boss, step: 0.1, unit: '元/单' },
    { key: 'price_probation', label: '试用期员工单价', value: config.price_probation, step: 0.1, unit: '元/单' },
    { key: 'commission_above', label: '老板提成比例(达标)', value: config.commission_above, step: 0.01, unit: '元/单' },
    { key: 'commission_below', label: '老板提成比例(未达标)', value: config.commission_below, step: 0.01, unit: '元/单' },
    { key: 'commission_probation', label: '试用期提成比例', value: config.commission_probation, step: 0.01, unit: '(系数)' },
    { key: 'rest_days_limit', label: '休息天数上限', value: config.rest_days_limit, step: 1, unit: '天' },
    { key: 'rest_penalty_per_day', label: '超休扣款', value: config.rest_penalty_per_day, step: 10, unit: '元/天' },
  ]

  const handleChange = async (key: string, val: number | null): Promise<void> => {
    if (val === null) return
    await setValue(key, String(val))
    message.success('已保存')
  }

  const columns: ColumnsType<ConfigRow> = [
    { title: '参数', dataIndex: 'label', key: 'label', width: 200 },
    {
      title: '当前值', dataIndex: 'value', key: 'value', width: 180,
      render: (val: number, row: ConfigRow) => (
        <InputNumber
          value={val} step={row.step} min={0} style={{ width: 120 }}
          onChange={(v) => handleChange(row.key, v)}
        />
      ),
    },
    { title: '单位', dataIndex: 'unit', key: 'unit', width: 100 },
  ]

  return (
    <App>
      <div className="page-container">
        <h2 style={{ marginBottom: 20, fontSize: 20, fontWeight: 600 }}>参数配置</h2>
        <div style={{ background: '#fff', borderRadius: 8, padding: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)', maxWidth: 600 }}>
          <Table<ConfigRow> columns={columns} dataSource={dataSource}
            rowKey="key" loading={loading || saving} pagination={false} size="small" />
        </div>
      </div>
    </App>
  )
}

export default ConfigPage
