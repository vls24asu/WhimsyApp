import { useState, useMemo } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

function getDaysUntil(month, day) {
  const today = new Date(); today.setHours(0,0,0,0)
  const thisYear = today.getFullYear()
  let next = new Date(thisYear, month - 1, day); next.setHours(0,0,0,0)
  if (next < today) next = new Date(thisYear + 1, month - 1, day)
  return Math.ceil((next - today) / 86400000)
}

function getAge(year, month, day) {
  if (!year) return null
  const today = new Date()
  const thisYear = today.getFullYear()
  let age = thisYear - year
  const hadBirthday = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)
  if (!hadBirthday) age--
  return age
}

function getNextAge(year, month, day) {
  if (!year) return null
  const age = getAge(year, month, day)
  return age + 1
}

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const ZODIAC = [
  { sign: 'Capricorn', emoji: '♑', start: [12,22], end: [1,19] },
  { sign: 'Aquarius', emoji: '♒', start: [1,20], end: [2,18] },
  { sign: 'Pisces', emoji: '♓', start: [2,19], end: [3,20] },
  { sign: 'Aries', emoji: '♈', start: [3,21], end: [4,19] },
  { sign: 'Taurus', emoji: '♉', start: [4,20], end: [5,20] },
  { sign: 'Gemini', emoji: '♊', start: [5,21], end: [6,20] },
  { sign: 'Cancer', emoji: '♋', start: [6,21], end: [7,22] },
  { sign: 'Leo', emoji: '♌', start: [7,23], end: [8,22] },
  { sign: 'Virgo', emoji: '♍', start: [8,23], end: [9,22] },
  { sign: 'Libra', emoji: '♎', start: [9,23], end: [10,22] },
  { sign: 'Scorpio', emoji: '♏', start: [10,23], end: [11,21] },
  { sign: 'Sagittarius', emoji: '♐', start: [11,22], end: [12,21] },
]

function getZodiac(month, day) {
  for (const z of ZODIAC) {
    const [sm, sd] = z.start; const [em, ed] = z.end
    if ((month === sm && day >= sd) || (month === em && day <= ed)) return z
    if (sm > em) { // wraps year (Capricorn)
      if (month === sm && day >= sd) return z
      if (month === em && day <= ed) return z
    }
  }
  return null
}

export default function BirthdayReminder() {
  const [birthdays, setBirthdays] = useStorage('birthday_list', [])
  const [name, setName] = useState('')
  const [month, setMonth] = useState('')
  const [day, setDay] = useState('')
  const [year, setYear] = useState('')
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState(null)

  const sorted = useMemo(() => {
    return [...birthdays]
      .map(b => ({ ...b, daysUntil: getDaysUntil(b.month, b.day) }))
      .sort((a, b) => a.daysUntil - b.daysUntil)
  }, [birthdays])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || !month || !day) return
    if (editingId) {
      setBirthdays(birthdays.map(b => b.id === editingId ? { ...b, name, month: Number(month), day: Number(day), year: year ? Number(year) : null, note } : b))
      setEditingId(null)
    } else {
      setBirthdays([...birthdays, { id: Date.now(), name, month: Number(month), day: Number(day), year: year ? Number(year) : null, note }])
    }
    setName(''); setMonth(''); setDay(''); setYear(''); setNote('')
  }

  const startEdit = (b) => {
    setEditingId(b.id); setName(b.name); setMonth(String(b.month)); setDay(String(b.day))
    setYear(b.year ? String(b.year) : ''); setNote(b.note || '')
  }

  const today = new Date()
  const upcomingSoon = sorted.filter(b => b.daysUntil <= 7)

  return (
    <AppLayout title="Birthday Reminders" emoji="🎂" color="violet">
      {/* Upcoming alerts */}
      {upcomingSoon.length > 0 && (
        <div className="app-card mb-6 bg-violet-50 border-violet-200 animate-fadeIn">
          <h3 className="font-display text-lg text-violet-700 mb-2">🎉 Coming Up Soon!</h3>
          {upcomingSoon.map(b => (
            <div key={b.id} className="flex items-center gap-3 py-2 border-b border-violet-100 last:border-0">
              <span className="text-2xl">{b.daysUntil === 0 ? '🎂' : '🎁'}</span>
              <div>
                <p className="font-semibold text-violet-800">{b.name}</p>
                <p className="text-sm text-violet-600">
                  {b.daysUntil === 0 ? 'Today! 🥳' : b.daysUntil === 1 ? 'Tomorrow!' : `In ${b.daysUntil} days`}
                  {b.year && ` · Turning ${getNextAge(b.year, b.month, b.day)}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add form */}
      <div className="app-card mb-6 border-violet-100">
        <h2 className="font-display text-xl text-violet-700 mb-4">
          {editingId ? 'Edit Birthday' : 'Add a Birthday'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            className="input-field focus:ring-violet-400"
            placeholder="Name *"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Month *</label>
              <select className="input-field focus:ring-violet-400" value={month} onChange={e => setMonth(e.target.value)} required>
                <option value="">Month</option>
                {MONTH_NAMES.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Day *</label>
              <select className="input-field focus:ring-violet-400" value={day} onChange={e => setDay(e.target.value)} required>
                <option value="">Day</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Year (opt.)</label>
              <input className="input-field focus:ring-violet-400" type="number" placeholder="1990" min="1900" max={today.getFullYear()} value={year} onChange={e => setYear(e.target.value)} />
            </div>
          </div>
          <input className="input-field focus:ring-violet-400" placeholder="Note (e.g. 'loves plants')" value={note} onChange={e => setNote(e.target.value)} />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary bg-violet-500">
              {editingId ? '✓ Save' : '+ Add Birthday'}
            </button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setName(''); setMonth(''); setDay(''); setYear(''); setNote('') }} className="btn-secondary border-gray-200">Cancel</button>}
          </div>
        </form>
      </div>

      {/* Birthday list */}
      {birthdays.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">🎂</div>
          <p>No birthdays added yet. Add your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-lg text-gray-700 mb-1">All Birthdays · Sorted by Soonest</h2>
          {sorted.map(b => {
            const zodiac = getZodiac(b.month, b.day)
            const isToday = b.daysUntil === 0
            const nextAge = b.year ? getNextAge(b.year, b.month, b.day) : null
            return (
              <div
                key={b.id}
                className={`app-card border transition-colors group ${isToday ? 'bg-yellow-50 border-yellow-200' : 'border-gray-100 hover:border-violet-100'}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-12 text-center shrink-0 rounded-xl py-1.5 ${isToday ? 'bg-yellow-100' : 'bg-violet-50'}`}>
                    <div className={`text-xs font-medium ${isToday ? 'text-yellow-700' : 'text-violet-600'}`}>
                      {MONTH_NAMES[b.month - 1]}
                    </div>
                    <div className={`font-display text-xl ${isToday ? 'text-yellow-700' : 'text-violet-700'}`}>
                      {b.day}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-800">{b.name}</h3>
                      {zodiac && <span title={zodiac.sign} className="text-base">{zodiac.emoji}</span>}
                      {isToday && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">🎂 Today!</span>}
                    </div>
                    <p className={`text-sm mt-0.5 ${isToday ? 'text-yellow-600 font-medium' : 'text-violet-500'}`}>
                      {isToday ? '🥳 Happy Birthday!' :
                       b.daysUntil === 1 ? 'Tomorrow!' :
                       b.daysUntil <= 7 ? `In ${b.daysUntil} days` :
                       b.daysUntil <= 30 ? `In ${b.daysUntil} days` :
                       `In ${b.daysUntil} days`}
                      {nextAge && ` · Turning ${nextAge}`}
                    </p>
                    {b.note && <p className="text-xs text-gray-400 mt-0.5 italic">{b.note}</p>}
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button onClick={() => startEdit(b)} className="w-7 h-7 rounded-lg bg-violet-50 text-violet-500 hover:bg-violet-100 flex items-center justify-center text-sm">✏️</button>
                    <button onClick={() => setBirthdays(birthdays.filter(x => x.id !== b.id))} className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center">×</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AppLayout>
  )
}
