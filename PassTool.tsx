import { useState } from 'react'
import { Copy, KeyRound, RefreshCw } from 'lucide-react'

const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '!@#$%&*?+-='

export function PassTool() {
  const [length, setLength] = useState(16)
  const [useUpper, setUseUpper] = useState(true)
  const [useDigits, setUseDigits] = useState(true)
  const [useSymbols, setUseSymbols] = useState(true)
  const [value, setValue] = useState('')
  const [copied, setCopied] = useState(false)

  const generate = () => {
    let pool = LOWER
    if (useUpper) pool += UPPER
    if (useDigits) pool += DIGITS
    if (useSymbols) pool += SYMBOLS
    const bytes = new Uint32Array(length)
    crypto.getRandomValues(bytes)
    let out = ''
    for (let i = 0; i < length; i++) out += pool[bytes[i] % pool.length]
    setValue(out)
    setCopied(false)
  }

  const strength = (() => {
    let score = 0
    if (length >= 12) score++
    if (length >= 16) score++
    if (useUpper) score++
    if (useDigits) score++
    if (useSymbols) score++
    return score
  })()
  const strengthLabel = ['Lemah', 'Lemah', 'Cukup', 'Bagus', 'Kuat', 'Sangat kuat'][Math.min(strength, 5)]
  const strengthColor = ['#ff8080', '#ff8080', '#ffce6b', '#c9f24d', '#c9f24d', '#7df0fb'][Math.min(strength, 5)]

  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl p-4 flex items-center justify-between gap-3"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)' }}
      >
        <p
          className="font-title font-semibold break-all min-w-0"
          style={{ fontSize: value ? 'var(--fs-body)' : 'var(--fs-small)', color: value ? '#e8ecef' : '#6f7a82' }}
        >
          {value || 'Tekan tombol di bawah untuk membuat sandi'}
        </p>
        <button
          aria-label="Salin sandi"
          disabled={!value}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value)
              setCopied(true)
            } catch {
              setCopied(false)
            }
          }}
          className="shrink-0"
        >
          <Copy size={16} color={value ? '#c9f24d' : '#4c555b'} />
        </button>
      </div>

      {value && (
        <div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div
              className="h-full transition-all"
              style={{ width: `${(strength / 5) * 100}%`, background: strengthColor }}
            />
          </div>
          <p className="fs-small mt-1.5" style={{ color: strengthColor }}>
            Kekuatan: {copied ? 'Tersalin ke clipboard' : strengthLabel}
          </p>
        </div>
      )}

      <div>
        <label className="fs-small flex items-center justify-between mb-2" style={{ color: '#8d979e' }}>
          <span>Panjang sandi</span>
          <span style={{ color: '#c9f24d' }}>{length} karakter</span>
        </label>
        <input
          type="range"
          min={8}
          max={40}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-lime-300"
        />
      </div>

      <div className="space-y-2">
        {[
          { label: 'Huruf besar (A-Z)', active: useUpper, toggle: () => setUseUpper((v) => !v) },
          { label: 'Angka (0-9)', active: useDigits, toggle: () => setUseDigits((v) => !v) },
          { label: 'Simbol (!@#$)', active: useSymbols, toggle: () => setUseSymbols((v) => !v) },
        ].map(({ label, active, toggle }) => (
          <button
            key={label}
            onClick={toggle}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2.5"
            style={{
              background: active ? 'rgba(201,242,77,0.1)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${active ? 'var(--border-glow)' : 'var(--border-subtle)'}`,
              fontSize: 'var(--fs-small)',
            }}
          >
            <span>{label}</span>
            <span
              className="w-9 h-5 rounded-full relative transition-all"
              style={{ background: active ? '#c9f24d' : 'rgba(255,255,255,0.16)' }}
            >
              <span
                className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                style={{ left: active ? 18 : 2, background: active ? '#0a0c0e' : '#8d979e' }}
              />
            </span>
          </button>
        ))}
      </div>

      <button className="btn-primary w-full" onClick={generate}>
        {value ? <RefreshCw size={16} /> : <KeyRound size={16} />}
        {value ? 'Buat Ulang' : 'Buat Sandi'}
      </button>
    </div>
  )
}
