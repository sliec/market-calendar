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
    fetch('/data/index.json')
      .then(r => r.json())
      .then(data => { setScans(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const handleDayClick = async (dateStr) => {
    if (!scans[dateStr]) return
    setSelectedDate(dateStr)
    try {
      const r = await fetch(`/data/${dateStr}.json`)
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

      <div className="max-w-6xl mx-auto px-4 py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-100">A股每日扫描</h1>
            <p className="text-xs text-slate-500 mt-1">量价四象限 · 一日游验证 · 四维分析</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer text-sm">←</button>
            <span className="text-base font-semibold text-slate-200 min-w-[100px] text-center">
              {currentMonth.year}年{currentMonth.month + 1}月
            </span>
            <button onClick={nextMonth} className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer text-sm">→</button>
            <button onClick={todayMonth} className="px-3 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer">今天</button>
          </div>
        </div>

        {/* Calendar */}
        {loading ? (
          <div className="text-center py-20 text-slate-500">加载中...</div>
        ) : (
          <Calendar
            year={currentMonth.year}
            month={currentMonth.month}
            scans={scans}
            onDayClick={handleDayClick}
          />
        )}

        {/* Stats footer */}
        <div className="mt-4 flex gap-4 text-xs text-slate-500 justify-center">
          <span>共 {Object.keys(scans).length} 次扫描</span>
          <span>·</span>
          <span className="text-red-400">■ 涨</span>
          <span className="text-green-400">■ 跌</span>
          <span className="text-slate-600">■ 无数据</span>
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
