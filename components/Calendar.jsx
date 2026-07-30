export default function Calendar({ year, month, scans, onDayClick }) {
  const firstDay = new Date(year, month, 1)
  const lastDate = new Date(year, month + 1, 0).getDate()
  let startDow = firstDay.getDay()
  startDow = startDow === 0 ? 6 : startDow - 1

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`

  const cells = []
  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= lastDate; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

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
        <div key={i} className={`cal-header-cell ${i >= 5 ? 'text-slate-400' : ''}`}>
          {name}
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

        let sentimentClass = ''
        if (scan) {
          sentimentClass = scan.sentiment === 'up' ? 'rise' : scan.sentiment === 'down' ? 'fall' : ''
        }

        const classes = ['cal-cell']
        if (isToday) classes.push('today')
        if (weekend && !scan) classes.push('weekend')
        if (sentimentClass) classes.push(sentimentClass)

        return (
          <div
            key={dateStr}
            className={classes.join(' ')}
            onClick={() => scan && onDayClick(dateStr)}
            style={{ cursor: scan ? 'pointer' : 'default' }}
          >
            <div className="cal-date">{day}</div>

            {scan && (
              <>
                <span className="cal-emoji">{scan.emoji || '📊'}</span>
                <div className={`cal-mood ${scan.sentiment === 'up' ? 'up' : scan.sentiment === 'down' ? 'down' : 'neutral'}`}>
                  {scan.mood}
                </div>
                <div className="cal-summary">{scan.judgment}</div>
              </>
            )}

            {!scan && !weekend && (
              <div className="text-slate-300 text-xs mt-3">—</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
