import { useState, useEffect } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

function encodeList(items, name) {
  try {
    const data = JSON.stringify({ name, items })
    return btoa(unescape(encodeURIComponent(data)))
  } catch { return '' }
}

function decodeList(str) {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(str))))
    return data
  } catch { return null }
}

function ReadOnlyView({ data }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex flex-col items-center px-4 py-12">
      <div className="text-5xl mb-4">🎁</div>
      <h1 className="font-display text-4xl text-pink-600 mb-1">{data.name}'s Wishlist</h1>
      <p className="text-gray-400 mb-8 text-sm">View-only · {data.items.length} items</p>
      <div className="w-full max-w-md space-y-3">
        {data.items.length === 0 && <p className="text-center text-gray-400">No items yet!</p>}
        {data.items.map((item, i) => (
          <div key={i} className="bg-white rounded-2xl border border-pink-100 p-4 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-display shrink-0">
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800">{item.name}</p>
              {item.notes && <p className="text-sm text-gray-400 mt-0.5">{item.notes}</p>}
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-pink-500 hover:text-pink-700 mt-1 inline-flex items-center gap-1"
                >
                  View item →
                </a>
              )}
              {item.price && (
                <span className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full ml-2">{item.price}</span>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-10 text-xs text-gray-300">Created with Whimsy ✨</p>
    </div>
  )
}

export default function BirthdayWishlist() {
  const [items, setItems] = useStorage('wishlist_items', [])
  const [yourName, setYourName] = useStorage('wishlist_name', '')
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [link, setLink] = useState('')
  const [price, setPrice] = useState('')
  const [copied, setCopied] = useState(false)
  const [editName, setEditName] = useState(!yourName)
  const [tempName, setTempName] = useState(yourName)

  // Check if we're in shared view mode
  const hash = window.location.hash
  const sharedParam = hash.includes('shared=') ? hash.split('shared=')[1] : null
  const sharedData = sharedParam ? decodeList(sharedParam) : null

  if (sharedData) return <ReadOnlyView data={sharedData} />

  const addItem = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setItems([...items, {
      id: Date.now(),
      name: name.trim(),
      notes: notes.trim(),
      link: link.trim(),
      price: price.trim(),
    }])
    setName(''); setNotes(''); setLink(''); setPrice('')
  }

  const removeItem = (id) => setItems(items.filter(i => i.id !== id))

  const moveItem = (id, dir) => {
    const idx = items.findIndex(i => i.id === id)
    if (idx < 0) return
    const newItems = [...items]
    const swap = idx + dir
    if (swap < 0 || swap >= newItems.length) return
    ;[newItems[idx], newItems[swap]] = [newItems[swap], newItems[idx]]
    setItems(newItems)
  }

  const shareLink = () => {
    const encoded = encodeList(items, yourName || 'My')
    const url = `${window.location.origin}${window.location.pathname}#/wishlist#shared=${encoded}`
    navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  const saveName = (e) => {
    e.preventDefault()
    setYourName(tempName.trim() || 'My')
    setEditName(false)
  }

  return (
    <AppLayout title="Birthday Wishlist" emoji="🎁" color="pink">
      {/* Name setup */}
      <div className="app-card mb-6 border-pink-100">
        {editName ? (
          <form onSubmit={saveName} className="flex gap-2">
            <input className="input-field focus:ring-pink-400" placeholder="Your name" value={tempName} onChange={e => setTempName(e.target.value)} autoFocus />
            <button type="submit" className="btn-primary bg-pink-500">Save</button>
          </form>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Wishlist for</p>
              <h2 className="font-display text-2xl text-pink-600">{yourName || 'My'} Birthday Wishlist 🎂</h2>
            </div>
            <button onClick={() => { setTempName(yourName); setEditName(true) }} className="text-xs text-gray-400 hover:text-pink-500 border border-gray-200 px-2 py-1 rounded-lg">Edit</button>
          </div>
        )}
      </div>

      {/* Share button */}
      {items.length > 0 && (
        <div className="app-card mb-6 bg-pink-50 border-pink-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-pink-700">Share your wishlist</h3>
              <p className="text-xs text-gray-400 mt-0.5">Copy a view-only link to share with friends & family</p>
            </div>
            <button onClick={shareLink} className={`btn-primary whitespace-nowrap transition-all ${copied ? 'bg-green-500' : 'bg-pink-500'}`}>
              {copied ? '✓ Copied!' : '🔗 Copy Link'}
            </button>
          </div>
        </div>
      )}

      {/* Add item form */}
      <div className="app-card mb-6 border-pink-100">
        <h2 className="font-display text-xl text-pink-700 mb-4">Add a Gift Idea</h2>
        <form onSubmit={addItem} className="space-y-3">
          <input className="input-field focus:ring-pink-400" placeholder="Item name *" value={name} onChange={e => setName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field focus:ring-pink-400" placeholder="Price (optional)" value={price} onChange={e => setPrice(e.target.value)} />
            <input className="input-field focus:ring-pink-400" placeholder="Link (optional)" value={link} onChange={e => setLink(e.target.value)} />
          </div>
          <input className="input-field focus:ring-pink-400" placeholder="Notes (size, colour, etc.)" value={notes} onChange={e => setNotes(e.target.value)} />
          <button type="submit" className="btn-primary bg-pink-500 w-full">+ Add to Wishlist</button>
        </form>
      </div>

      {/* Wishlist */}
      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">🎁</div>
          <p>Your wishlist is empty. Start adding gift ideas!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-lg text-gray-700">Your Wishlist ({items.length} items)</h2>
          {items.map((item, idx) => (
            <div key={item.id} className="app-card border-pink-100 group flex items-start gap-3">
              <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-display text-sm shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-gray-800">{item.name}</p>
                  {item.price && <span className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full">{item.price}</span>}
                </div>
                {item.notes && <p className="text-sm text-gray-400 mt-0.5">{item.notes}</p>}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm text-pink-500 hover:text-pink-700 mt-1 inline-flex items-center gap-1">
                    View item →
                  </a>
                )}
              </div>
              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => moveItem(item.id, -1)} disabled={idx === 0} className="text-gray-300 hover:text-gray-500 disabled:opacity-30 text-xs">↑</button>
                <button onClick={() => moveItem(item.id, 1)} disabled={idx === items.length - 1} className="text-gray-300 hover:text-gray-500 disabled:opacity-30 text-xs">↓</button>
                <button onClick={() => removeItem(item.id)} className="text-red-300 hover:text-red-500 text-sm">×</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  )
}
