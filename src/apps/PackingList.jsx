import { useState } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const DEFAULT_TEMPLATE = [
  'Passport / ID', 'Phone charger', 'Toothbrush', 'Toothpaste',
  'Shampoo', 'Medications', 'Socks (×5)', 'Underwear (×5)',
  'T-shirts', 'Pants/Jeans', 'Shoes', 'Jacket',
  'Headphones', 'Power bank', 'Snacks', 'Water bottle'
]

export default function PackingList() {
  const [template, setTemplate] = useStorage('packing_template', DEFAULT_TEMPLATE.map((t, i) => ({ id: i + 1, text: t })))
  const [trips, setTrips] = useStorage('packing_trips', [])
  const [newItem, setNewItem] = useState('')
  const [tripName, setTripName] = useState('')
  const [activeTrip, setActiveTrip] = useState(null)
  const [view, setView] = useState('template') // 'template' | 'trips'

  const addTemplateItem = (e) => {
    e.preventDefault()
    if (!newItem.trim()) return
    setTemplate([...template, { id: Date.now(), text: newItem.trim() }])
    setNewItem('')
  }

  const removeTemplateItem = (id) => setTemplate(template.filter(t => t.id !== id))

  const createTrip = (e) => {
    e.preventDefault()
    if (!tripName.trim()) return
    const trip = {
      id: Date.now(),
      name: tripName.trim(),
      date: new Date().toLocaleDateString(),
      items: template.map(t => ({ ...t, id: Date.now() + Math.random(), checked: false }))
    }
    setTrips([...trips, trip])
    setTripName('')
    setActiveTrip(trip.id)
    setView('trips')
  }

  const toggleItem = (tripId, itemId) => {
    setTrips(trips.map(trip => trip.id === tripId ? {
      ...trip,
      items: trip.items.map(item => item.id === itemId ? { ...item, checked: !item.checked } : item)
    } : trip))
  }

  const deleteTrip = (id) => {
    setTrips(trips.filter(t => t.id !== id))
    if (activeTrip === id) setActiveTrip(null)
  }

  const currentTrip = trips.find(t => t.id === activeTrip)
  const checkedCount = currentTrip?.items.filter(i => i.checked).length || 0
  const totalCount = currentTrip?.items.length || 0

  return (
    <AppLayout title="Packing List" emoji="🧳" color="teal">
      {/* Tab switcher */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        <button
          onClick={() => setView('template')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${view === 'template' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500 hover:text-gray-700'}`}
        >
          📋 Template
        </button>
        <button
          onClick={() => setView('trips')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${view === 'trips' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500 hover:text-gray-700'}`}
        >
          ✈️ Trips ({trips.length})
        </button>
      </div>

      {view === 'template' && (
        <>
          <div className="app-card mb-6 border-teal-100">
            <h2 className="font-display text-xl text-teal-700 mb-1">Master Template</h2>
            <p className="text-sm text-gray-400 mb-4">Add items you always pack. Duplicate this list for any new trip.</p>

            <form onSubmit={addTemplateItem} className="flex gap-2 mb-4">
              <input
                className="input-field focus:ring-teal-400"
                placeholder="Add an item..."
                value={newItem}
                onChange={e => setNewItem(e.target.value)}
              />
              <button type="submit" className="btn-primary bg-teal-500 whitespace-nowrap">+ Add</button>
            </form>

            <div className="space-y-2">
              {template.map(item => (
                <div key={item.id} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-teal-50/50 group">
                  <span className="text-teal-400">—</span>
                  <span className="flex-1 text-gray-700 text-sm">{item.text}</span>
                  <button
                    onClick={() => removeTemplateItem(item.id)}
                    className="text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {template.length === 0 && (
              <p className="text-center text-gray-400 py-4 text-sm">No items yet. Add your essentials!</p>
            )}
          </div>

          <div className="app-card border-teal-100 bg-teal-50">
            <h2 className="font-display text-xl text-teal-700 mb-3">Create a New Trip</h2>
            <form onSubmit={createTrip} className="flex gap-2">
              <input
                className="input-field focus:ring-teal-400 bg-white"
                placeholder="Trip name (e.g. Paris 2025)"
                value={tripName}
                onChange={e => setTripName(e.target.value)}
              />
              <button type="submit" disabled={!tripName.trim() || template.length === 0} className="btn-primary bg-teal-500 whitespace-nowrap disabled:opacity-50">
                Duplicate →
              </button>
            </form>
            {template.length === 0 && <p className="text-xs text-red-400 mt-2">Add template items first</p>}
          </div>
        </>
      )}

      {view === 'trips' && (
        <>
          {trips.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">🧳</div>
              <p>No trips yet. Create one from your template!</p>
              <button onClick={() => setView('template')} className="mt-3 text-teal-500 hover:text-teal-700 text-sm">← Go to Template</button>
            </div>
          ) : (
            <>
              {/* Trip selector */}
              <div className="flex gap-2 flex-wrap mb-4">
                {trips.map(trip => (
                  <button
                    key={trip.id}
                    onClick={() => setActiveTrip(trip.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all ${
                      activeTrip === trip.id ? 'bg-teal-500 text-white border-teal-500' : 'bg-white border-gray-200 text-gray-600 hover:border-teal-300'
                    }`}
                  >
                    {trip.name}
                    <span className="ml-1 opacity-60 text-xs">
                      {trip.items.filter(i => i.checked).length}/{trip.items.length}
                    </span>
                  </button>
                ))}
              </div>

              {currentTrip && (
                <div className="app-card border-teal-100">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-display text-xl text-teal-700">{currentTrip.name}</h2>
                    <button onClick={() => deleteTrip(currentTrip.id)} className="text-xs text-red-400 hover:text-red-600">Delete trip</button>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">Created {currentTrip.date}</p>

                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{checkedCount} of {totalCount} packed</span>
                      <span>{totalCount > 0 ? Math.round(checkedCount / totalCount * 100) : 0}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-400 rounded-full transition-all duration-500"
                        style={{ width: `${totalCount > 0 ? (checkedCount / totalCount * 100) : 0}%` }}
                      />
                    </div>
                  </div>

                  {checkedCount === totalCount && totalCount > 0 && (
                    <div className="bg-green-50 text-green-700 text-sm text-center py-2 rounded-lg mb-3 font-medium">
                      🎉 All packed! Have a great trip!
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {currentTrip.items.map(item => (
                      <label key={item.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors group ${item.checked ? 'bg-teal-50' : 'hover:bg-gray-50'}`}>
                        <div
                          onClick={() => toggleItem(currentTrip.id, item.id)}
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${
                            item.checked ? 'bg-teal-500 border-teal-500' : 'border-gray-300 group-hover:border-teal-400'
                          }`}
                        >
                          {item.checked && <span className="text-white text-xs">✓</span>}
                        </div>
                        <span className={`text-sm transition-all ${item.checked ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                          {item.text}
                        </span>
                      </label>
                    ))}
                  </div>

                  <button
                    onClick={() => setTrips(trips.map(t => t.id === currentTrip.id ? { ...t, items: t.items.map(i => ({ ...i, checked: false })) } : t))}
                    className="mt-4 text-xs text-gray-400 hover:text-gray-600"
                  >
                    Reset all checkboxes
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </AppLayout>
  )
}
