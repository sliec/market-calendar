export default function Calendar({ year, month, scans, onDayClick }) {
  const firstDay = new Date(year, month, 1)
  const lastDate = new Date(year, month + 1, 0).getDate()
  let startDow = firstDay.getDay() // 0=Sun
  startDow = startDow === 0 ? 6 : startDow - 1 // Convert to Mon=0

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`

  const cells = []
  for (let i = 0; i < startDow; i++) {
    cells.push(null)
  }
  for (let d = 1; d <= lastDate; d++) {
    cells.push(d)
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }

  const dayNames = ['一', '二', '三', '四', '五', '六', '日']

  const getDateStr = (day) => {
    return `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
  }

  const isWeekend = (cellIndex) => {
    const dow = cellIndex % 7
    return dow === 5 || dow === 6
  }

  return (
    <div className="cal-grid">
      {dayNames.map((name, i) => (
        <div key={i} className={`cal-header-cell ${i >= 5 ? 'text-slate-600' : ''}`}>
          周{name}
        </div>
      ))}

      {cells.map((day, i) => {
        if (day === null) {
          return <div key={`e${i}`} className="cal-cell empty" />
        }

        const dateStr = getDateStr(day)
        const scan = scans[dateStr]
        const isToday = dateStr === todayStr
        const weekend = isWeekend(i)

        let sentiment = ''
        if (scan) {
          sentiment = scan.sentiment === 'up' ? 'rise' : scan.sentiment === 'down' ? 'fall' : ''
        }

        const classes = ['cal-cell']
        if (isToday) classes.push('today')
        if (weekend && !scan) classes.push('weekend')
        if (sentiment) classes.push(sentiment)

        return (
          <div
            key={dateStr}
            className={classes.join(' ')}
            onClick={() => scan && onDayClick(dateStr)}
            style={{ cursor: scan ? 'pointer' : weekend ? 'default' : 'default' }}
          >
            <div className="cal-date">{day}</div>

            {scan && (
              <>
                <div className={`cal-index ${scan.indices.shanghai.change >= 0 ? 'up' : 'down'}`}>
                  上证 {scan.indices.shanghai.change >= 0 ? '+' : ''}{scan.indices.shanghai.change}%
                </div>

                <div className="cal-sectors">
                  {scan.topSectors.slice(0, 2).map((s, j) => (
                    <span key={j} className={`cal-badge ${s.change >= 0 ? 'rise' : 'fall'}`}>
                      {s.name} {s.change >= 0 ? '+' : ''}{s.change}%
                    </span>
                  ))}
                </div>

                {scan.bottomSectors[0] && (
                  <div className="cal-sectors">
                    <span className={`cal-badge ${scan.bottomSectors[0].change >= 0 ? 'rise' : 'fall'}`}>
                      {scan.bottomSectors[0].name} {scan.bottomSectors[0].change}%
                    </span>
                  </div>
                )}
              </>
            )}

            {!scan && !weekend && (
              <div className="text-slate-600 text-xs mt-2">—</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
