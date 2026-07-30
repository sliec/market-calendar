import { useState, useEffect } from 'react'
import Head from 'next/head'
import Calendar from '../components/Calendar'
import DayModal from '../components/DayModal'

export default function Home() {
  const [scans, setScans] = useState({})
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedData, setSelectedData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/market-calendar/data/index.json')
      .then(r => r.json())
      .then(data => { setScans(data); setLoading(false) })
      .catch(() => {
        fetch('/data/index.json')
          .then(r => r.json())
          .then(data => { setScans(data); setLoading(false) })
          .catch(() => setLoading(false))
      })
  }, [])

  const handleDayClick = async (dateStr) => {
    if (!scans[dateStr]) return
    setSelectedDate(dateStr)
    try {
      const r = await fetch(`/market-calendar/data/${dateStr}.json`)
        .catch(() => fetch(`/data/${dateStr}.json`))
      setSelectedData(await r.json())
    } catch {
      setSelectedData(scans[dateStr])
    }
  }

  const prevMonth = () => {
    setCurrentMonth(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 }
      return { ...prev, month: prev.month - 1 }
    })
  }

  const nextMonth = () => {
    setCurrentMonth(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 }
      return { ...prev, month: prev.month + 1 }
    })
  }

  const todayMonth = () => {
    const now = new Date()
    setCurrentMonth({ year: now.getFullYear(), month: now.getMonth() })
  }

  return (
    <>
      <Head>
        <title>A股扫描日历</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold" style={{color: 'var(--text-primary)'}}>A股扫描日历</h1>
            <p className="text-xs mt-1" style={{color: 'var(--text-muted)'}}>每日市场观点记录</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevMonth} className="w-8 h-8 rounded-lg border text-sm flex items-center justify-center cursor-pointer" style={{borderColor: 'var(--border)', background: 'var(--card-bg)', color: 'var(--text-secondary)'}}>←</button>
            <span className="text-sm font-semibold min-w-[90px] text-center" style={{color: 'var(--text-primary)'}}>
              {currentMonth.year}年{currentMonth.month + 1}月
            </span>
            <button onClick={nextMonth} className="w-8 h-8 rounded-lg border text-sm flex items-center justify-center cursor-pointer" style={{borderColor: 'var(--border)', background: 'var(--card-bg)', color: 'var(--text-secondary)'}}>→</button>
            <button onClick={todayMonth} className="px-3 h-8 rounded-lg border text-xs cursor-pointer" style={{borderColor: 'var(--border)', background: 'var(--card-bg)', color: 'var(--text-secondary)'}}>今天</button>
          </div>
        </div>

        {/* Calendar */}
        {loading ? (
          <div className="text-center py-20" style={{color: 'var(--text-muted)'}}>加载中...</div>
        ) : (
          <Calendar
            year={currentMonth.year}
            month={currentMonth.month}
            scans={scans}
            onDayClick={handleDayClick}
          />
        )}

        {/* Footer */}
        <div className="mt-5 flex gap-4 text-xs justify-center" style={{color: 'var(--text-muted)'}}>
          <span>共 {Object.keys(scans).length} 篇看法</span>
          <span>·</span>
          <span style={{color: 'var(--rise)'}}>● 偏多</span>
          <span style={{color: 'var(--fall)'}}>● 偏空</span>
        </div>
      </div>

      {/* Modal */}
      {selectedDate && (
        <DayModal
          date={selectedDate}
          data={selectedData}
          onClose={() => { setSelectedDate(null); setSelectedData(null) }}
        />
      )}
    </>
  )
}
