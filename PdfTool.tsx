import { useRef, useState } from 'react'
import { FilePlus2, Files, Loader2, Scissors, Trash2 } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { triggerDownload } from '../../lib/media'

type Mode = 'merge' | 'split'

export function PdfTool() {
  const [mode, setMode] = useState<Mode>('merge')
  const [files, setFiles] = useState<File[]>([])
  const [range, setRange] = useState('1-2')
  const [busy, setBusy] = useState(false)
  const [info, setInfo] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = (list: FileList | null) => {
    if (!list) return
    const pdfs = Array.from(list).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
    if (!pdfs.length) {
      setInfo('Hanya file PDF yang bisa dipakai.')
      return
    }
    setInfo('')
    setFiles((prev) => (mode === 'merge' ? [...prev, ...pdfs] : pdfs.slice(0, 1)))
  }

  const merge = async () => {
    if (files.length < 2) {
      setInfo('Pilih minimal 2 file PDF untuk digabung.')
      return
    }
    setBusy(true)
    setInfo('')
    try {
      const out = await PDFDocument.create()
      for (const file of files) {
        const doc = await PDFDocument.load(await file.arrayBuffer())
        const pages = await out.copyPages(doc, doc.getPageIndices())
        pages.forEach((p) => out.addPage(p))
      }
      const bytes = await out.save()
      triggerDownload(new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }), 'yanz-gabungan.pdf')
      setInfo(`Berhasil menggabungkan ${files.length} file PDF.`)
    } catch {
      setInfo('Salah satu PDF terkunci atau rusak, coba file lain.')
    } finally {
      setBusy(false)
    }
  }

  const split = async () => {
    if (!files.length) {
      setInfo('Pilih satu file PDF dulu.')
      return
    }
    const match = range.match(/^(\d+)\s*-\s*(\d+)$/)
    const single = range.match(/^(\d+)$/)
    if (!match && !single) {
      setInfo('Format halaman: 1-3 atau satu angka seperti 2.')
      return
    }
    setBusy(true)
    setInfo('')
    try {
      const src = await PDFDocument.load(await files[0].arrayBuffer())
      const total = src.getPageCount()
      const from = Math.max(1, Number((match ? match[1] : single![1]) as unknown as number))
      const to = Math.min(total, Number((match ? match[2] : single![1]) as unknown as number))
      if (from > to) throw new Error('urutan')
      const out = await PDFDocument.create()
      const indices = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i)
      const pages = await out.copyPages(src, indices)
      pages.forEach((p) => out.addPage(p))
      const bytes = await out.save()
      triggerDownload(
        new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }),
        `yanz-halaman-${from}-${to}.pdf`
      )
      setInfo(`Selesai — halaman ${from}–${to} dari ${total} halaman.`)
    } catch {
      setInfo('Gagal memisah PDF. Cek nomor halaman lalu coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(['merge', 'split'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m)
              setFiles([])
              setInfo('')
            }}
            className="rounded-xl py-2.5 font-semibold"
            style={{
              fontSize: 'var(--fs-small)',
              background: mode === m ? 'rgba(201,242,77,0.14)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${mode === m ? 'var(--border-glow)' : 'var(--border-subtle)'}`,
              color: mode === m ? '#dcff7a' : '#e8ecef',
            }}
          >
            {m === 'merge' ? 'Gabung PDF' : 'Pisah Halaman'}
          </button>
        ))}
      </div>

      <button
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-2xl p-4 flex items-center gap-3 text-left"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.16)' }}
      >
        <span className="grid place-items-center w-10 h-10 rounded-xl" style={{ background: 'rgba(201,242,77,0.12)' }}>
          {mode === 'merge' ? <Files size={17} color="#c9f24d" /> : <FilePlus2 size={17} color="#c9f24d" />}
        </span>
        <span>
          <span className="block font-semibold" style={{ fontSize: 'var(--fs-body)' }}>
            Pilih file PDF
          </span>
          <span className="block fs-small" style={{ color: '#8d979e' }}>
            {mode === 'merge' ? 'Bisa pilih beberapa sekaligus' : 'Satu file saja'}
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple={mode === 'merge'}
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center gap-2 rounded-xl px-3 py-2"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)' }}
            >
              <span className="tag-mono shrink-0">{i + 1}</span>
              <span className="truncate flex-1" style={{ fontSize: 'var(--fs-small)' }}>
                {f.name}
              </span>
              <span className="fs-small shrink-0" style={{ color: '#6f7a82' }}>
                {(f.size / 1024).toFixed(0)} KB
              </span>
              <button
                aria-label="Hapus"
                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                className="shrink-0"
              >
                <Trash2 size={14} color="#8d979e" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {mode === 'split' && (
        <div>
          <label className="fs-small block mb-2" style={{ color: '#8d979e' }}>
            Halaman yang diambil
          </label>
          <input className="input-base" value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3" />
        </div>
      )}

      <button
        className="btn-primary w-full"
        disabled={busy || !files.length}
        onClick={mode === 'merge' ? merge : split}
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : mode === 'merge' ? <Files size={16} /> : <Scissors size={16} />}
        {busy ? 'Memproses…' : mode === 'merge' ? 'Gabung & Unduh' : 'Pisah & Unduh'}
      </button>

      {info && (
        <p className="fs-small" style={{ color: '#9fe870' }}>
          {info}
        </p>
      )}
    </div>
  )
}
