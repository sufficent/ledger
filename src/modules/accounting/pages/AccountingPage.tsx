import { useEffect, useState } from 'react'
import { Button, App, Popconfirm, Tooltip, Segmented } from 'antd'
import { CopyOutlined, FullscreenOutlined, FullscreenExitOutlined } from '@ant-design/icons'
import { useAccountingStore } from '../store/accountingStore'
import MonthPicker from '../components/MonthPicker'
import OrderEntryForm from '../components/OrderEntryForm'
import MonthlyDetailTable from '../components/MonthlyDetailTable'
import MatrixTable from '../components/MatrixTable'
import RankingPanel from '../components/RankingPanel'
import MonthlySummaryPanel from '../components/MonthlySummaryPanel'
import { orderRepo } from '@/database/orderRepo'
import { formatYearMonth } from '@/shared/utils/date'

function AccountingPage(): JSX.Element {
  const setYearMonth = useAccountingStore(s => s.setYearMonth)
  const year = useAccountingStore(s => s.year)
  const month = useAccountingStore(s => s.month)
  const records = useAccountingStore(s => s.records)
  const viewMode = useAccountingStore(s => s.viewMode)
  const setViewMode = useAccountingStore(s => s.setViewMode)
  const { message: msg } = App.useApp()
  const [copying, setCopying] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  // 当前月份无数据时才能复制上月
  const canCopy = records.length === 0

  // 默认加载当前年月
  useEffect(() => {
    orderRepo.getCurrentYearMonth().then(([year, month]) => {
      setYearMonth(year, month)
    }).catch(() => {
      const now = new Date()
      setYearMonth(now.getFullYear(), now.getMonth() + 1)
    })
  }, [setYearMonth])

  // 跨月复制 — onConfirm 同步触发，弹窗立即关闭，异步操作后台执行
  const handleCopyPrevious = (): void => {
    setCopying(true)
    const state = useAccountingStore.getState()
    orderRepo.copyPreviousMonth(state.year, state.month)
      .then(async (count) => {
        if (count > 0) {
          const [records, summary] = await Promise.all([
            orderRepo.getMonthly(state.year, state.month),
            orderRepo.getMonthlySummary(state.year, state.month),
          ])
          useAccountingStore.setState({ records, summary, selectedRowKeys: [] })
          msg.success(`已从上月复制 ${count} 条记录（单量已清零）`)
        } else {
          msg.info('上月无在职员工记录可复制')
        }
      })
      .catch((e) => msg.error(String(e)))
      .finally(() => setCopying(false))
  }

  return (
    <App>
      <div className="page-container">
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>记账管理</h2>
            {viewMode === 'month' && canCopy ? (
              <Popconfirm
                title={`复制上月数据到 ${formatYearMonth(year, month)}`}
                description="将复制上月在职员工的记录结构，单量清零"
                onConfirm={handleCopyPrevious}
                okText="确认复制"
                cancelText="取消"
              >
                <Button size="small" icon={<CopyOutlined />} loading={copying}>复制上月</Button>
              </Popconfirm>
            ) : viewMode === 'month' ? (
              <Tooltip title="当前月份已有数据，为避免数据覆盖，请在无数据的空月份使用此功能">
                <Button size="small" icon={<CopyOutlined />} disabled>复制上月</Button>
              </Tooltip>
            ) : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Segmented
              size="large"
              value={viewMode}
              onChange={(v) => setViewMode(v as 'month' | 'day')}
              options={[
                { label: '月视图', value: 'month' },
                { label: '日视图', value: 'day' },
              ]}
            />
            {viewMode === 'day' && (
              <Button
                size="small"
                icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                onClick={() => setFullscreen(!fullscreen)}
              >
                {fullscreen ? '退出' : '全屏'}
              </Button>
            )}
            <MonthPicker />
          </div>
        </div>

        <OrderEntryForm />

        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {viewMode === 'day' ? <MatrixTable /> : <MonthlyDetailTable />}
          </div>
          <RankingPanel />
        </div>

        <MonthlySummaryPanel />

        {/* 日视图全屏覆盖层 */}
        {fullscreen && viewMode === 'day' && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: '#F5F6FA', padding: 16,
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 12,
            }}>
              <span style={{ fontSize: 18, fontWeight: 600 }}>日视图 — 全屏</span>
              <Button
                icon={<FullscreenExitOutlined />}
                onClick={() => setFullscreen(false)}
              >
                退出全屏
              </Button>
            </div>
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
              <div style={{ flex: 1, minWidth: 0, overflow: 'auto' }}>
                <MatrixTable fullscreen />
              </div>
            </div>
          </div>
        )}
      </div>
    </App>
  )
}

export default AccountingPage
