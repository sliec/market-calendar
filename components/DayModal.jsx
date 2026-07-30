import { useState } from 'react'

export default function DayModal({ date, data, onClose }) {
  const [tab, setTab] = useState(0)

  if (!data) return null

  const tabs = ['今日看法', '外盘与板块', '关键发现']
  const fmtPct = (v) => (v >= 0 ? `+${v}` : `${v}`)
  const pctClass = (v) => v >= 0 ? 'm-rise' : 'm-fall'

  const formatDate = (d) => {
    const [y, m, day] = d.split('-')
    return `${y}年${parseInt(m)}月${parseInt(day)}日`
  }

  const sentimentMap = { up: 'bullish', down: 'bearish', neutral: 'neutral' }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="text-base font-bold" style={{color: 'var(--text-primary)'}}>{formatDate(date)}</div>
            <div className="text-xs mt-1" style={{color: 'var(--text-muted)'}}>
              {data.timeLabel}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Tabs */}
          <div className="modal-tabs">
            {tabs.map((t, i) => (
              <div
                key={i}
                className={`modal-tab ${tab === i ? 'active' : ''}`}
                onClick={() => setTab(i)}
              >{t}</div>
            ))}
          </div>

          {/* Tab 0: Today's View */}
          {tab === 0 && data.views && (
            <div>
              {/* Overall judgment */}
              <div className={`judgment-box ${sentimentMap[data.views.overall.sentiment] || 'neutral'}`}>
                <div className="judgment-emoji">{data.views.overall.emoji}</div>
                <div className="judgment-text">{data.views.overall.judgment}</div>
                <div className="judgment-desc">{data.views.overall.narrative}</div>
              </div>

              {/* Index chips */}
              <div className="index-row">
                {data.views.indices && data.views.indices.map((idx, i) => (
                  <div key={i} className="index-chip">
                    {idx.name} <span className={pctClass(idx.change)}>{fmtPct(idx.change)}%</span>
                  </div>
                ))}
              </div>

              {/* Key views */}
              {data.views.keyViews && data.views.keyViews.map((v, i) => (
                <div key={i} className="view-card">
                  <div className="view-card-title">{v.title}</div>
                  <p>{v.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 1: Overseas & Sectors */}
          {tab === 1 && (
            <div>
              {/* Overseas */}
              {data.views && data.views.overseas && (
                <>
                  <div className="text-xs font-bold mb-2" style={{color: 'var(--text-secondary)'}}>外盘环境</div>
                  <div className="overseas-grid">
                    {data.views.overseas.map((ov, i) => (
                      <div key={i} className="ov-card">
                        <div className="ov-name">{ov.name}</div>
                        <div className="ov-value">{ov.value.toLocaleString()}</div>
                        <div className={`ov-change ${pctClass(ov.change)}`}>{fmtPct(ov.change)}%</div>
                        <div className="ov-5d">5日 {fmtPct(ov.change5d)}%</div>
                        <div className="ov-trend">{ov.trend}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Sector views */}
              {data.views && data.views.sectors && (
                <>
                  {data.views.sectors.bullish && data.views.sectors.bullish.length > 0 && (
                    <div className="sector-group">
                      <div className="sector-group-title" style={{color: 'var(--rise)'}}>
                        看好方向
                      </div>
                      <div style={{display: 'flex', flexWrap: 'wrap'}}>
                        {data.views.sectors.bullish.map((s, i) => (
                          <span key={i} className="sector-chip rise">
                            {s.sector} <span style={{fontWeight: 400, fontSize: 11}}>{s.reason}</span>
                          </span>
                        ))}
                      </div>
                      {data.views.sectors.bullishNote && (
                        <div className="sector-note">{data.views.sectors.bullishNote}</div>
                      )}
                    </div>
                  )}

                  {data.views.sectors.bearish && data.views.sectors.bearish.length > 0 && (
                    <div className="sector-group">
                      <div className="sector-group-title" style={{color: 'var(--fall)'}}>
                        谨慎方向
                      </div>
                      <div style={{display: 'flex', flexWrap: 'wrap'}}>
                        {data.views.sectors.bearish.map((s, i) => (
                          <span key={i} className="sector-chip fall">
                            {s.sector} <span style={{fontWeight: 400, fontSize: 11}}>{s.reason}</span>
                          </span>
                        ))}
                      </div>
                      {data.views.sectors.bearishNote && (
                        <div className="sector-note">{data.views.sectors.bearishNote}</div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Prediction vs Actual */}
              {data.views && data.views.predVsActual && (
                <>
                  <div className="text-xs font-bold mb-2 mt-4" style={{color: 'var(--text-secondary)'}}>外盘预测 vs 实际</div>
                  <table className="m-table">
                    <thead><tr><th>信号</th><th>预测</th><th>实际</th><th>偏差</th></tr></thead>
                    <tbody>
                      {data.views.predVsActual.map((p, i) => (
                        <tr key={i}>
                          <td>{p.signal}</td>
                          <td className={pctClass(p.predicted)}>{fmtPct(p.predicted)}%</td>
                          <td className={pctClass(p.actual)}>{fmtPct(p.actual)}%</td>
                          <td className={p.deviation > 0 ? 'm-rise' : 'm-fall'}>
                            {p.deviation > 0 ? '跑赢' : '超跌'}{Math.abs(p.deviation).toFixed(2)}pp
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          )}

          {/* Tab 2: Key Findings */}
          {tab === 2 && data.views && data.views.findings && (
            <div>
              {data.views.findings.map((f, i) => (
                <div key={i} className={`finding ${
                  f.type === 'risk' ? 'finding-risk' :
                  f.type === 'opportunity' ? 'finding-opp' : 'finding-watch'
                }`}>
                  <div className="finding-title">
                    <span className={`finding-tag ${f.type === 'risk' ? 'risk' : f.type === 'opportunity' ? 'opp' : 'watch'}`}>
                      {f.type === 'risk' ? '风险' : f.type === 'opportunity' ? '机会' : '关注'}
                    </span>
                    {f.title}
                  </div>
                  <div style={{color: 'var(--text-secondary)'}}>{f.content}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
