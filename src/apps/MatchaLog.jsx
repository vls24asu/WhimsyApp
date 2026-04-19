import { useState } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="text-2xl transition-transform hover:scale-110"
        >
          {star <= (hover || value) ? '⭐' : '☆'}
        </button>
      ))}
    </div>
  )
}

export default function MatchaLog() {
  const [matchas, setMatchas] = useStorage('matcha_list', [])
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [rating, setRating] = useState(3)
  const [notes, setNotes] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [editingId, setEditingId] = useState(null)

  const sorted = [...matchas].sort((a, b) => {
    let av, bv
    if (sortBy === 'rating') { av = a.rating; bv = b.rating }
    else if (sortBy === 'name') { av = a.name.toLowerCase(); bv = b.name.toLowerCase() }
    else { av = a.id; bv = b.id }
    if (av < bv) return sortDir === 'asc' ? -1 : 1
    if (av > bv) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    if (editingId) {
      setMatchas(matchas.map(m => m.id === editingId ? { ...m, name, brand, rating, notes } : m))
      setEditingId(null)
    } else {
      setMatchas([...matchas, { id: Date.now(), name, brand, rating, notes }])
    }
    setName(''); setBrand(''); setRating(3); setNotes('')
  }

  const startEdit = (m) => {
    setEditingId(m.id); setName(m.name); setBrand(m.brand || ''); setRating(m.rating); setNotes(m.notes || '')
  }
  const cancelEdit = () => {
    setEditingId(null); setName(''); setBrand(''); setRating(3); setNotes('')
  }

  const toggleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(field); setSortDir('desc') }
  }

  const avgRating = matchas.length ? (matchas.reduce((s, m) => s + m.rating, 0) / matchas.length).toFixed(1) : null

  return (
    <AppLayout title="Matcha Log" emoji="🍵" color="green">
      {/* Stats */}
      {matchas.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="app-card text-center py-4 bg-green-50 border-green-100">
            <div className="font-display text-4xl text-green-600">{matchas.length}</div>
            <div className="text-sm text-green-600 opacity-70">Tins Logged</div>
          </div>
          <div className="app-card text-center py-4 bg-green-50 border-green-100">
            <div className="font-display text-4xl text-green-600">{avgRating}</div>
            <div className="text-sm text-green-600 opacity-70">Avg Rating</div>
          </div>
        </div>
      )}

      {/* Add form */}
      <div className="app-card mb-6 border-green-100">
        <h2 className="font-display text-xl text-green-700 mb-4">
          {editingId ? 'Edit Matcha' : 'Add a Tin'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              className="input-field focus:ring-green-400"
              placeholder="Matcha name *"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <input
              className="input-field focus:ring-green-400"
              placeholder="Brand (optional)"
              value={brand}
              onChange={e => setBrand(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Rating</label>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <textarea
            className="input-field focus:ring-green-400 resize-none"
            placeholder="Tasting notes (optional)..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
          />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary bg-green-500">
              {editingId ? '✓ Save Changes' : '+ Add Matcha'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="btn-secondary border-gray-200">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Sort controls */}
      {matchas.length > 0 && (
        <div className="flex gap-2 mb-4 items-center">
          <span className="text-sm text-gray-500">Sort:</span>
          {[['date', 'Newest'], ['rating', 'Rating'], ['name', 'Name']].map(([field, label]) => (
            <button
              key={field}
              onClick={() => toggleSort(field)}
              className={`px-3 py-1 rounded-full text-sm border transition-all ${
                sortBy === field ? 'bg-green-500 text-white border-green-500' : 'bg-white border-gray-200 text-gray-600 hover:border-green-300'
              }`}
            >
              {label} {sortBy === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </button>
          ))}
        </div>
      )}

      {/* List */}
      {matchas.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🍵</div>
          <p>No matchas logged yet. Add your first tin!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(m => (
            <div key={m.id} className="app-card border-green-100 hover:border-green-200 transition-colors group">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-800">{m.name}</h3>
                    {m.brand && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{m.brand}</span>
                    )}
                  </div>
                  <div className="flex gap-0.5 mt-1">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className="text-lg">{s <= m.rating ? '⭐' : '☆'}</span>
                    ))}
                  </div>
                  {m.notes && <p className="text-sm text-gray-500 mt-1.5 italic">"{m.notes}"</p>}
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(m)} className="w-7 h-7 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center text-sm">✏️</button>
                  <button onClick={() => setMatchas(matchas.filter(x => x.id !== m.id))} className="w-7 h-7 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center text-sm">×</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  )
}
