import { useState, useRef } from 'react'
import AppLayout from '../components/AppLayout'

const CATEGORIES = ['Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories', 'Dresses']

const CAT_COLORS = {
  Tops: 'bg-purple-100 text-purple-700 border-purple-200',
  Bottoms: 'bg-blue-100 text-blue-700 border-blue-200',
  Shoes: 'bg-amber-100 text-amber-700 border-amber-200',
  Outerwear: 'bg-slate-100 text-slate-700 border-slate-200',
  Accessories: 'bg-pink-100 text-pink-700 border-pink-200',
  Dresses: 'bg-rose-100 text-rose-700 border-rose-200',
}

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

export default function DigitalCloset() {
  const [items, setItems] = useStorage('closet_items', [])
  const [savedOutfits, setSavedOutfits] = useStorage('closet_outfits', [])
  const [activeCategory, setActiveCategory] = useState('All')
  const [addCategory, setAddCategory] = useState('Tops')
  const [addName, setAddName] = useState('')
  const [generatedOutfit, setGeneratedOutfit] = useState(null)
  const [outfitSaved, setOutfitSaved] = useState(false)
  const fileRef = useRef()

  const handleUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      // Compress image via canvas
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX = 400
        const ratio = Math.min(MAX / img.width, MAX / img.height)
        canvas.width = img.width * ratio
        canvas.height = img.height * ratio
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        const compressed = canvas.toDataURL('image/jpeg', 0.7)
        const newItem = {
          id: Date.now(),
          name: addName || file.name.replace(/\.[^/.]+$/, ''),
          category: addCategory,
          img: compressed,
        }
        setItems([...items, newItem])
        setAddName('')
        e.target.value = ''
      }
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  }

  const deleteItem = (id) => setItems(items.filter(i => i.id !== id))

  const generateOutfit = () => {
    const outfit = {}
    const coreCategories = ['Tops', 'Bottoms', 'Shoes']
    let found = false
    coreCategories.forEach(cat => {
      const catItems = items.filter(i => i.category === cat)
      if (catItems.length > 0) {
        outfit[cat] = catItems[Math.floor(Math.random() * catItems.length)]
        found = true
      }
    })
    // Optionally add outerwear / accessories
    ;['Outerwear', 'Accessories', 'Dresses'].forEach(cat => {
      const catItems = items.filter(i => i.category === cat)
      if (catItems.length > 0 && Math.random() > 0.5) {
        outfit[cat] = catItems[Math.floor(Math.random() * catItems.length)]
      }
    })
    if (!found) return
    setGeneratedOutfit(outfit)
    setOutfitSaved(false)
  }

  const saveOutfit = () => {
    if (!generatedOutfit) return
    setSavedOutfits([...savedOutfits, { id: Date.now(), items: generatedOutfit, date: new Date().toLocaleDateString() }])
    setOutfitSaved(true)
  }

  const filtered = activeCategory === 'All' ? items : items.filter(i => i.category === activeCategory)

  return (
    <AppLayout title="Digital Closet" emoji="👗" color="purple">
      {/* Upload section */}
      <div className="app-card mb-6">
        <h2 className="font-display text-xl text-purple-700 mb-4">Add Clothing Item</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            className="input-field focus:ring-purple-400"
            placeholder="Item name (optional)"
            value={addName}
            onChange={e => setAddName(e.target.value)}
          />
          <select
            className="input-field focus:ring-purple-400 sm:w-44"
            value={addCategory}
            onChange={e => setAddCategory(e.target.value)}
          >
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-primary bg-purple-500 whitespace-nowrap"
          >
            Upload Photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </div>
        <p className="text-xs text-gray-400 mt-2">Images are stored locally in your browser</p>
      </div>

      {/* Outfit Generator */}
      <div className="app-card mb-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
        <h2 className="font-display text-xl text-purple-700 mb-3">Random Outfit Generator</h2>
        <div className="flex gap-3 flex-wrap">
          <button onClick={generateOutfit} className="btn-primary bg-purple-500">
            ✨ Generate Outfit
          </button>
          {generatedOutfit && !outfitSaved && (
            <button onClick={saveOutfit} className="btn-primary bg-pink-500">
              💾 Save Outfit
            </button>
          )}
          {outfitSaved && (
            <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
              ✓ Outfit saved!
            </span>
          )}
        </div>

        {generatedOutfit && (
          <div className="mt-4 flex flex-wrap gap-3 animate-fadeIn">
            {Object.entries(generatedOutfit).map(([cat, item]) => (
              <div key={cat} className="flex flex-col items-center gap-1">
                <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-purple-200 bg-gray-100">
                  {item.img ? (
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">👕</div>
                  )}
                </div>
                <span className={`tag-pill border text-xs ${CAT_COLORS[cat]}`}>{cat}</span>
                <span className="text-xs text-gray-600 text-center max-w-[80px] truncate">{item.name}</span>
              </div>
            ))}
          </div>
        )}

        {items.length === 0 && (
          <p className="text-gray-400 text-sm mt-3">Upload some clothes first to generate an outfit!</p>
        )}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap mb-4">
        {['All', ...CATEGORIES].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1 rounded-full text-sm font-medium border transition-all ${
              activeCategory === cat
                ? 'bg-purple-500 text-white border-purple-500'
                : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
            }`}
          >
            {cat} {cat !== 'All' && <span className="opacity-60">({items.filter(i => i.category === cat).length})</span>}
          </button>
        ))}
      </div>

      {/* Items grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">👗</div>
          <p>Your closet is empty. Upload your first item!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map(item => (
            <div key={item.id} className="group relative bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="aspect-square bg-gray-100">
                {item.img ? (
                  <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">👕</div>
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-medium text-gray-700 truncate">{item.name}</p>
                <span className={`tag-pill border text-xs mt-1 inline-block ${CAT_COLORS[item.category]}`}>
                  {item.category}
                </span>
              </div>
              <button
                onClick={() => deleteItem(item.id)}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Saved Outfits */}
      {savedOutfits.length > 0 && (
        <div className="app-card mt-8">
          <h2 className="font-display text-xl text-purple-700 mb-4">Saved Outfits ({savedOutfits.length})</h2>
          <div className="space-y-4">
            {savedOutfits.map(outfit => (
              <div key={outfit.id} className="border border-purple-100 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-2">{outfit.date}</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(outfit.items).map(([cat, item]) => (
                    <div key={cat} className="flex items-center gap-1.5">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border">
                        {item.img && <img src={item.img} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <span className="text-xs text-gray-600">{item.name}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSavedOutfits(savedOutfits.filter(o => o.id !== outfit.id))}
                  className="mt-2 text-xs text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  )
}
