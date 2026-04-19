import { useState, useEffect, useRef, useCallback } from 'react'
import AppLayout from '../components/AppLayout'

const PRESETS = [
  { label: 'London → Paris', duration: 75, emoji: '🗼' },
  { label: 'NYC → LA', duration: 330, emoji: '🌴' },
  { label: 'London → NYC', duration: 435, emoji: '🗽' },
  { label: 'Sydney → Singapore', duration: 480, emoji: '🦁' },
  { label: 'Tokyo → London', duration: 720, emoji: '🎌' },
  { label: 'Custom', duration: 0, emoji: '✏️' },
]

function fmt(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function fmtMin(mins) {
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60); const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const MILESTONES = [
  { pct: 0, label: 'Boarding...', emoji: '🛫' },
  { pct: 5, label: 'Taking off!', emoji: '🚀' },
  { pct: 20, label: 'Over the coast', emoji: '🌊' },
  { pct: 35, label: 'Cruising altitude', emoji: '☁️' },
  { pct: 50, label: 'Halfway there!', emoji: '🌍' },
  { pct: 65, label: 'Descending...', emoji: '⛅' },
  { pct: 80, label: 'Almost there!', emoji: '🏙️' },
  { pct: 95, label: 'Landing soon', emoji: '🛬' },
  { pct: 100, label: 'Landed! Great work!', emoji: '🎉' },
]

function getMilestone(pct) {
  return [...MILESTONES].reverse().find(m => pct >= m.pct) || MILESTONES[0]
}

export default function StudyPlane() {
  const [preset, setPreset] = useState(null)
  const [customMins, setCustomMins] = useState(60)
  const [studyGoal, setStudyGoal] = useState('')
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [phase, setPhase] = useState('setup') // setup | flying | done
  const [notes, setNotes] = useState('')
  const intervalRef = useRef(null)
  const planeRef = useRef(null)

  const pct = totalSeconds > 0 ? Math.min((elapsed / totalSeconds) * 100, 100) : 0
  const milestone = getMilestone(Math.round(pct))
  const remaining = Math.max(totalSeconds - elapsed, 0)

  const startFlight = () => {
    const mins = preset?.duration || customMins
    if (!mins || mins <= 0) return
    const secs = mins * 60
    setTotalSeconds(secs)
    setElapsed(0)
    setPhase('flying')
    setRunning(true)
    setCompleted(false)
  }

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setElapsed(e => {
        const next = e + 1
        if (next >= totalSeconds) {
          clearInterval(intervalRef.current)
          setRunning(false)
          setCompleted(true)
          setPhase('done')
          return totalSeconds
        }
        return next
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, totalSeconds])

  const togglePause = () => setRunning(r => !r)
  const reset = () => {
    clearInterval(intervalRef.current)
    setRunning(false); setElapsed(0); setCompleted(false); setPhase('setup')
    setTotalSeconds(0)
  }

  const chosenMins = preset?.duration || customMins

  return (
    <AppLayout title="Study Plane" emoji="✈️" color="sky">
      {phase === 'setup' && (
        <div>
          <div className="text-center mb-8">
            <div className="text-7xl mb-3 animate-float inline-block">✈️</div>
            <h2 className="font-display text-3xl text-sky-700">Choose your flight</h2>
            <p className="text-gray-400 mt-1">Travel time = study time. No WiFi, just focus.</p>
          </div>

          {/* Preset flights */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => setPreset(p.duration === 0 ? null : p)}
                className={`p-4 rounded-2xl border-2 text-left transition-all hover:shadow-md active:scale-95 ${
                  preset?.label === p.label ? 'border-sky-400 bg-sky-50' : 'border-gray-100 bg-white hover:border-sky-200'
                }`}
              >
                <div className="text-3xl mb-1">{p.emoji}</div>
                <p className="font-medium text-gray-800 text-sm">{p.label}</p>
                {p.duration > 0 && <p className="text-xs text-gray-400">{fmtMin(p.duration)}</p>}
              </button>
            ))}
          </div>

          {/* Custom duration */}
          {(!preset || preset.duration === 0) && (
            <div className="app-card mb-4 border-sky-100">
              <label className="text-sm text-gray-600 mb-2 block">Custom flight duration (minutes)</label>
              <div className="flex gap-2 items-center">
                <input
                  type="range" min="5" max="720" step="5" value={customMins}
                  onChange={e => setCustomMins(Number(e.target.value))}
                  className="flex-1 accent-sky-500"
                />
                <span className="text-sky-700 font-display text-xl w-16 text-right">{fmtMin(customMins)}</span>
              </div>
            </div>
          )}

          {/* Study goal */}
          <div className="app-card mb-6 border-sky-100">
            <label className="text-sm text-gray-600 mb-2 block">What will you study? (optional)</label>
            <input
              className="input-field focus:ring-sky-400"
              placeholder="e.g. Chapter 5 of Biology, 50 flashcards..."
              value={studyGoal}
              onChange={e => setStudyGoal(e.target.value)}
            />
          </div>

          <button
            onClick={startFlight}
            disabled={!chosenMins}
            className="btn-primary bg-sky-500 w-full py-4 text-xl font-display disabled:opacity-50 shadow-lg shadow-sky-200"
          >
            🛫 Take Off! ({fmtMin(chosenMins)})
          </button>
        </div>
      )}

      {phase === 'flying' && (
        <div>
          {/* Flight path visualization */}
          <div className="app-card mb-6 bg-gradient-to-b from-sky-100 to-blue-50 border-sky-100 overflow-hidden py-6 relative">
            {/* Clouds */}
            <div className="absolute top-4 left-8 text-3xl opacity-40 animate-float" style={{ animationDelay: '0s' }}>☁️</div>
            <div className="absolute top-2 right-12 text-2xl opacity-30 animate-float" style={{ animationDelay: '1s' }}>☁️</div>
            <div className="absolute top-8 left-1/3 text-xl opacity-25 animate-float" style={{ animationDelay: '2s' }}>☁️</div>

            {/* Flight path */}
            <div className="relative mx-4 h-12 flex items-center">
              <div className="absolute w-full h-0.5 bg-white/60 rounded-full" />
              {/* Runway dots */}
              <div className="absolute left-0 w-3 h-3 bg-sky-300 rounded-full" />
              <div className="absolute right-0 w-3 h-3 bg-green-400 rounded-full" />
              {/* Plane */}
              <div
                className="absolute text-2xl transition-all duration-1000"
                style={{ left: `${Math.min(pct, 95)}%`, transform: 'translateX(-50%)' }}
              >
                ✈️
              </div>
            </div>

            <div className="flex justify-between text-xs text-sky-600 mt-3 mx-4">
              <span>🛫 Departed</span>
              <span>{Math.round(pct)}%</span>
              <span>🛬 Destination</span>
            </div>
          </div>

          {/* Milestone */}
          <div className="app-card mb-6 text-center bg-sky-50 border-sky-100 py-5">
            <div className="text-4xl mb-2">{milestone.emoji}</div>
            <p className="font-display text-2xl text-sky-700">{milestone.label}</p>
            {studyGoal && <p className="text-sm text-gray-400 mt-1 italic">"{studyGoal}"</p>}
          </div>

          {/* Timer */}
          <div className="app-card mb-6 border-sky-100">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="font-display text-5xl text-sky-600">{fmt(elapsed)}</div>
                <div className="text-xs text-gray-400 mt-1">Elapsed</div>
              </div>
              <div>
                <div className="font-display text-5xl text-gray-400">{fmt(remaining)}</div>
                <div className="text-xs text-gray-400 mt-1">Remaining</div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-3 bg-sky-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full transition-all duration-1000"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Study notes */}
          <div className="app-card mb-6 border-sky-100">
            <label className="text-sm text-gray-500 mb-2 block">✍️ In-flight notes</label>
            <textarea
              className="input-field focus:ring-sky-400 resize-none text-sm"
              rows={4}
              placeholder="Jot down what you're learning..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            <button
              onClick={togglePause}
              className={`flex-1 btn-primary py-3 text-lg font-display ${running ? 'bg-amber-500' : 'bg-sky-500'}`}
            >
              {running ? '⏸ Pause' : '▶ Resume'}
            </button>
            <button onClick={reset} className="btn-secondary border-gray-200 px-5 text-gray-500">
              ↺ Reset
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="text-center animate-fadeIn">
          <div className="text-8xl mb-4 animate-bounce">🎉</div>
          <h2 className="font-display text-4xl text-sky-700 mb-2">You've landed!</h2>
          <p className="text-gray-500 mb-2">You studied for</p>
          <p className="font-display text-5xl text-sky-600 mb-6">{fmtMin(Math.floor(elapsed / 60))}</p>

          {studyGoal && (
            <div className="app-card mb-6 bg-green-50 border-green-100">
              <p className="text-green-700 font-medium">Goal achieved: {studyGoal} ✓</p>
            </div>
          )}

          {notes && (
            <div className="app-card mb-6 border-sky-100 text-left">
              <h3 className="font-display text-lg text-sky-700 mb-2">Your notes</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{notes}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={reset} className="flex-1 btn-primary bg-sky-500 py-3 text-lg font-display">
              🛫 New Flight
            </button>
          </div>

          <p className="text-sm text-gray-400 mt-6">Come back tomorrow for another flight! ✈️</p>
        </div>
      )}
    </AppLayout>
  )
}
