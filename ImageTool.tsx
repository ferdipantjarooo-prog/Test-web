import { useRef, useState } from 'react'
import { Download, ImageDown, Loader2, Upload } from 'lucide-react'
import { triggerDownload } from '../../lib/media'

type Mode = 'compress' | 'convert'

export function ImageTool() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [mode, setMode] = useState<Mode>('compress')
  const [quality, setQuality] = useState(70)
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg')
  const [maxWidth, setMaxWidth] = useState(0)
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState('')

  const pick = (f: File | null) => {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setInfo('File harus berupa gambar (JPG, PNG, atau WEBP).')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setInfo('')
  }

  const process = async () => {
    if (!file) return
    setBusy(true)
    setInfo('')
    try {
      const bitmap = await createImageBitmap(file)
      const scale = maxWidth > 0 ? Math.min(1, maxWidth / bitmap.width) : 1
      const w = Math.round(bitmap.width * scale)
      const h = Math.round(bitmap.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas tidak tersedia')
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, w, h)
      }
      ctx.drawImage(bitmap, 0, 0, w, h)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, quality / 100)
      )
      if (!blob) throw new Error('Gagal memproses gambar')
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
      const name = `${file.name.replace(/\.[^.]+$/, '')}-yanz.${ext}`
      triggerDownload(blob, name)
      const saved = Math.max(0, 100 - Math.round((blob.size / file.size) * 100))
      setInfo(
        `Selesai — ${w}×${h}px, ${(blob.size / 1024).toFixed(0)} KB` +
          (mode === 'compress' ? ` (${saved > 0 ? `${saved}% lebih kecil` : 'ukuran mirip aslinya'})` : '')
      )
    } catch {
      setInfo('Gambar ini tidak bisa diproses. Coba file lain.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(['compress', 'convert'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="rounded-xl py-2.5 text-center font-semibold"
            style={{
              fontSize: 'var(--fs-small)',
              background: mode === m ? 'rgba(201,242,77,0.14)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${mode === m ? 'var(--border-glow)' : 'var(--border-subtle)'}`,
              color: mode === m ? '#dcff7a' : '#e8ecef',
            }}
          >
            {m === 'compress' ? 'Kompres Ukuran' : 'Konversi Format'}
          </button>
        ))}
      </div>

      <button
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-2xl p-4 flex items-center gap-3 text-left"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.16)' }}
      >
        <span className="grid place-items-center w-10 h-10 rounded-xl" style={{ background: 'rgba(201,242,77,0.12)' }}>
          <Upload size={17} color="#c9f24d" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold" style={{ fontSize: 'var(--fs-body)' }}>
            {file ? file.name : 'Pilih gambar dari perangkat'}
          </span>
          <span className="block fs-small" style={{ color: '#8d979e' }}>
            {file ? `${(file.size / 1024).toFixed(0)} KB · ketuk untuk ganti` : 'JPG, PNG, WEBP'}
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0] ?? null)}
      />

      {preview && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
          <img src={preview} alt="Pratinjau gambar" className="w-full max-h-48 object-contain" style={{ background: '#0a0c0e' }} />
        </div>
      )}

      {mode === 'convert' ? (
        <div>
          <label className="fs-small block mb-2" style={{ color: '#8d979e' }}>
            Format hasil
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['image/jpeg', 'JPG'],
              ['image/png', 'PNG'],
              ['image/webp', 'WEBP'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFormat(val)}
                className="rounded-xl py-2 font-semibold"
                style={{
                  fontSize: 'var(--fs-small)',
                  background: format === val ? 'rgba(53,225,240,0.14)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${format === val ? 'rgba(53,225,240,0.4)' : 'var(--border-subtle)'}`,
                  color: format === val ? '#7df0fb' : '#e8ecef',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <label className="fs-small flex items-center justify-between mb-2" style={{ color: '#8d979e' }}>
            <span>Kualitas</span>
            <span style={{ color: '#c9f24d' }}>{quality}%</span>
          </label>
          <input
            type="range"
            min={30}
            max={95}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-lime-300"
          />
        </div>
      )}

      <div>
        <label className="fs-small block mb-2" style={{ color: '#8d979e' }}>
          Lebar maksimal (opsional)
        </label>
        <input
          className="input-base"
          inputMode="numeric"
          placeholder="contoh: 1080 — kosongkan untuk ukuran asli"
          value={maxWidth || ''}
          onChange={(e) => setMaxWidth(Number(e.target.value.replace(/\D/g, '')) || 0)}
        />
      </div>

      <button className="btn-primary w-full" onClick={process} disabled={!file || busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageDown size={16} />}
        {busy ? 'Memproses…' : mode === 'compress' ? 'Kompres & Unduh' : 'Konversi & Unduh'}
      </button>

      {info && (
        <p className="fs-small flex items-center gap-1.5" style={{ color: '#9fe870' }}>
          <Download size={13} /> {info}
        </p>
      )}
    </div>
  )
}
