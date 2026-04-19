import { useState, useRef } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const FOOD_EMOJIS = ['🍜', '🍕', '🍣', '🌮', '🍔', '🍛', '🥗', '🍝', '🥘', '🍱']

export default function FoodChooser() {
  const [restaurants, setRestaurants] = useStorage('food_list', [])
  const [input, setInput] = useState('')
  const [chosen, setChosen] = useState(null)
  const [spinning, setSpinning] = useState(false)
  const [history, setHistory] = useStorage('food_history', [])
  const intervalRef = useRef(null)

  const addRestaurant = (e) => {
    e.preventDefault()
    if (!input.trim() || restaurants.length >= 20) return
    setRestaurants([...restaurants, { id: Date.now(), name: input.trim(), emoji: FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)] }])
    setInput('')
  }

  const spin = () => {
    if (restaurants.length < 2) return
    setSpinning(true)
    setChosen(null)
    let count = 0
    const totalSpins = 20 + Math.floor(Math.random() * 15)
    intervalRef.current = setInterval(() => {
      const r = restaurants[Math.floor(Math.random() * restaurants.length)]
      setChosen(r)
      count++
      if (count >= totalSpins) {
        clearInterval(intervalRef.current)
        setSpinning(false)
        const final = restaurants[Math.floor(Math.random() * restaurants.length)]
        setChosen(final)
        setHistory(h => [{ id: Date.now(), name: final.name, emoji: final.emoji, date: new Date().toLocaleDateString() }, ...h].slice(0, 10))
      }
    }, 80 + count * 3)
  }

  return (
    <AppLayout title="What Should We Eat?" emoji="🍜" color="orange">
      {/* Big spin result */}
      <div className={`app-card mb-6 text-center py-10 transition-all ${chosen && !spinning ? 'bg-orange-50 border-orange-200' : 'bg-white'}`}>
        {!chosen && !spinning && (
          <>
            <div className="text-6xl mb-4">🤷</div>
            <p className="text-gray-400 text-lg">Add restaurants and spin to decide!</p>
          </>
        )}
        {spinning && (
          <div className="animate-shake">
            <div className="text-7xl mb-3">{chosen?.emoji || '🎲'}</div>
            <p className="font-display text-2xl text-gray-500">{chosen?.name || '...'}</p>
          </div>
        )}
        {chosen && !spinning && (
          <div className="animate-popIn">
            <div className="text-7xl mb-3">{chosen.emoji}</div>
            <p className="font-display text-4xl text-orange-600">{chosen.name}</p>
            <p className="text-gray-400 mt-2">Tonight's dinner! 🎉</p>
          </div>
        )}

        <button
          onClick={spin}
          disabled={restaurants.length < 2 || spinning}
          className={`mt-6 btn-primary text-lg px-8 py-3 rounded-2xl font-display transition-all ${
            restaurants.length >= 2 && !spinning
              ? 'bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-200 hover:shadow-orange-300'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {spinning ? '🎲 Choosing...' : restaurants.length < 2 ? 'Add 2+ restaurants' : '🎲 Choose For Me!'}
        </button>
      </div>

      {/* Add restaurant */}
      <div className="app-card mb-6 border-orange-100">
        <h2 className="font-display text-xl text-orange-700 mb-4">Your Restaurants</h2>
        <form onSubmit={addRestaurant} className="flex gap-2 mb-4">
          <input
            className="input-field focus:ring-orange-400"
            placeholder="Restaurant name..."
            value={input}
            onChange={e => setInput(e.target.value)}
            maxLength={40}
          />
          <button type="submit" disabled={!input.trim() || restaurants.length >= 20} className="btn-primary bg-orange-500 disabled:opacity-50">
            + Add
          </button>
        </form>

        {restaurants.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">🍽️</div>
            <p className="text-sm">Add at least 2 restaurants to spin!</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {restaurants.map(r => (
              <div key={r.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full group">
                <span>{r.emoji}</span>
                <span className="text-sm text-orange-800 font-medium">{r.name}</span>
                <button
                  onClick={() => {
                    setRestaurants(restaurants.filter(x => x.id !== r.id))
                    if (chosen?.id === r.id) setChosen(null)
                  }}
                  className="text-orange-300 hover:text-red-500 ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="app-card border-orange-100">
          <h2 className="font-display text-lg text-gray-700 mb-3">Recent Picks</h2>
          <div className="space-y-2">
            {history.map(h => (
              <div key={h.id} className="flex items-center gap-3 text-sm">
                <span>{h.emoji}</span>
                <span className="font-medium text-gray-700">{h.name}</span>
                <span className="text-gray-400 ml-auto">{h.date}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setHistory([])} className="mt-3 text-xs text-gray-400 hover:text-gray-600">Clear history</button>
        </div>
      )}
    </AppLayout>
  )
}
