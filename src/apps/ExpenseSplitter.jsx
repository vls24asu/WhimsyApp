import { useState } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

export default function ExpenseSplitter() {
  const [expenses, setExpenses] = useStorage('expenses_list', [])
  const [names, setNames] = useStorage('expenses_names', { a: 'Person A', b: 'Person B' })
  const [desc, setDesc] = useState('')
  const [amount, setAmount] = useState('')
  const [payer, setPayer] = useState('a')
  const [editName, setEditName] = useState(false)
  const [nameA, setNameA] = useState(names.a)
  const [nameB, setNameB] = useState(names.b)

  const addExpense = (e) => {
    e.preventDefault()
    if (!desc.trim() || !amount || isNaN(amount) || Number(amount) <= 0) return
    setExpenses([...expenses, {
      id: Date.now(),
      desc: desc.trim(),
      amount: parseFloat(Number(amount).toFixed(2)),
      payer,
      date: new Date().toLocaleDateString()
    }])
    setDesc(''); setAmount('')
  }

  const saveNames = () => {
    setNames({ a: nameA || 'Person A', b: nameB || 'Person B' })
    setEditName(false)
  }

  // Calculate balance: positive = A owes B, negative = B owes A
  const balance = expenses.reduce((acc, exp) => {
    const half = exp.amount / 2
    return exp.payer === 'a' ? acc - half : acc + half
  }, 0)

  const totalA = expenses.filter(e => e.payer === 'a').reduce((s, e) => s + e.amount, 0)
  const totalB = expenses.filter(e => e.payer === 'b').reduce((s, e) => s + e.amount, 0)
  const totalAll = totalA + totalB

  return (
    <AppLayout title="Expense Splitter" emoji="💸" color="blue">
      {/* People setup */}
      <div className="app-card mb-6 border-blue-100">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-xl text-blue-700">Who's Splitting?</h2>
          <button onClick={() => setEditName(e => !e)} className="text-sm text-blue-500 hover:text-blue-700">
            {editName ? 'Cancel' : 'Edit Names'}
          </button>
        </div>
        {editName ? (
          <div className="flex gap-2">
            <input className="input-field focus:ring-blue-400" value={nameA} onChange={e => setNameA(e.target.value)} placeholder="Name A" />
            <input className="input-field focus:ring-blue-400" value={nameB} onChange={e => setNameB(e.target.value)} placeholder="Name B" />
            <button onClick={saveNames} className="btn-primary bg-blue-500 whitespace-nowrap">Save</button>
          </div>
        ) : (
          <div className="flex gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-xl border border-blue-100 flex-1">
              <div className="w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center font-display text-sm">{names.a[0]}</div>
              <span className="font-medium text-blue-800">{names.a}</span>
            </div>
            <div className="flex items-center justify-center text-gray-400 text-sm">vs</div>
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-xl border border-indigo-100 flex-1">
              <div className="w-7 h-7 bg-indigo-500 text-white rounded-full flex items-center justify-center font-display text-sm">{names.b[0]}</div>
              <span className="font-medium text-indigo-800">{names.b}</span>
            </div>
          </div>
        )}
      </div>

      {/* Balance display */}
      <div className={`app-card mb-6 text-center py-6 ${
        Math.abs(balance) < 0.01
          ? 'bg-green-50 border-green-200'
          : balance > 0
          ? 'bg-amber-50 border-amber-200'
          : 'bg-rose-50 border-rose-200'
      }`}>
        <div className="text-4xl mb-2">
          {Math.abs(balance) < 0.01 ? '🤝' : balance > 0 ? '💰' : '💰'}
        </div>
        {Math.abs(balance) < 0.01 ? (
          <p className="font-display text-2xl text-green-600">All settled up!</p>
        ) : (
          <>
            <p className="font-display text-3xl text-gray-800">
              ${Math.abs(balance).toFixed(2)}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <span className="font-semibold">{balance > 0 ? names.a : names.b}</span> owes{' '}
              <span className="font-semibold">{balance > 0 ? names.b : names.a}</span>
            </p>
          </>
        )}
      </div>

      {/* Stats */}
      {expenses.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="app-card text-center py-3 bg-blue-50 border-blue-100">
            <div className="font-display text-xl text-blue-600">${totalA.toFixed(2)}</div>
            <div className="text-xs text-gray-500">{names.a} paid</div>
          </div>
          <div className="app-card text-center py-3 bg-indigo-50 border-indigo-100">
            <div className="font-display text-xl text-indigo-600">${totalAll.toFixed(2)}</div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          <div className="app-card text-center py-3 bg-blue-50 border-blue-100">
            <div className="font-display text-xl text-blue-600">${totalB.toFixed(2)}</div>
            <div className="text-xs text-gray-500">{names.b} paid</div>
          </div>
        </div>
      )}

      {/* Add expense */}
      <div className="app-card mb-6 border-blue-100">
        <h2 className="font-display text-xl text-blue-700 mb-4">Add Expense</h2>
        <form onSubmit={addExpense} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              className="input-field focus:ring-blue-400"
              placeholder="What was it for? *"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                className="input-field pl-7 focus:ring-blue-400"
                placeholder="Amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Who paid?</label>
            <div className="flex gap-3">
              {[['a', names.a, 'bg-blue-500'], ['b', names.b, 'bg-indigo-500']].map(([key, label, color]) => (
                <label key={key} className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                  payer === key ? `${color} text-white border-transparent` : 'border-gray-200 text-gray-600 hover:border-blue-200'
                }`}>
                  <input type="radio" name="payer" value={key} checked={payer === key} onChange={() => setPayer(key)} className="hidden" />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${payer === key ? 'border-white' : 'border-current'}`}>
                    {payer === key && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                  </div>
                  {label}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary bg-blue-500 w-full">+ Add Expense</button>
        </form>
      </div>

      {/* Expense list */}
      {expenses.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">💸</div>
          <p>No expenses yet. Add your first one!</p>
        </div>
      ) : (
        <div className="space-y-2">
          <h2 className="font-display text-lg text-gray-700 mb-3">All Expenses</h2>
          {[...expenses].reverse().map(exp => (
            <div key={exp.id} className="app-card flex items-center gap-3 py-3 px-4 group">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-display ${exp.payer === 'a' ? 'bg-blue-500' : 'bg-indigo-500'}`}>
                {exp.payer === 'a' ? names.a[0] : names.b[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-700 truncate">{exp.desc}</p>
                <p className="text-xs text-gray-400">{exp.payer === 'a' ? names.a : names.b} paid • {exp.date}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">${exp.amount.toFixed(2)}</p>
                <p className="text-xs text-gray-400">each ${(exp.amount / 2).toFixed(2)}</p>
              </div>
              <button
                onClick={() => setExpenses(expenses.filter(e => e.id !== exp.id))}
                className="ml-1 w-6 h-6 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity text-lg leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {expenses.length > 0 && (
        <button
          onClick={() => { if (confirm('Clear all expenses?')) setExpenses([]) }}
          className="mt-6 text-sm text-red-400 hover:text-red-600 block mx-auto"
        >
          Clear all expenses
        </button>
      )}
    </AppLayout>
  )
}
