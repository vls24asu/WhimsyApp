import { useState } from 'react'
import AppLayout from '../components/AppLayout'

const QUESTIONS = [
  {
    id: 'undertone',
    label: 'What is your skin undertone?',
    hint: 'Look at the veins on your inner wrist — blue/purple = cool, green = warm, both = neutral',
    options: [
      { value: 'warm', label: 'Warm', emoji: '🌅', desc: 'Golden, peachy, or olive undertones' },
      { value: 'cool', label: 'Cool', emoji: '❄️', desc: 'Pink, rosy, or bluish undertones' },
      { value: 'neutral', label: 'Neutral', emoji: '🌿', desc: 'A mix of warm and cool' },
    ]
  },
  {
    id: 'contrast',
    label: 'How much contrast is there between your hair, eyes, and skin?',
    hint: 'Compare the darkness of your hair and eyes to your skin tone',
    options: [
      { value: 'low', label: 'Low', emoji: '🌫️', desc: 'Hair, eyes, and skin are all similar in depth' },
      { value: 'medium', label: 'Medium', emoji: '⛅', desc: 'Some contrast between features' },
      { value: 'high', label: 'High', emoji: '🌓', desc: 'Strong contrast — very dark hair/eyes with light skin (or vice versa)' },
    ]
  },
  {
    id: 'depth',
    label: 'What is the overall depth of your colouring?',
    hint: 'Think about the overall lightness or darkness of your look',
    options: [
      { value: 'light', label: 'Light', emoji: '🌸', desc: 'Fair skin, blonde/light hair, light eyes' },
      { value: 'medium', label: 'Medium', emoji: '🌻', desc: 'Medium skin, medium brown hair' },
      { value: 'deep', label: 'Deep', emoji: '🍂', desc: 'Deep/dark skin, dark hair, dark eyes' },
    ]
  }
]

const PALETTES = {
  'warm-low-light': {
    season: 'Light Spring', emoji: '🌷',
    desc: 'You suit soft, warm, and delicate colours — the palette of a warm spring morning.',
    colors: ['#FADADD', '#F7C59F', '#FFF0A0', '#C8E6C9', '#B3D9F2', '#F4C2C2'],
    labels: ['Blush Pink', 'Peach', 'Butter Yellow', 'Soft Mint', 'Powder Blue', 'Light Coral'],
    avoid: 'Black, stark white, cool jewel tones',
    wear: 'Camel, warm beige, coral, golden yellow, light turquoise'
  },
  'warm-medium-light': {
    season: 'True Spring', emoji: '🌼',
    desc: 'You glow in warm, bright, and clear colours — like a sun-drenched spring day.',
    colors: ['#F4A460', '#FFD700', '#FF7F50', '#90EE90', '#00CED1', '#FFB347'],
    labels: ['Sandy Brown', 'Gold', 'Coral', 'Light Green', 'Teal', 'Apricot'],
    avoid: 'Dark, muted, or cool shades',
    wear: 'Bright corals, warm yellows, clear teals, sunny oranges'
  },
  'warm-high-deep': {
    season: 'Dark Autumn', emoji: '🍁',
    desc: 'You shine in rich, earthy, and intense warm colours — the essence of autumn.',
    colors: ['#8B2500', '#D2691E', '#556B2F', '#8B6914', '#704214', '#800000'],
    labels: ['Brick Red', 'Chocolate', 'Olive', 'Dark Gold', 'Mahogany', 'Burgundy'],
    avoid: 'Pastel, cool, or bright neon shades',
    wear: 'Rust, dark olive, terracotta, chocolate brown, deep teal'
  },
  'warm-medium-medium': {
    season: 'True Autumn', emoji: '🍂',
    desc: 'You suit muted, earthy, and warm tones — the cozy palette of golden autumn.',
    colors: ['#C68642', '#8B7355', '#6B8E23', '#CC7722', '#A0522D', '#CD853F'],
    labels: ['Caramel', 'Warm Taupe', 'Moss Green', 'Ochre', 'Sienna', 'Peru'],
    avoid: 'Cool, bright, or icy shades',
    wear: 'Camel, burnt orange, mustard, earthy greens, warm browns'
  },
  'warm-high-medium': {
    season: 'Warm Autumn', emoji: '🌾',
    desc: 'You suit warm, rich colours with good depth and contrast.',
    colors: ['#B8860B', '#A0522D', '#6B8E23', '#CD853F', '#8B4513', '#DAA520'],
    labels: ['Dark Gold', 'Sienna', 'Olive', 'Peru', 'Saddle Brown', 'Goldenrod'],
    avoid: 'Icy pastels and cool blues',
    wear: 'Rust, olive, camel, warm brown, burnt gold'
  },
  'cool-low-light': {
    season: 'Light Summer', emoji: '🌸',
    desc: 'You suit soft, cool, and muted pastels — like a hazy summer sky.',
    colors: ['#DDA0DD', '#B0C4DE', '#E6E6FA', '#C0D0E0', '#FFB6C1', '#D8BFD8'],
    labels: ['Plum', 'Light Steel Blue', 'Lavender', 'Powder Blue', 'Light Pink', 'Thistle'],
    avoid: 'Warm, earthy, or overly bright shades',
    wear: 'Lavender, soft rose, powder blue, dusty pink, cool grey'
  },
  'cool-medium-medium': {
    season: 'True Summer', emoji: '☁️',
    desc: 'You suit cool, soft, and muted tones — the palette of a calm summer afternoon.',
    colors: ['#8A9EA4', '#B9BDD6', '#94A7B5', '#C8A2C8', '#9DB4C0', '#7B97B1'],
    labels: ['Cool Grey', 'Soft Periwinkle', 'Slate Blue', 'Lilac', 'Sky Blue', 'Denim'],
    avoid: 'Warm, high-saturation shades and black',
    wear: 'Dusty rose, soft mauve, slate blue, cool taupe, soft teal'
  },
  'cool-high-deep': {
    season: 'True Winter', emoji: '❄️',
    desc: 'You suit bold, cool, and high-contrast colours — striking and dramatic.',
    colors: ['#000080', '#DC143C', '#2E0854', '#006400', '#C0C0C0', '#000000'],
    labels: ['Navy', 'Crimson', 'Deep Purple', 'Forest Green', 'Silver', 'Black'],
    avoid: 'Warm, muted, or earthy tones — avoid orange and brown',
    wear: 'Black, white, navy, icy pink, jewel tones, royal blue'
  },
  'cool-high-light': {
    season: 'Bright Winter', emoji: '💎',
    desc: 'You suit bright, cool, and high-contrast colours — vivid and striking.',
    colors: ['#00BFFF', '#FF1493', '#7B68EE', '#00FA9A', '#FF4500', '#FFFFFF'],
    labels: ['Deep Sky Blue', 'Deep Pink', 'Medium Slate', 'Spring Green', 'Orange-Red', 'White'],
    avoid: 'Muted, dusty, or earthy tones',
    wear: 'Icy pastels, bright cool colours, true white, emerald, cobalt'
  },
  'cool-medium-deep': {
    season: 'Dark Winter', emoji: '🌑',
    desc: 'You suit deep, cool, and rich colours — mysterious and refined.',
    colors: ['#1C1C8C', '#8B0000', '#2F4F4F', '#4B0082', '#191970', '#355E3B'],
    labels: ['Deep Blue', 'Dark Red', 'Dark Teal', 'Indigo', 'Midnight Blue', 'Dark Forest'],
    avoid: 'Warm or muted tones, pale pastels',
    wear: 'Deep jewel tones, dark teal, aubergine, forest green, dark navy'
  },
  'neutral-low-light': {
    season: 'Soft Summer', emoji: '🌺',
    desc: 'You suit soft, muted, and blended colours — delicate and refined.',
    colors: ['#D4A0A0', '#C8C0D0', '#A8C0B0', '#C8B090', '#B8D0D8', '#D0C0B8'],
    labels: ['Dusty Rose', 'Soft Mauve', 'Sage', 'Warm Greige', 'Powder Blue', 'Blush Beige'],
    avoid: 'Very bright or very dark extremes',
    wear: 'Muted rose, soft sage, dusty lavender, warm nude, greige'
  },
  'neutral-medium-medium': {
    season: 'Soft Autumn', emoji: '🌿',
    desc: 'You suit soft, neutral-warm muted tones — gentle and harmonious.',
    colors: ['#C4A882', '#8FAF8F', '#B09878', '#A0B0A0', '#C8B090', '#90A890'],
    labels: ['Warm Sand', 'Soft Sage', 'Warm Taupe', 'Moss Grey', 'Biscuit', 'Dusty Sage'],
    avoid: 'Bright, icy, or intense colours',
    wear: 'Warm beige, dusty rose, muted olive, soft terracotta, warm grey'
  },
  'neutral-high-deep': {
    season: 'Deep Autumn/Winter', emoji: '🌘',
    desc: 'You suit rich, deep, and grounded colours with significant depth.',
    colors: ['#5C3A1E', '#3A5C3A', '#5C3A5C', '#2A3A5C', '#5C4A2A', '#3A2A1E'],
    labels: ['Dark Chocolate', 'Deep Teal', 'Deep Plum', 'Navy', 'Dark Camel', 'Espresso'],
    avoid: 'Pastels and light, washed-out colours',
    wear: 'Deep espresso, forest green, plum, navy, dark teal'
  },
}

function getKey(answers) {
  const { undertone, contrast, depth } = answers
  const key = `${undertone}-${contrast}-${depth}`
  if (PALETTES[key]) return key
  // Fallbacks for combinations not explicitly defined
  if (undertone === 'warm' && depth === 'deep') return 'warm-high-deep'
  if (undertone === 'warm' && depth === 'light') return 'warm-low-light'
  if (undertone === 'warm') return 'warm-medium-medium'
  if (undertone === 'cool' && depth === 'deep') return 'cool-high-deep'
  if (undertone === 'cool' && depth === 'light') return 'cool-low-light'
  if (undertone === 'cool') return 'cool-medium-medium'
  if (depth === 'light') return 'neutral-low-light'
  if (depth === 'deep') return 'neutral-high-deep'
  return 'neutral-medium-medium'
}

export default function ColorAnalysis() {
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [step, setStep] = useState(0)

  const currentQ = QUESTIONS[step]
  const totalSteps = QUESTIONS.length

  const answer = (qId, value) => {
    const newAnswers = { ...answers, [qId]: value }
    setAnswers(newAnswers)
    if (step < totalSteps - 1) {
      setStep(s => s + 1)
    } else {
      setResult(PALETTES[getKey(newAnswers)])
    }
  }

  const reset = () => { setAnswers({}); setResult(null); setStep(0) }

  return (
    <AppLayout title="Colour Analysis" emoji="🎨" color="rose">
      {!result ? (
        <div>
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>Question {step + 1} of {totalSteps}</span>
              <span>{Math.round(((step) / totalSteps) * 100)}% done</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          <div className="app-card border-rose-100 animate-fadeIn">
            <h2 className="font-display text-2xl text-rose-700 mb-1">{currentQ.label}</h2>
            <p className="text-sm text-gray-400 mb-6 italic">{currentQ.hint}</p>
            <div className="space-y-3">
              {currentQ.options.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => answer(currentQ.id, opt.value)}
                  className="w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 border-gray-100 hover:border-rose-300 hover:bg-rose-50 transition-all group active:scale-[0.98]"
                >
                  <span className="text-3xl">{opt.emoji}</span>
                  <div>
                    <p className="font-semibold text-gray-800">{opt.label}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="mt-4 text-sm text-gray-400 hover:text-gray-600">← Back</button>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-fadeIn">
          {/* Result header */}
          <div className="app-card mb-6 text-center py-8 bg-gradient-to-br from-pink-50 to-rose-50 border-rose-100">
            <div className="text-6xl mb-3">{result.emoji}</div>
            <h2 className="font-display text-4xl text-rose-700">{result.season}</h2>
            <p className="text-gray-600 mt-2 max-w-sm mx-auto">{result.desc}</p>
          </div>

          {/* Your palette */}
          <div className="app-card mb-6 border-rose-100">
            <h3 className="font-display text-xl text-rose-700 mb-4">Your Colour Palette</h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {result.colors.map((color, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className="w-full aspect-square rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: color }}
                    title={`Copy: ${color}`}
                    onClick={() => navigator.clipboard?.writeText(color)}
                  />
                  <p className="text-xs text-gray-500 text-center leading-tight">{result.labels[i]}</p>
                  <p className="text-xs text-gray-300 font-mono">{color}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">Tap a colour to copy its hex code</p>
          </div>

          {/* Wear / avoid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="app-card border-green-100 bg-green-50">
              <h3 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                <span>✓</span> Wear
              </h3>
              <p className="text-sm text-gray-600">{result.wear}</p>
            </div>
            <div className="app-card border-red-100 bg-red-50">
              <h3 className="font-semibold text-red-700 mb-2 flex items-center gap-2">
                <span>✗</span> Avoid
              </h3>
              <p className="text-sm text-gray-600">{result.avoid}</p>
            </div>
          </div>

          {/* Answers summary */}
          <div className="app-card mb-6 border-rose-100">
            <h3 className="font-display text-lg text-gray-700 mb-3">Your Profile</h3>
            <div className="flex flex-wrap gap-2">
              {QUESTIONS.map(q => (
                <div key={q.id} className="px-3 py-1.5 bg-rose-50 border border-rose-100 rounded-full text-sm">
                  <span className="text-gray-400">{q.label.split(' ')[0].toLowerCase()} </span>
                  <span className="font-medium text-rose-700">{answers[q.id]}</span>
                </div>
              ))}
            </div>
          </div>

          <button onClick={reset} className="btn-primary bg-rose-500 w-full">
            🔄 Retake Analysis
          </button>
        </div>
      )}
    </AppLayout>
  )
}
