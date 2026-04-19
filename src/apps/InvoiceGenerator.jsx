import { useState, useRef } from 'react'
import AppLayout from '../components/AppLayout'

function useStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || init } catch { return init }
  })
  const set = v => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const EMPTY_LINE = () => ({ id: Date.now() + Math.random(), desc: '', qty: 1, rate: '' })

export default function InvoiceGenerator() {
  const [freelancer, setFreelancer] = useStorage('invoice_freelancer', { name: '', email: '', address: '' })
  const [client, setClient] = useState({ name: '', email: '', address: '' })
  const [lines, setLines] = useState([EMPTY_LINE()])
  const [invoiceNo, setInvoiceNo] = useState(`INV-${Date.now().toString().slice(-6)}`)
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0])
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30)
    return d.toISOString().split('T')[0]
  })
  const [taxRate, setTaxRate] = useState(0)
  const [notes, setNotes] = useState('')
  const [preview, setPreview] = useState(false)
  const printRef = useRef()

  const updateLine = (id, field, value) => {
    setLines(lines.map(l => l.id === id ? { ...l, [field]: value } : l))
  }
  const addLine = () => setLines([...lines, EMPTY_LINE()])
  const removeLine = (id) => { if (lines.length > 1) setLines(lines.filter(l => l.id !== id)) }

  const subtotal = lines.reduce((s, l) => s + (Number(l.qty) * Number(l.rate) || 0), 0)
  const tax = subtotal * (Number(taxRate) / 100)
  const total = subtotal + tax

  const fmt = (n) => `$${Number(n).toFixed(2)}`

  const downloadPDF = async () => {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    const lm = 20
    let y = 20

    // Header
    doc.setFillColor(99, 102, 241)
    doc.rect(0, 0, 210, 40, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(26)
    doc.setFont('helvetica', 'bold')
    doc.text('INVOICE', lm, 28)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`#${invoiceNo}`, 190, 28, { align: 'right' })
    y = 52

    // From / To
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text('FROM', lm, y)
    doc.text('TO', 110, y)
    y += 6

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const fromLines = [freelancer.name, freelancer.email, freelancer.address].filter(Boolean)
    const toLines = [client.name, client.email, client.address].filter(Boolean)
    const maxLines = Math.max(fromLines.length, toLines.length)
    for (let i = 0; i < maxLines; i++) {
      if (fromLines[i]) doc.text(fromLines[i], lm, y + i * 6)
      if (toLines[i]) doc.text(toLines[i], 110, y + i * 6)
    }
    y += maxLines * 6 + 8

    // Dates
    doc.setFontSize(9)
    doc.setTextColor(120, 120, 120)
    doc.text(`Issue Date: ${issueDate}`, lm, y)
    doc.text(`Due Date: ${dueDate}`, 110, y)
    y += 12

    // Line items header
    doc.setFillColor(240, 240, 250)
    doc.rect(lm, y - 4, 170, 8, 'F')
    doc.setTextColor(60, 60, 60)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text('Description', lm + 2, y + 1)
    doc.text('Qty', 130, y + 1)
    doc.text('Rate', 150, y + 1)
    doc.text('Amount', 183, y + 1, { align: 'right' })
    y += 10

    // Lines
    doc.setFont('helvetica', 'normal')
    lines.filter(l => l.desc).forEach(line => {
      const amount = Number(line.qty) * Number(line.rate) || 0
      doc.text(line.desc, lm + 2, y)
      doc.text(String(line.qty), 130, y)
      doc.text(fmt(line.rate), 150, y)
      doc.text(fmt(amount), 183, y, { align: 'right' })
      y += 7
      // separator
      doc.setDrawColor(230, 230, 230)
      doc.line(lm, y - 2, 190, y - 2)
    })
    y += 4

    // Totals
    const totalsX = 140
    doc.setFont('helvetica', 'normal')
    doc.text('Subtotal', totalsX, y)
    doc.text(fmt(subtotal), 183, y, { align: 'right' })
    y += 7
    if (taxRate > 0) {
      doc.text(`Tax (${taxRate}%)`, totalsX, y)
      doc.text(fmt(tax), 183, y, { align: 'right' })
      y += 7
    }
    doc.setFillColor(99, 102, 241)
    doc.rect(totalsX - 2, y - 4, 52, 9, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text('TOTAL', totalsX, y + 2)
    doc.text(fmt(total), 183, y + 2, { align: 'right' })
    y += 16

    // Notes
    if (notes) {
      doc.setTextColor(120, 120, 120)
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(9)
      doc.text('Notes:', lm, y)
      doc.text(notes, lm + 2, y + 6)
    }

    doc.save(`invoice-${invoiceNo}.pdf`)
  }

  return (
    <AppLayout title="Invoice Generator" emoji="📄" color="slate">
      <div className="flex gap-2 mb-6">
        <button onClick={() => setPreview(false)} className={`flex-1 py-2 text-sm rounded-xl border transition-all ${!preview ? 'bg-white shadow-sm text-slate-700 border-slate-200' : 'bg-gray-100 text-gray-500 border-transparent'}`}>
          Edit
        </button>
        <button onClick={() => setPreview(true)} className={`flex-1 py-2 text-sm rounded-xl border transition-all ${preview ? 'bg-white shadow-sm text-slate-700 border-slate-200' : 'bg-gray-100 text-gray-500 border-transparent'}`}>
          Preview
        </button>
      </div>

      {!preview ? (
        <div className="space-y-5">
          {/* Freelancer info */}
          <div className="app-card border-slate-100">
            <h2 className="font-display text-xl text-slate-700 mb-3">Your Details</h2>
            <div className="space-y-2">
              <input className="input-field focus:ring-slate-400" placeholder="Your name / business name" value={freelancer.name} onChange={e => setFreelancer({ ...freelancer, name: e.target.value })} />
              <input className="input-field focus:ring-slate-400" placeholder="Email" value={freelancer.email} onChange={e => setFreelancer({ ...freelancer, email: e.target.value })} />
              <input className="input-field focus:ring-slate-400" placeholder="Address / website" value={freelancer.address} onChange={e => setFreelancer({ ...freelancer, address: e.target.value })} />
            </div>
          </div>

          {/* Client info */}
          <div className="app-card border-slate-100">
            <h2 className="font-display text-xl text-slate-700 mb-3">Client Details</h2>
            <div className="space-y-2">
              <input className="input-field focus:ring-slate-400" placeholder="Client name" value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} />
              <input className="input-field focus:ring-slate-400" placeholder="Client email" value={client.email} onChange={e => setClient({ ...client, email: e.target.value })} />
              <input className="input-field focus:ring-slate-400" placeholder="Client address" value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} />
            </div>
          </div>

          {/* Invoice meta */}
          <div className="app-card border-slate-100">
            <h2 className="font-display text-xl text-slate-700 mb-3">Invoice Info</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Invoice #</label>
                <input className="input-field focus:ring-slate-400" value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Tax Rate (%)</label>
                <input className="input-field focus:ring-slate-400" type="number" min="0" max="100" value={taxRate} onChange={e => setTaxRate(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Issue Date</label>
                <input className="input-field focus:ring-slate-400" type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Due Date</label>
                <input className="input-field focus:ring-slate-400" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Line items */}
          <div className="app-card border-slate-100">
            <h2 className="font-display text-xl text-slate-700 mb-3">Line Items</h2>
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-2 text-xs text-gray-400 px-1">
                <span className="col-span-6">Description</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-2 text-center">Rate ($)</span>
                <span className="col-span-2 text-right">Amount</span>
              </div>
              {lines.map(line => {
                const amount = Number(line.qty) * Number(line.rate) || 0
                return (
                  <div key={line.id} className="grid grid-cols-12 gap-2 items-center group">
                    <input className="col-span-6 input-field focus:ring-slate-400 text-sm py-1.5" placeholder="Description" value={line.desc} onChange={e => updateLine(line.id, 'desc', e.target.value)} />
                    <input className="col-span-2 input-field focus:ring-slate-400 text-sm py-1.5 text-center" type="number" min="1" value={line.qty} onChange={e => updateLine(line.id, 'qty', e.target.value)} />
                    <input className="col-span-2 input-field focus:ring-slate-400 text-sm py-1.5 text-center" type="number" min="0" step="0.01" placeholder="0.00" value={line.rate} onChange={e => updateLine(line.id, 'rate', e.target.value)} />
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <span className="text-sm text-gray-600 font-medium">{fmt(amount)}</span>
                      <button onClick={() => removeLine(line.id)} className="text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity ml-1">×</button>
                    </div>
                  </div>
                )
              })}
            </div>
            <button onClick={addLine} className="mt-3 text-sm text-slate-500 hover:text-slate-700 border border-dashed border-slate-200 rounded-lg py-2 w-full hover:border-slate-400 transition-colors">
              + Add line item
            </button>

            <div className="mt-4 pt-4 border-t border-gray-100 space-y-1 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              {taxRate > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Tax ({taxRate}%)</span><span>{fmt(tax)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-lg text-slate-800 pt-1 border-t border-gray-200">
                <span>Total</span><span>{fmt(total)}</span>
              </div>
            </div>
          </div>

          <div className="app-card border-slate-100">
            <h2 className="font-display text-xl text-slate-700 mb-3">Notes</h2>
            <textarea className="input-field focus:ring-slate-400 resize-none" rows={3} placeholder="Payment terms, thank you message, etc." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>
      ) : (
        // Invoice Preview
        <div className="app-card border-slate-200 print:shadow-none" ref={printRef}>
          <div className="bg-indigo-600 -mx-6 -mt-6 px-6 py-5 rounded-t-2xl mb-6">
            <div className="flex justify-between items-start">
              <h1 className="font-display text-3xl text-white">INVOICE</h1>
              <div className="text-right text-white">
                <p className="font-mono text-sm opacity-80">#{invoiceNo}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">From</p>
              <p className="font-semibold text-gray-800">{freelancer.name || '—'}</p>
              <p className="text-sm text-gray-500">{freelancer.email}</p>
              <p className="text-sm text-gray-500">{freelancer.address}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">To</p>
              <p className="font-semibold text-gray-800">{client.name || '—'}</p>
              <p className="text-sm text-gray-500">{client.email}</p>
              <p className="text-sm text-gray-500">{client.address}</p>
            </div>
          </div>

          <div className="flex gap-6 mb-6 text-sm">
            <div><span className="text-gray-400">Issued: </span><span className="font-medium">{issueDate}</span></div>
            <div><span className="text-gray-400">Due: </span><span className="font-medium text-red-600">{dueDate}</span></div>
          </div>

          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="bg-gray-50 border-y border-gray-200">
                <th className="text-left py-2 px-2 text-gray-500 font-medium">Description</th>
                <th className="text-center py-2 px-2 text-gray-500 font-medium w-16">Qty</th>
                <th className="text-right py-2 px-2 text-gray-500 font-medium w-20">Rate</th>
                <th className="text-right py-2 px-2 text-gray-500 font-medium w-24">Amount</th>
              </tr>
            </thead>
            <tbody>
              {lines.filter(l => l.desc).map(line => (
                <tr key={line.id} className="border-b border-gray-100">
                  <td className="py-2 px-2 text-gray-700">{line.desc}</td>
                  <td className="py-2 px-2 text-center text-gray-600">{line.qty}</td>
                  <td className="py-2 px-2 text-right text-gray-600">{fmt(line.rate)}</td>
                  <td className="py-2 px-2 text-right font-medium">{fmt(Number(line.qty) * Number(line.rate))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col items-end gap-1 text-sm mb-6">
            <div className="flex gap-6"><span className="text-gray-500">Subtotal</span><span className="font-medium w-24 text-right">{fmt(subtotal)}</span></div>
            {taxRate > 0 && <div className="flex gap-6"><span className="text-gray-500">Tax ({taxRate}%)</span><span className="font-medium w-24 text-right">{fmt(tax)}</span></div>}
            <div className="flex gap-6 text-base font-semibold border-t border-gray-200 pt-1 mt-1">
              <span>Total</span><span className="w-24 text-right text-indigo-600">{fmt(total)}</span>
            </div>
          </div>

          {notes && (
            <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-500 italic">
              {notes}
            </div>
          )}
        </div>
      )}

      <button
        onClick={downloadPDF}
        className="btn-primary bg-slate-700 w-full mt-6 py-3 text-base"
      >
        ⬇ Download PDF
      </button>
    </AppLayout>
  )
}
