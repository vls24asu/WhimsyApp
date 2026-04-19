import { useNavigate } from 'react-router-dom'

const apps = [
  {
    id: 1, path: '/closet', emoji: '👗', title: 'Digital Closet',
    desc: 'Upload clothes, tag by category & generate random outfits',
    bg: 'from-purple-100 to-pink-100', accent: 'bg-purple-500', text: 'text-purple-700',
    border: 'border-purple-200'
  },
  {
    id: 2, path: '/matcha', emoji: '🍵', title: 'Matcha Log',
    desc: 'Track your favourite matcha tins with ratings',
    bg: 'from-green-100 to-emerald-100', accent: 'bg-green-500', text: 'text-green-700',
    border: 'border-green-200'
  },
  {
    id: 3, path: '/expenses', emoji: '💸', title: 'Expense Splitter',
    desc: 'Add shared expenses and see who owes who',
    bg: 'from-blue-100 to-cyan-100', accent: 'bg-blue-500', text: 'text-blue-700',
    border: 'border-blue-200'
  },
  {
    id: 4, path: '/gratitude', emoji: '🌱', title: 'Gratitude Garden',
    desc: 'Write daily gratitude — each entry plants a seed',
    bg: 'from-yellow-100 to-lime-100', accent: 'bg-yellow-500', text: 'text-yellow-700',
    border: 'border-yellow-200'
  },
  {
    id: 5, path: '/packing', emoji: '🧳', title: 'Packing List',
    desc: 'Create a template & duplicate for every new trip',
    bg: 'from-teal-100 to-sky-100', accent: 'bg-teal-500', text: 'text-teal-700',
    border: 'border-teal-200'
  },
  {
    id: 6, path: '/food', emoji: '🍜', title: 'What Should We Eat?',
    desc: 'Enter restaurants and let fate decide dinner',
    bg: 'from-orange-100 to-red-100', accent: 'bg-orange-500', text: 'text-orange-700',
    border: 'border-orange-200'
  },
  {
    id: 7, path: '/habits', emoji: '🔥', title: 'Habit Streak',
    desc: 'Log one daily habit and watch your streak grow',
    bg: 'from-indigo-100 to-violet-100', accent: 'bg-indigo-500', text: 'text-indigo-700',
    border: 'border-indigo-200'
  },
  {
    id: 8, path: '/colors', emoji: '🎨', title: 'Colour Analysis',
    desc: 'Answer 3 questions and find your perfect palette',
    bg: 'from-rose-100 to-fuchsia-100', accent: 'bg-rose-500', text: 'text-rose-700',
    border: 'border-rose-200'
  },
  {
    id: 9, path: '/wishlist', emoji: '🎁', title: 'Birthday Wishlist',
    desc: 'Add gift links and share a public view-only page',
    bg: 'from-pink-100 to-purple-100', accent: 'bg-pink-500', text: 'text-pink-700',
    border: 'border-pink-200'
  },
  {
    id: 10, path: '/capybara', emoji: '🐾', title: 'Capybara To-Do',
    desc: 'Complete tasks to increase your capybara\'s happiness',
    bg: 'from-amber-100 to-orange-100', accent: 'bg-amber-500', text: 'text-amber-700',
    border: 'border-amber-200'
  },
  {
    id: 11, path: '/invoice', emoji: '📄', title: 'Invoice Generator',
    desc: 'Enter client info & line items, download a clean PDF',
    bg: 'from-slate-100 to-gray-100', accent: 'bg-slate-500', text: 'text-slate-700',
    border: 'border-slate-200'
  },
  {
    id: 12, path: '/birthdays', emoji: '🎂', title: 'Birthday Reminders',
    desc: 'Add names & dates, sorted by who\'s coming up next',
    bg: 'from-violet-100 to-purple-100', accent: 'bg-violet-500', text: 'text-violet-700',
    border: 'border-violet-200'
  },
  {
    id: 13, path: '/study', emoji: '✈️', title: 'Study Plane',
    desc: 'Set a flight duration. Travel time = study time',
    bg: 'from-sky-100 to-blue-100', accent: 'bg-sky-500', text: 'text-sky-700',
    border: 'border-sky-200'
  },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      {/* Header */}
      <header className="pt-16 pb-10 text-center px-4">
        <div className="inline-block animate-float">
          <span className="text-6xl">✨</span>
        </div>
        <h1 className="font-display text-6xl mt-4 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
          Whimsy
        </h1>
        <p className="text-gray-500 mt-3 text-lg font-light max-w-md mx-auto">
          13 tiny apps for the little moments in life
        </p>
      </header>

      {/* App Grid */}
      <main className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {apps.map((app, i) => (
            <button
              key={app.id}
              onClick={() => navigate(app.path)}
              className={`group text-left rounded-2xl border ${app.border} bg-gradient-to-br ${app.bg} p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98]`}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="flex items-start gap-4">
                <span className="text-4xl group-hover:scale-110 transition-transform duration-200 block">
                  {app.emoji}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-semibold ${app.text} opacity-60`}>
                      #{app.id}
                    </span>
                  </div>
                  <h2 className={`font-display text-xl ${app.text} leading-tight`}>
                    {app.title}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1.5 leading-snug">{app.desc}</p>
                </div>
              </div>
              <div className={`mt-4 flex items-center gap-1.5 ${app.text} text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
                <span>Open app</span>
                <span>→</span>
              </div>
            </button>
          ))}
        </div>
      </main>

      <footer className="text-center pb-10 text-gray-400 text-sm">
        Made with ✨ — Whimsy App
      </footer>
    </div>
  )
}
