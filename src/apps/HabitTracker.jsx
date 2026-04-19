import { useState, useMemo } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

function toDateKey(date) {
  return date.toISOString().split('T')[0]
}

function getLast90Days() {
  const days = []
  for (let i = 89; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0)
    days.push(d)
  }
  return days
}

export default function HabitTracker() {
  const [habitName, setHabitName] = useStorage('habit_name', '')
  const [logs, setLogs] = useStorage('habit_logs', [])
  const [tempName, setTempName] = useState('')
  const [editing, setEditing] = useState(!habitName)

  const todayKey = toDateKey(new Date())
  const loggedToday = logs.includes(todayKey)

  const { streak, longestStreak } = useMemo(() => {
    if (!logs.length) return { streak: 0, longestStreak: 0 }
    const sorted = [...new Set(logs)].sort().reverse()
    let streak = 0
    const today = new Date(); today.setHours(0,0,0,0)
    for (let i = 0; i < sorted.length; i++) {
      const d = new Date(sorted[i]); d.setHours(0,0,0,0)
      const diff = Math.round((today - d) / 86400000)
      if (diff === i || (i === 0 && diff === 1)) streak++
      else break
    }
    // Longest streak
    let best = 0, cur = 1
    const allSorted = [...new Set(logs)].sort()
    for (let i = 1; i < allSorted.length; i++) {
      const prev = new Date(allSorted[i-1])
      const curr = new Date(allSorted[i])
      const diff = Math.round((curr - prev) / 86400000)
      if (diff === 1) { cur++; best = Math.max(best, cur) }
      else cur = 1
    }
    return { streak, longestStreak: Math.max(best, 1, streak) }
  }, [logs])

  const toggleToday = () => {
    if (loggedToday) setLogs(logs.filter(d => d !== todayKey))
    else setLogs([...logs, todayKey])
  }

  const saveHabit = (e) => {
    e.preventDefault()
    if (!tempName.trim()) return
    setHabitName(tempName.trim())
    setEditing(false)
  }

  const days90 = getLast90Days()

  return (
    <AppLayout title="Habit Streak" emoji="🔥" color="indigo">
      {/* Setup / edit habit */}
      {editing ? (
        <div className="app-card mb-6 border-indigo-100">
          <h2 className="font-display text-xl text-indigo-700 mb-4">What habit are you tracking?</h2>
          <form onSubmit={saveHabit} className="flex gap-2">
            <input
              className="input-field focus:ring-indigo-400"
              placeholder="e.g. Morning run, Read 30 mins, Meditate..."
              value={tempName}
              onChange={e => setTempName(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={!tempName.trim()} className="btn-primary bg-indigo-500 disabled:opacity-50 whitespace-nowrap">
              Set Habit
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Habit name + edit */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎯</span>
              <div>
                <p className="text-xs text-gray-400">Your habit</p>
                <h2 className="font-display text-2xl text-indigo-700">{habitName}</h2>
              </div>
            </div>
            <button onClick={() => { setTempName(habitName); setEditing(true) }} className="text-xs text-gray-400 hover:text-indigo-500 border border-gray-200 px-2 py-1 rounded-lg">
              Change
            </button>
          </div>

          {/* Streak stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="app-card text-center py-5 bg-indigo-50 border-indigo-100">
              <div className="text-3xl mb-1">🔥</div>
              <div className="font-display text-3xl text-indigo-600">{streak}</div>
              <div className="text-xs text-indigo-500 opacity-70">Current streak</div>
            </div>
            <div className="app-card text-center py-5 bg-indigo-50 border-indigo-100">
              <div className="text-3xl mb-1">🏆</div>
              <div className="font-display text-3xl text-indigo-600">{longestStreak}</div>
              <div className="text-xs text-indigo-500 opacity-70">Best streak</div>
            </div>
            <div className="app-card text-center py-5 bg-indigo-50 border-indigo-100">
              <div className="text-3xl mb-1">📅</div>
              <div className="font-display text-3xl text-indigo-600">{logs.length}</div>
              <div className="text-xs text-indigo-500 opacity-70">Total days</div>
            </div>
          </div>

          {/* Today's button */}
          <div className="app-card mb-6 text-center py-8 border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50">
            <p className="text-sm text-gray-400 mb-2">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <button
              onClick={toggleToday}
              className={`w-28 h-28 rounded-full text-4xl font-display transition-all duration-300 shadow-lg active:scale-95 mx-auto flex items-center justify-center ${
                loggedToday
                  ? 'bg-indigo-500 text-white shadow-indigo-200 hover:bg-indigo-600'
                  : 'bg-white border-4 border-indigo-200 text-indigo-300 hover:border-indigo-400 hover:text-indigo-500'
              }`}
            >
              {loggedToday ? '✓' : '○'}
            </button>
            <p className="mt-4 font-medium text-gray-700">
              {loggedToday ? '✨ Done for today!' : 'Tap to log today'}
            </p>
            {loggedToday && streak > 1 && (
              <p className="text-sm text-indigo-500 mt-1">🔥 {streak} day streak!</p>
            )}
          </div>

          {/* 90-day grid */}
          <div className="app-card border-indigo-100">
            <h2 className="font-display text-lg text-indigo-700 mb-3">Last 90 Days</h2>
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(13, 1fr)' }}>
              {days90.map(day => {
                const key = toDateKey(day)
                const done = logs.includes(key)
                const isToday = key === todayKey
                return (
                  <div
                    key={key}
                    title={`${day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${done ? ' ✓' : ''}`}
                    className={`aspect-square rounded-sm transition-all cursor-default ${
                      done ? 'bg-indigo-500' : isToday ? 'bg-indigo-100 border-2 border-indigo-300' : 'bg-gray-100'
                    }`}
                  />
                )
              })}
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
              <div className="w-3 h-3 bg-gray-100 rounded-sm" /> Miss
              <div className="w-3 h-3 bg-indigo-500 rounded-sm ml-2" /> Done
            </div>
          </div>

          {logs.length > 0 && (
            <button
              onClick={() => { if (confirm('Reset all logs?')) setLogs([]) }}
              className="mt-4 text-xs text-red-400 hover:text-red-600 block mx-auto"
            >
              Reset all logs
            </button>
          )}
        </>
      )}
    </AppLayout>
  )
}
