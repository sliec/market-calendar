import { useState } from 'react'

export default function DayModal({ date, data, onClose }) {
  const [tab, setTab] = useState(0)

  if (!data) return null

  const tabs = ['外盘信号', '板块全景', '持仓诊断', '核心发现']
  const fmtPct = (v) => (v >= 0 ? `+${v}` : `${v}`)
  const pctClass = (v) => v >= 0 ? 'm-rise' : 'm-fall'

  const formatDate = (d) => {
    const [y, m, day] = d.split('-')
    return `${y}年${parseInt(m)}月${parseInt(day)}日`
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="text-base font-bold text-slate-100">{formatDate(date)}</div>
            <div className="text-xs text-slate-500 mt-1">
              {data.timeLabel} · 上证 {fmtPct(data.indices.shanghai.change)}%
              · 深证 {fmtPct(data.indices.shenzhen.change)}%
              · 创业板 {fmtPct(data.indices.chinext.change)}%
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

          {/* Tab 0: Overseas */}
          {tab === 0 && data.overseas && (
            <div>
              <div className="overseas-grid">
                {data.overseas.map((ov, i) => (
                  <div key={i} className="ov-card">
                    <div className="ov-name">{ov.name}</div>
                    <div className="ov-value">{ov.value.toLocaleString()}</div>
                    <div className={`ov-change ${pctClass(ov.change)}`}>{fmtPct(ov.change)}%</div>
                    <div className="ov-5d">5日: {fmtPct(ov.change5d)}%</div>
                    <div className="text-xs text-slate-600 mt-1">{ov.trend}</div>
                  </div>
                ))}
              </div>
              {data.predictionVsActual && (
                <>
                  <div className="text-xs font-semibold text-slate-400 mb-2">β预测 vs 实际</div>
                  <table className="m-table">
                    <thead><tr><th>信号</th><th>预测</th><th>实际</th><th>偏差</th></tr></thead>
                    <tbody>
                      {data.predictionVsActual.map((p, i) => (
                        <tr key={i}>
                          <td>{p.signal}→{p.sector}</td>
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

          {/* Tab 1: Sectors */}
          {tab === 1 && (
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">涨幅TOP10</div>
              <table className="m-table">
                <thead><tr><th>#</th><th>板块</th><th>涨跌幅</th><th>成交额</th><th>涨/跌</th></tr></thead>
                <tbody>
                  {data.sectors.slice(0, 10).map((s, i) => (
                    <tr key={i}>
                      <td>{i+1}</td>
                      <td>{s.name}</td>
                      <td className={pctClass(s.change)}>{fmtPct(s.change)}%</td>
                      <td>{s.volume}</td>
                      <td>{s.upCount}/{s.downCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-xs font-semibold text-slate-400 mb-2 mt-4">跌幅板块</div>
              <table className="m-table">
                <thead><tr><th>#</th><th>板块</th><th>涨跌幅</th><th>成交额</th><th>涨/跌</th></tr></thead>
                <tbody>
                  {data.sectors.slice(-5).reverse().map((s, i) => (
                    <tr key={i}>
                      <td>{data.sectors.length - i}</td>
                      <td>{s.name}</td>
                      <td className={pctClass(s.change)}>{fmtPct(s.change)}%</td>
                      <td>{s.volume}</td>
                      <td>{s.upCount}/{s.downCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Holdings */}
          {tab === 2 && (
            <div>
              {data.holdings.map((h, i) => (
                <div key={i} className="hold-card">
                  <div className="hold-header">
                    <span className="font-semibold text-sm">{h.name} {h.code}</span>
                    <span className={`hold-tag ${
                      h.action === '持有' ? 'hold' :
                      h.action === '减仓' ? 'reduce' :
                      h.action === '观察' ? 'watch' : 'improve'
                    }`}>{h.action}</span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <div>买入~{h.buyDate} | 收益 <span className={pctClass(h.return)}>{fmtPct(h.return)}%</span></div>
                    <div>板块: <span className={pctClass(h.sectorChange)}>{h.sector} {fmtPct(h.sectorChange)}%</span> | {h.flowStatus}</div>
                    <div className="text-slate-500 mt-1">{h.note}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Findings */}
          {tab === 3 && (
            <div>
              {data.findings.map((f, i) => (
                <div key={i} className={`finding ${
                  f.type === 'risk' ? 'finding-risk' :
                  f.type === 'opportunity' ? 'finding-opp' : 'finding-watch'
                }`}>
                  <div className="finding-title">{f.title}</div>
                  <div>{f.content}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
