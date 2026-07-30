import { useAccountingStore } from '../store/accountingStore'
import { formatNumber } from '@/shared/utils/number'

function MonthlySummaryPanel(): JSX.Element | null {
  const summary = useAccountingStore(s => s.summary)

  if (!summary || summary.per_staff.length === 0) return null

  const remaining = summary.grand_total

  return (
    <div style={{
      background: '#fff', borderRadius: 8, padding: 20,
      marginTop: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>月度汇总</h3>

      {/* 全员总单量 − 扣罚单 = 剩余单量 */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 20,
        padding: '16px 24px',
        background: 'linear-gradient(135deg, #F8F9FF, #F0F2FF)',
        borderRadius: 10, border: '1px solid #E8EBF2',
        flexWrap: 'wrap',
      }}>
        <div style={{ minWidth: 140 }}>
          <div style={{ fontSize: 12, color: '#7F8C9B', marginBottom: 4 }}>全员总单量</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#4F6EF7' }}>
            {formatNumber(summary.grand_total + summary.grand_penalty)}
          </div>
        </div>

        <div style={{ fontSize: 20, color: '#999', fontWeight: 300 }}>−</div>

        <div style={{ minWidth: 120 }}>
          <div style={{ fontSize: 12, color: '#7F8C9B', marginBottom: 4 }}>扣罚单合计</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#E55353' }}>
            {formatNumber(summary.grand_penalty)}
          </div>
        </div>

        <div style={{ fontSize: 20, color: '#999', fontWeight: 300 }}>=</div>

        <div style={{
          minWidth: 160, padding: '12px 24px',
          background: remaining >= 0
            ? 'linear-gradient(135deg, #E6F9ED, #D4F5E0)'
            : 'linear-gradient(135deg, #FFEBEB, #FFD4D4)',
          borderRadius: 8,
        }}>
          <div style={{ fontSize: 12, color: remaining >= 0 ? '#1A8A4A' : '#C94545', marginBottom: 4 }}>
            剩余单量
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: remaining >= 0 ? '#1A8A4A' : '#C94545' }}>
            {formatNumber(remaining)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MonthlySummaryPanel
