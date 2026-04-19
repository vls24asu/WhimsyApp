import { useNavigate } from 'react-router-dom'

export default function AppLayout({ children, title, emoji, color = 'purple' }) {
  const navigate = useNavigate()

  const colorMap = {
    purple: 'text-purple-600 hover:bg-purple-50',
    green: 'text-green-600 hover:bg-green-50',
    blue: 'text-blue-600 hover:bg-blue-50',
    yellow: 'text-yellow-600 hover:bg-yellow-50',
    teal: 'text-teal-600 hover:bg-teal-50',
    orange: 'text-orange-600 hover:bg-orange-50',
    indigo: 'text-indigo-600 hover:bg-indigo-50',
    rose: 'text-rose-600 hover:bg-rose-50',
    pink: 'text-pink-600 hover:bg-pink-50',
    amber: 'text-amber-600 hover:bg-amber-50',
    slate: 'text-slate-600 hover:bg-slate-50',
    violet: 'text-violet-600 hover:bg-violet-50',
    sky: 'text-sky-600 hover:bg-sky-50',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${colorMap[color] || colorMap.purple}`}
          >
            <span>←</span>
            <span>Home</span>
          </button>
          <div className="flex items-center gap-2 ml-1">
            <span className="text-xl">{emoji}</span>
            <h1 className="font-display text-lg text-gray-800">{title}</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
