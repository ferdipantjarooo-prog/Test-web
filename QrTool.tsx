import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Download, QrCode } from 'lucide-react'
import { triggerDownload } from '../../lib/media'

export function QrTool() {
  const [text, setText] = useState('')
  const [size, setSize] = useState(512)
  const [dark, setDark] = useState('#0b0d10')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    const value = text.trim()
    if (!value) {
      setDataUrl('')
      setError('')
      return
    }
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark, light: '#ffffff' },
    })
      .then((url) => {
        if (alive) {
          setDataUrl(url)
          setError('')
        }
      })
      .catch(() => alive && setError('Teks terlalu panjang untuk QR code. Coba yang lebih pendek.'))
    return () => {
      alive = false
    }
  }, [text, size, dark])

  return (
    <div className="space-y-4">
      <div>
        <label className="fs-small block mb-2" style={{ color: '#8d979e' }}>
          Isi QR code (link, teks, nomor WA, dll)
        </label>
        <textarea
          className="input-base min-h-[92px] resize-y"
          placeholder="https://contoh.com"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label className="fs-small" style={{ color: '#8d979e' }}>
            Warna
          </label>
          <input
            type="color"
            value={dark}
            onChange={(e) => setDark(e.target.value)}
            className="w-9 h-9 rounded-lg bg-transparent"
            style={{ border: '1px solid var(--border-subtle)' }}
            aria-label="Warna QR"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="fs-small" style={{ color: '#8d979e' }}>
            Ukuran
          </label>
          <select
            className="input-base py-2 w-auto"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          >
            <option value={256}>256 px</option>
            <option value={512}>512 px</option>
            <option value={1024}>1024 px</option>
          </select>
        </div>
      </div>

      <div
        className="rounded-2xl grid place-items-center p-4 min-h-[200px]"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}
      >
        {dataUrl ? (
          <img src={dataUrl} alt="QR code" className="rounded-xl" style={{ width: '100%', maxWidth: 220 }} />
        ) : (
          <div className="text-center">
            <QrCode size={30} color="#5c666d" />
            <p className="fs-small mt-2" style={{ color: '#6f7a82' }}>
              QR code muncul otomatis di sini
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="fs-small" style={{ color: '#ffb4b4' }}>
          {error}
        </p>
      )}

      <button
        className="btn-primary w-full"
        disabled={!dataUrl}
        onClick={() => triggerDownload(dataUrl, 'yanz-qrcode.png')}
      >
        <Download size={16} /> Unduh QR (PNG)
      </button>
    </div>
  )
}
