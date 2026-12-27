import { useMemo, useState } from 'react'

type Category = 'panjang' | 'berat' | 'suhu' | 'data'

const UNITS: Record<Category, { id: string; label: string; factor: number }[]> = {
  panjang: [
    { id: 'mm', label: 'Milimeter (mm)', factor: 0.001 },
    { id: 'cm', label: 'Sentimeter (cm)', factor: 0.01 },
    { id: 'm', label: 'Meter (m)', factor: 1 },
    { id: 'km', label: 'Kilometer (km)', factor: 1000 },
    { id: 'inci', label: 'Inci', factor: 0.0254 },
    { id: 'kaki', label: 'Kaki', factor: 0.3048 },
    { id: 'mil', label: 'Mil', factor: 1609.344 },
  ],
  berat: [
    { id: 'mg', label: 'Miligram (mg)', factor: 0.000001 },
    { id: 'g', label: 'Gram (g)', factor: 0.001 },
    { id: 'kg', label: 'Kilogram (kg)', factor: 1 },
    { id: 'ton', label: 'Ton', factor: 1000 },
    { id: 'ons', label: 'Ons', factor: 0.1 },
    { id: 'lb', label: 'Pound (lb)', factor: 0.45359237 },
  ],
  suhu: [
    { id: 'c', label: 'Celsius (°C)', factor: 1 },
    { id: 'f', label: 'Fahrenheit (°F)', factor: 1 },
    { id: 'k', label: 'Kelvin (K)', factor: 1 },
  ],
  data: [
    { id: 'b', label: 'Byte', factor: 1 },
    { id: 'kb', label: 'Kilobyte (KB)', factor: 1024 },
    { id: 'mb', label: 'Megabyte (MB)', factor: 1024 ** 2 },
    { id: 'gb', label: 'Gigabyte (GB)', factor: 1024 ** 3 },
    { id: 'tb', label: 'Terabyte (TB)', factor: 1024 ** 4 },
  ],
}

const CATEGORY_LABEL: Record<Category, string> = {
  panjang: 'Panjang',
  berat: 'Berat',
  suhu: 'Suhu',
  data: 'Data',
}

function toBase(cat: Category, unit: string, value: number) {
  if (cat === 'suhu') {
    if (unit === 'f') return (value - 32) / 1.8
    if (unit === 'k') return value - 273.15
    return value
  }
  const factor = UNITS[cat].find((u) => u.id === unit)?.factor ?? 1
  return value * factor
}

function fromBase(cat: Category, unit: string, base: number) {
  if (cat === 'suhu') {
    if (unit === 'f') return base * 1.8 + 32
    if (unit === 'k') return base + 273.15
    return base
  }
  const factor = UNITS[cat].find((u) => u.id === unit)?.factor ?? 1
  return base / factor
}

export function UnitTool() {
  const [cat, setCat] = useState<Category>('panjang')
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('cm')
  const [value, setValue] = useState('1')

  const units = UNITS[cat]
  const numeric = Number(value.replace(',', '.'))
  const result = useMemo(() => {
    if (!Number.isFinite(numeric)) return ''
    const base = toBase(cat, from, numeric)
    const out = fromBase(cat, to, base)
    return Number(out.toFixed(6)).toLocaleString('id-ID', { maximumFractionDigits: 6 })
  }, [cat, from, to, numeric])

  const switchCat = (next: Category) => {
    setCat(next)
    setFrom(UNITS[next][0].id)
    setTo(UNITS[next][Math.min(2, UNITS[next].length - 1)].id)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <button
            key={c}
            onClick={() => switchCat(c)}
            className="rounded-xl py-2 font-semibold"
            style={{
              fontSize: 'var(--fs-small)',
              background: cat === c ? 'rgba(201,242,77,0.14)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${cat === c ? 'var(--border-glow)' : 'var(--border-subtle)'}`,
              color: cat === c ? '#dcff7a' : '#e8ecef',
            }}
          >
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="fs-small block mb-1.5" style={{ color: '#8d979e' }}>
            Nilai
          </label>
          <input className="input-base" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
          <select className="input-base mt-2" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Dari satuan">
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="fs-small block mb-1.5" style={{ color: '#8d979e' }}>
            Hasil
          </label>
          <div
            className="rounded-xl px-4 py-3 font-title font-semibold break-all"
            style={{
              background: 'rgba(201,242,77,0.08)',
              border: '1px solid var(--border-glow)',
              fontSize: 'var(--fs-body)',
              minHeight: 46,
            }}
          >
            {result || '—'}
          </div>
          <select className="input-base mt-2" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Ke satuan">
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="fs-small" style={{ color: '#6f7a82' }}>
        {numeric.toLocaleString('id-ID')} {units.find((u) => u.id === from)?.label} = {result || '—'}{' '}
        {units.find((u) => u.id === to)?.label}
      </p>
    </div>
  )
}
