import { useAccountingStore } from '../store/accountingStore'
import { formatNumber } from '@/shared/utils/number'

/** 排名徽章：金银铜 + 名次数字 */
function RankBadge({ rank }: { rank: number }): JSX.Element {
  const colors: Record<number, { bg: string; text: string }> = {
    1: { bg: 'linear-gradient(135deg, #FFD700, #FFA500)', text: '#8B6914' },
    2: { bg: 'linear-gradient(135deg, #C0C0C0, #A8A8A8)', text: '#555' },
    3: { bg: 'linear-gradient(135deg, #CD7F32, #B8722E)', text: '#fff' },
  }

  if (colors[rank]) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 28, height: 28, borderRadius: '50%',
        background: colors[rank].bg, color: colors[rank].text,
        fontSize: 14, fontWeight: 800, lineHeight: 1,
        boxShadow: `0 2px 6px rgba(0,0,0,0.15)`,
      }}>
        {rank}
      </span>
    )
  }

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 28, height: 28, borderRadius: '50%',
      background: '#F0F2F5', color: '#7F8C9B',
      fontSize: 13, fontWeight: 600, lineHeight: 1,
    }}>
      {rank}
    </span>
  )
}

function RankingPanel(): JSX.Element | null {
  const summary = useAccountingStore(s => s.summary)

  if (!summary || summary.per_staff.length === 0) return null

  // summary.per_staff 已按 total DESC 排序
  const ranking = summary.per_staff
    .filter(s => s.total > 0 || s.record_count > 0)
    .map((s, idx) => ({ ...s, rank: idx + 1 }))

  // 找出最大值用于进度条
  const maxTotal = ranking[0]?.total || 1

  return (
    <div style={{
      width: 280, flexShrink: 0,
      background: '#fff', borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      overflow: 'hidden',
    }}>
      {/* 标题 */}
      <div style={{
        padding: '14px 16px', borderBottom: '1px solid #f0f0f0',
        background: 'linear-gradient(90deg, #F8F9FF, #fff)',
      }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#2C3E50' }}>
          🏆 月度排名
        </h3>
      </div>

      {/* 排名列表 */}
      <div style={{ maxHeight: 484, overflowY: 'auto', padding: '8px 12px' }}>
        {ranking.map(item => {
          const barPercent = maxTotal > 0 ? (item.total / maxTotal) * 100 : 0
          return (
            <div key={item.staff_id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 8px', borderRadius: 8,
              marginBottom: 4,
              transition: 'background 0.15s',
              position: 'relative', overflow: 'hidden',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#F8F9FF')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {/* 排名徽章 */}
              <RankBadge rank={item.rank} />

              {/* 员工名 + 细进度条 */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'baseline', marginBottom: 4,
                }}>
                  <span style={{
                    fontSize: 13, fontWeight: 500,
                    color: item.rank <= 3 ? '#2C3E50' : '#555',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {item.staff_name}
                  </span>
                  <span style={{
                    fontSize: 14, fontWeight: 700, color: '#4F6EF7',
                    flexShrink: 0, marginLeft: 8,
                  }}>
                    {formatNumber(item.total)}
                  </span>
                </div>

                {/* 进度条 */}
                <div style={{
                  height: 4, background: '#F0F2F5', borderRadius: 2,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%', width: `${barPercent}%`,
                    background: item.rank <= 3
                      ? `linear-gradient(90deg, #4F6EF7, #748FFC)`
                      : `#DDE0EA`,
                    borderRadius: 2,
                    transition: 'width 0.4s ease',
                  }} />
                </div>

                {/* 天数和日均 */}
                <div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>
                  {item.record_count}天 · 日均 {item.record_count > 0
                    ? Math.round(item.total / item.record_count)
                    : 0}单
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 底部全员总计 */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid #f0f0f0',
        background: 'linear-gradient(135deg, #EEF0FF, #F8F9FF)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontSize: 13, color: '#7F8C9B' }}>剩余单量</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#4F6EF7' }}>
          {formatNumber(summary.grand_total)}
        </span>
      </div>
    </div>
  )
}

export default RankingPanel
