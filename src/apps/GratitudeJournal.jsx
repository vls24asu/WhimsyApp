import { useState, useMemo } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const PLANTS = [
  { emoji: '🌱', label: 'Seed', min: 0 },
  { emoji: '🌿', label: 'Sprout', min: 3 },
  { emoji: '🌾', label: 'Stem', min: 7 },
  { emoji: '🌻', label: 'Sunflower', min: 14 },
  { emoji: '🌳', label: 'Tree', min: 30 },
  { emoji: '🌸', label: 'Blossom', min: 60 },
]

const GARDEN_PLANTS = ['🌱', '🌿', '🌾', '🌷', '🌻', '🌼', '🌸', '🍀', '🌺', '🎋', '🎍', '🌳']

function getPlantForEntry(index, total) {
  const tier = Math.min(Math.floor(index / 3), GARDEN_PLANTS.length - 1)
  return GARDEN_PLANTS[tier]
}

function PlantEmoji({ count }) {
  const plant = [...PLANTS].reverse().find(p => count >= p.min) || PLANTS[0]
  return <span title={plant.label} className="text-4xl animate-float inline-block">{plant.emoji}</span>
}

export default function GratitudeJournal() {
  const [entries, setEntries] = useStorage('gratitude_entries', [])
  const [text, setText] = useState('')
  const [showAll, setShowAll] = useState(false)

  const todayKey = new Date().toDateString()
  const todayEntry = entries.find(e => e.dateKey === todayKey)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    if (todayEntry) return
    setEntries([{ id: Date.now(), text: text.trim(), date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), dateKey: todayKey }, ...entries])
    setText('')
  }

  const streakCount = useMemo(() => {
    let streak = 0
    const sorted = [...entries].sort((a, b) => new Date(b.dateKey) - new Date(a.dateKey))
    const today = new Date(); today.setHours(0,0,0,0)
    for (let i = 0; i < sorted.length; i++) {
      const d = new Date(sorted[i].dateKey); d.setHours(0,0,0,0)
      const diff = (today - d) / 86400000
      if (diff === i || (i === 0 && diff === 1)) streak++
      else break
    }
    return streak
  }, [entries])

  const displayed = showAll ? entries : entries.slice(0, 5)

  return (
    <AppLayout title="Gratitude Garden" emoji="🌱" color="yellow">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="app-card text-center py-4 bg-yellow-50 border-yellow-100">
          <div className="font-display text-3xl text-yellow-600">{entries.length}</div>
          <div className="text-xs text-yellow-700 opacity-70">Total Entries</div>
        </div>
        <div className="app-card text-center py-4 bg-yellow-50 border-yellow-100">
          <div className="font-display text-3xl text-yellow-600">{streakCount}</div>
          <div className="text-xs text-yellow-700 opacity-70">Day Streak</div>
        </div>
        <div className="app-card text-center py-4 bg-yellow-50 border-yellow-100">
          <PlantEmoji count={entries.length} />
          <div className="text-xs text-yellow-700 opacity-70 mt-1">
            {[...PLANTS].reverse().find(p => entries.length >= p.min)?.label || 'Seed'}
          </div>
        </div>
      </div>

      {/* Visual Garden */}
      {entries.length > 0 && (
        <div className="app-card mb-6 border-yellow-100 bg-gradient-to-b from-sky-50 to-green-50">
          <h2 className="font-display text-xl text-green-700 mb-3">Your Garden</h2>
          <div className="min-h-[80px] flex flex-wrap gap-2 items-end p-2 bg-green-100/50 rounded-xl border border-green-200">
            {entries.map((entry, i) => (
              <span
                key={entry.id}
                title={entry.text.substring(0, 50)}
                className="text-xl sm:text-2xl cursor-default transition-transform hover:scale-125"
                style={{ animationDelay: `${(i % 5) * 200}ms` }}
              >
                {getPlantForEntry(i, entries.length)}
              </span>
            ))}
          </div>
          <p className="text-xs text-green-600 mt-2 text-center">Each entry plants a seed 🌱</p>
        </div>
      )}

      {/* Today's entry */}
      <div className="app-card mb-6 border-yellow-100">
        <h2 className="font-display text-xl text-yellow-700 mb-1">Today's Gratitude</h2>
        <p className="text-xs text-gray-400 mb-4">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>

        {todayEntry ? (
          <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
            <p className="text-2xl mb-2">🌟</p>
            <p className="text-gray-700 italic">"{todayEntry.text}"</p>
            <p className="text-xs text-yellow-600 mt-2">Today's gratitude planted! Come back tomorrow.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              className="input-field focus:ring-yellow-400 resize-none"
              placeholder="What are you grateful for today? ✨"
              value={text}
              onChange={e => setText(e.target.value)}
              rows={4}
              autoFocus
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="btn-primary bg-yellow-400 text-yellow-900 disabled:opacity-40 w-full"
            >
              🌱 Plant My Gratitude
            </button>
          </form>
        )}
      </div>

      {/* Past entries */}
      {entries.length > 0 && (
        <div>
          <h2 className="font-display text-lg text-gray-700 mb-3">Past Entries</h2>
          <div className="space-y-3">
            {displayed.map(entry => (
              <div key={entry.id} className="app-card border-yellow-50 hover:border-yellow-100 transition-colors group">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex gap-3">
                    <span className="text-lg mt-0.5">🌻</span>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">{entry.date}</p>
                      <p className="text-gray-700 italic">"{entry.text}"</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setEntries(entries.filter(e => e.id !== entry.id))}
                    className="text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-lg"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          {entries.length > 5 && (
            <button onClick={() => setShowAll(s => !s)} className="mt-4 text-sm text-yellow-600 hover:text-yellow-800 mx-auto block">
              {showAll ? 'Show less ↑' : `Show all ${entries.length} entries ↓`}
            </button>
          )}
        </div>
      )}

      {entries.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">🌱</div>
          <p>Write your first gratitude to plant a seed!</p>
        </div>
      )}
    </AppLayout>
  )
}
