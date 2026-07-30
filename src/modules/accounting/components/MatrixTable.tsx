import { useMemo } from 'react'
import { Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useAccountingStore } from '../store/accountingStore'
import { useConfigStore } from '@/modules/config/store/configStore'

interface DayRow {
  day: number
  staffData: Record<number, { name: string; daily: number; penalty: number; remaining: number; isRest: boolean }>
  day_daily: number
  day_penalty: number
  day_remaining: number
}

const REMAINING_COLOR = (val: number, threshold: number) =>
  val >= threshold ? '#1A8A4A' : '#FA8C16'

function MatrixTable({ fullscreen }: { fullscreen?: boolean } = {}): JSX.Element {
  const dailyData = useAccountingStore(s => s.dailyData)
  const loading = useAccountingStore(s => s.loading)
  const month = useAccountingStore(s => s.month)
  const threshold = useConfigStore(s => s.config?.threshold_3120 ?? 3120)
  const dailyTask = useConfigStore(s => s.config?.daily_task ?? 120)

  // 收集所有员工（按staff_id排序）
  const staffList = useMemo(() => {
    const map = new Map<number, string>()
    dailyData.forEach(d => d.records.forEach(r => map.set(r.staff_id, r.staff_name)))
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0])
  }, [dailyData])

  // 构建日期行数据
  const dataSource: DayRow[] = useMemo(() => {
    const map = new Map<number, DayRow>()
    dailyData.forEach(d => {
      const row: DayRow = {
        day: d.day,
        staffData: {},
        day_daily: 0,
        day_penalty: 0,
        day_remaining: 0,
      }
      d.records.forEach(r => {
        row.staffData[r.staff_id] = {
          name: r.staff_name, daily: r.daily_order,
          penalty: r.penalty, remaining: r.remaining,
          isRest: r.is_rest,
        }
        row.day_daily += r.daily_order
        row.day_penalty += r.penalty
        row.day_remaining += r.remaining
      })
      map.set(d.day, row)
    })
    return Array.from(map.values()).sort((a, b) => a.day - b.day)
  }, [dailyData])

  // 计算总计
  const totals = useMemo(() => {
    let daily = 0; let penalty = 0; let remaining = 0
    dataSource.forEach(d => { daily += d.day_daily; penalty += d.day_penalty; remaining += d.day_remaining })
    const perStaff: Record<number, number> = {}
    staffList.forEach(([sid]) => {
      perStaff[sid] = dataSource.reduce((s, d) => s + (d.staffData[sid]?.remaining || 0), 0)
    })
    return { daily, penalty, remaining, perStaff }
  }, [dataSource, staffList])

  // 动态列：日期 | 员工1 | 员工2 | ... | 日合计 | 扣罚 | 剩余
  const columns: ColumnsType<DayRow> = useMemo(() => {
    const cols: ColumnsType<DayRow> = [
      {
        title: '日期', dataIndex: 'day', key: 'date', width: 80, fixed: 'left',
        render: (day: number) => <span style={{ fontWeight: 500 }}>{month}月{day}日</span>,
      },
    ]

    staffList.forEach(([sid, name]) => {
      cols.push({
        title: name, key: `staff_${sid}`, width: 85, align: 'center',
        render: (_: unknown, row: DayRow) => {
          const sd = row.staffData[sid]
          if (!sd) return <span style={{ color: '#ddd' }}>—</span>
          // 休息日显示"休"
          if (sd.isRest) {
            return (
              <div style={{ fontSize: 14, color: '#E55353', fontWeight: 600, textAlign: 'center' }}>
                休
              </div>
            )
          }
          const { daily, penalty, remaining } = sd
          if (penalty > 0) {
            return (
              <div style={{
                display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'baseline',
                fontSize: 13, lineHeight: '20px',
                background: 'rgba(255,200,200,0.12)', borderRadius: 4, padding: '2px 6px',
              }}>
                <span><b>{daily}</b></span>
                <span style={{ color: '#E55353', fontSize: 12 }}>-{penalty}</span>
                <span style={{ color: REMAINING_COLOR(remaining, dailyTask), fontWeight: 600 }}>={remaining}</span>
              </div>
            )
          }
          return (
            <div style={{ fontSize: 13, color: REMAINING_COLOR(remaining, dailyTask), fontWeight: 600, textAlign: 'center' }}>
              {remaining}
            </div>
          )
        },
      })
    })

    // 汇总列
    cols.push(
      { title: '日单合计', key: 'day_daily', width: 88, align: 'center', fixed: 'right',
        render: (_: unknown, row: DayRow) => <b>{row.day_daily}</b> },
      { title: '扣罚', key: 'day_penalty', width: 68, align: 'center', fixed: 'right',
        render: (_: unknown, row: DayRow) => (
          <span style={{ color: '#E55353' }}>{row.day_penalty || ''}</span>
        ) },
      { title: '剩余', key: 'day_remaining', width: 78, align: 'center', fixed: 'right',
        render: (_: unknown, row: DayRow) => (
          <span style={{ fontWeight: 700, color: '#1A8A4A' }}>{row.day_remaining}</span>
        ) },
    )

    return cols
  }, [staffList, month])

  if (dataSource.length === 0) {
    return (
      <div style={{ background: '#fff', borderRadius: 8, padding: 60, textAlign: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', color: '#999' }}>
        本月暂无记录
      </div>
    )
  }

  return (
    <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <Table<DayRow>
        columns={columns}
        dataSource={dataSource}
        rowKey="day"
        loading={loading}
        pagination={false}
        scroll={{ x: 'max-content', y: fullscreen ? 'calc(100vh - 120px)' : undefined }}
        sticky={fullscreen ? { offsetHeader: 0 } : undefined}
        size="small"
        summary={() => (
          <Table.Summary.Row style={{ fontWeight: 700, background: '#FAFBFC' }}>
            <Table.Summary.Cell index={0}>月合计</Table.Summary.Cell>
            {staffList.map(([sid]) => (
              <Table.Summary.Cell key={`tot_${sid}`} index={staffList.indexOf([sid, '']) + 1} align="center">
                <span style={{ color: REMAINING_COLOR(totals.perStaff[sid] || 0, threshold) }}>{totals.perStaff[sid] || 0}</span>
              </Table.Summary.Cell>
            ))}
            <Table.Summary.Cell index={staffList.length + 1} align="center"><b>{totals.daily}</b></Table.Summary.Cell>
            <Table.Summary.Cell index={staffList.length + 2} align="center">
              <span style={{ color: '#E55353' }}>{totals.penalty || ''}</span>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={staffList.length + 3} align="center">
              <span style={{ color: REMAINING_COLOR(totals.remaining, threshold) }}>{totals.remaining}</span>
            </Table.Summary.Cell>
          </Table.Summary.Row>
        )}
        locale={{ emptyText: '本月暂无记录' }}
      />
    </div>
  )
}

export default MatrixTable
