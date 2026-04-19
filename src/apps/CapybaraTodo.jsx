import { useState } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

function CapybaraFace({ happiness }) {
  // happiness: 0-100
  const h = Math.round(happiness)
  const isEcstatic = h === 100
  const isHappy = h >= 75
  const isContent = h >= 50
  const isSad = h < 25

  const mouthPath = isSad
    ? 'M 38 58 Q 50 52 62 58'
    : isHappy || isEcstatic
    ? 'M 35 55 Q 50 68 65 55'
    : 'M 38 57 Q 50 60 62 57'

  const eyeShape = isEcstatic ? '😊' : null

  return (
    <div className="relative flex flex-col items-center">
      {isEcstatic && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-1 text-xl animate-bounce">
          <span>✨</span><span>🌟</span><span>✨</span>
        </div>
      )}
      <svg width="120" height="120" viewBox="0 0 100 100" className="transition-all duration-500">
        {/* Body */}
        <ellipse cx="50" cy="78" rx="30" ry="18" fill="#C8A46E" />
        {/* Head */}
        <circle cx="50" cy="48" r="28" fill="#D4B483" />
        {/* Ears */}
        <ellipse cx="26" cy="28" rx="10" ry="13" fill="#C8A46E" />
        <ellipse cx="74" cy="28" rx="10" ry="13" fill="#C8A46E" />
        <ellipse cx="26" cy="28" rx="6" ry="8" fill="#E8C9A0" />
        <ellipse cx="74" cy="28" rx="6" ry="8" fill="#E8C9A0" />
        {/* Face */}
        <ellipse cx="50" cy="52" rx="22" ry="18" fill="#E8C9A0" />
        {/* Eyes */}
        {isSad ? (
          <>
            <ellipse cx="40" cy="43" rx="5" ry="4" fill="#4A3728" />
            <ellipse cx="60" cy="43" rx="5" ry="4" fill="#4A3728" />
            {/* sad brows */}
            <path d="M 36 38 Q 40 36 44 38" stroke="#4A3728" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M 56 38 Q 60 36 64 38" stroke="#4A3728" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* tear */}
            <ellipse cx="38" cy="49" rx="2" ry="3" fill="#87CEEB" opacity="0.8" />
          </>
        ) : isEcstatic ? (
          <>
            {/* closed happy eyes */}
            <path d="M 35 43 Q 40 38 45 43" stroke="#4A3728" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 55 43 Q 60 38 65 43" stroke="#4A3728" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* blush */}
            <ellipse cx="34" cy="51" rx="7" ry="4" fill="#FF9999" opacity="0.5" />
            <ellipse cx="66" cy="51" rx="7" ry="4" fill="#FF9999" opacity="0.5" />
          </>
        ) : (
          <>
            <ellipse cx="40" cy="44" rx="5" ry="5" fill="#4A3728" />
            <ellipse cx="60" cy="44" rx="5" ry="5" fill="#4A3728" />
            <circle cx="41.5" cy="42.5" r="1.5" fill="white" />
            <circle cx="61.5" cy="42.5" r="1.5" fill="white" />
            {isContent && (
              <>
                <ellipse cx="34" cy="51" rx="7" ry="4" fill="#FF9999" opacity="0.4" />
                <ellipse cx="66" cy="51" rx="7" ry="4" fill="#FF9999" opacity="0.4" />
              </>
            )}
          </>
        )}
        {/* Nose */}
        <ellipse cx="50" cy="52" rx="5" ry="3.5" fill="#A0785A" />
        <ellipse cx="48" cy="51" rx="1.5" ry="1" fill="#C4956A" />
        {/* Mouth */}
        <path d={mouthPath} stroke="#7A5C3A" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Whiskers */}
        <line x1="20" y1="53" x2="42" y2="55" stroke="#8B6B4A" strokeWidth="1" opacity="0.6" />
        <line x1="20" y1="57" x2="42" y2="57" stroke="#8B6B4A" strokeWidth="1" opacity="0.6" />
        <line x1="58" y1="55" x2="80" y2="53" stroke="#8B6B4A" strokeWidth="1" opacity="0.6" />
        <line x1="58" y1="57" x2="80" y2="57" stroke="#8B6B4A" strokeWidth="1" opacity="0.6" />
        {/* Feet */}
        <ellipse cx="35" cy="92" rx="9" ry="5" fill="#C8A46E" />
        <ellipse cx="65" cy="92" rx="9" ry="5" fill="#C8A46E" />
      </svg>

      <div className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${
        isEcstatic ? 'bg-yellow-100 text-yellow-700' :
        isHappy ? 'bg-green-100 text-green-700' :
        isContent ? 'bg-blue-100 text-blue-700' :
        isSad ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
      }`}>
        {isEcstatic ? '🎉 Absolutely ecstatic!' :
         isHappy ? '😊 Very happy!' :
         isContent ? '🙂 Getting there...' :
         isSad ? '😢 Needs tasks done...' : '😐 Neutral'}
      </div>
    </div>
  )
}

export default function CapybaraTodo() {
  const [todos, setTodos] = useStorage('capybara_todos', [])
  const [input, setInput] = useState('')
  const [lastComplete, setLastComplete] = useState(null)

  const total = todos.length
  const done = todos.filter(t => t.done).length
  const happiness = total === 0 ? 0 : Math.round((done / total) * 100)

  const addTodo = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    setTodos([...todos, { id: Date.now(), text: input.trim(), done: false }])
    setInput('')
  }

  const toggleTodo = (id) => {
    const todo = todos.find(t => t.id === id)
    if (!todo.done) setLastComplete(id)
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))
    if (todo.done) setLastComplete(null)
  }

  const deleteTodo = (id) => setTodos(todos.filter(t => t.id !== id))
  const clearDone = () => setTodos(todos.filter(t => !t.done))

  return (
    <AppLayout title="Capybara To-Do" emoji="🐾" color="amber">
      {/* Capybara */}
      <div className="app-card mb-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100 flex flex-col items-center py-6">
        <h2 className="font-display text-xl text-amber-700 mb-4">Your Capybara's Happiness</h2>
        <CapybaraFace happiness={happiness} />

        {/* Meter */}
        <div className="w-full max-w-xs mt-5">
          <div className="flex justify-between text-xs text-amber-700 mb-1">
            <span>😢</span>
            <span className="font-display text-base">{happiness}%</span>
            <span>🎉</span>
          </div>
          <div className="h-4 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${happiness}%`,
                background: happiness < 25 ? '#ef4444' : happiness < 50 ? '#f97316' : happiness < 75 ? '#eab308' : '#22c55e'
              }}
            />
          </div>
          <div className="text-center text-xs text-amber-600 mt-1">
            {done}/{total} tasks complete
          </div>
        </div>
      </div>

      {/* Add todo */}
      <div className="app-card mb-6 border-amber-100">
        <h2 className="font-display text-xl text-amber-700 mb-4">Tasks</h2>
        <form onSubmit={addTodo} className="flex gap-2 mb-4">
          <input
            className="input-field focus:ring-amber-400"
            placeholder="Add a task..."
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          <button type="submit" className="btn-primary bg-amber-500 whitespace-nowrap">+ Add</button>
        </form>

        {todos.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">Add tasks to make your capybara happy! 🐾</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todos.map(todo => (
              <div
                key={todo.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
                  todo.id === lastComplete ? 'animate-popIn' : ''
                } ${todo.done ? 'bg-green-50 border border-green-100' : 'bg-gray-50 hover:bg-amber-50 border border-gray-100'}`}
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                    todo.done ? 'bg-green-500 border-green-500' : 'border-amber-300 hover:border-amber-500'
                  }`}
                >
                  {todo.done && <span className="text-white text-xs font-bold">✓</span>}
                </button>
                <span className={`flex-1 text-sm transition-all ${todo.done ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                  {todo.text}
                </span>
                {todo.done && <span className="text-sm animate-popIn">⭐</span>}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-lg"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {done > 0 && (
          <button onClick={clearDone} className="mt-3 text-xs text-gray-400 hover:text-gray-600">
            Clear {done} completed task{done !== 1 ? 's' : ''}
          </button>
        )}
      </div>

      {happiness === 100 && total > 0 && (
        <div className="app-card bg-gradient-to-r from-yellow-50 to-green-50 border-yellow-200 text-center py-4 animate-popIn">
          <p className="text-2xl mb-1">🎉🐾🎉</p>
          <p className="font-display text-xl text-yellow-700">All done! Your capybara is over the moon!</p>
        </div>
      )}
    </AppLayout>
  )
}
