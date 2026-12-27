import { useMemo, useState } from 'react'
import { Copy, Eraser, Wand2 } from 'lucide-react'

const actions = [
  { id: 'upper', label: 'HURUF BESAR' },
  { id: 'lower', label: 'huruf kecil' },
  { id: 'title', label: 'Huruf Kapital Tiap Kata' },
  { id: 'dedupe', label: 'Hapus Baris Duplikat' },
  { id: 'trim', label: 'Rapikan Spasi' },
  { id: 'reverse', label: 'Balik Teks' },
  { id: 'b64', label: 'Ke Base64' },
  { id: 'unb64', label: 'Dari Base64' },
] as const

type ActionId = (typeof actions)[number]['id']

export function TextTool() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)

  const stats = useMemo(() => {
    const chars = text.length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const lines = text ? text.split(/\n/).length : 0
    return { chars, words, lines, read: Math.max(1, Math.ceil(words / 200)) }
  }, [text])

  const apply = (id: ActionId) => {
    let out = text
    switch (id) {
      case 'upper':
        out = text.toUpperCase()
        break
      case 'lower':
        out = text.toLowerCase()
        break
      case 'title':
        out = text.toLowerCase().replace(/(^|\s)\S/g, (s) => s.toUpperCase())
        break
      case 'dedupe': {
        const seen = new Set<string>()
        out = text
          .split('\n')
          .filter((line) => {
            const key = line.trim()
            if (!key) return true
            if (seen.has(key)) return false
            seen.add(key)
            return true
          })
          .join('\n')
        break
      }
      case 'trim':
        out = text
          .split('\n')
          .map((l) => l.replace(/[ \t]+/g, ' ').trim())
          .join('\n')
          .replace(/\n{3,}/g, '\n\n')
        break
      case 'reverse':
        out = [...text].reverse().join('')
        break
      case 'b64':
        out = btoa(unescape(encodeURIComponent(text)))
        break
      case 'unb64':
        try {
          out = decodeURIComponent(escape(atob(text.trim())))
        } catch {
          out = text
        }
        break
    }
    setText(out)
  }

  return (
    <div className="space-y-4">
      <textarea
        className="input-base min-h-[150px] resize-y"
        placeholder="Tempel atau tulis teks di sini…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Karakter', stats.chars],
          ['Kata', stats.words],
          ['Baris', stats.lines],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl py-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <p className="tag-mono">{label}</p>
            <p className="font-title font-semibold" style={{ fontSize: 'var(--fs-body)' }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button key={a.id} className="btn-ghost" onClick={() => apply(a.id)} disabled={!text}>
            <Wand2 size={12} /> {a.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          className="btn-primary flex-1"
          disabled={!text}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text)
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            } catch {
              setCopied(false)
            }
          }}
        >
          <Copy size={15} /> {copied ? 'Tersalin!' : 'Salin Teks'}
        </button>
        <button className="btn-ghost" onClick={() => setText('')} disabled={!text}>
          <Eraser size={14} /> Hapus
        </button>
      </div>

      <p className="fs-small" style={{ color: '#6f7a82' }}>
        Perkiraan waktu baca: {stats.read} menit
      </p>
    </div>
  )
}
