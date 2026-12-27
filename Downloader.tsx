import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  Check,
  Clipboard,
  Download,
  Film,
  Link2,
  Loader2,
  Music4,
  RefreshCw,
  Play,
} from 'lucide-react'
import {
  detectPlatform,
  fetchTikTok,
  fetchYouTube,
  formatDuration,
  saveFile,
  type MediaItem,
  type MediaResult,
} from '../lib/media'

type State = 'idle' | 'loading' | 'done' | 'error'

const PLATFORM_LABEL: Record<string, string> = {
  tiktok: 'TikTok',
  youtube: 'YouTube',
}

export function Downloader() {
  const [url, setUrl] = useState('')
  const [state, setState] = useState<State>('idle')
  const [result, setResult] = useState<MediaResult | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [busyItem, setBusyItem] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)

  const platform = useMemo(() => detectPlatform(url), [url])

  const handleFetch = async () => {
    const link = url.trim()
    if (!link) {
      setError('Tempel dulu link videonya ya.')
      setState('error')
      return
    }
    const p = detectPlatform(link)
    if (!p) {
      setError('Link belum dikenali. Pakai link dari TikTok atau YouTube.')
      setState('error')
      return
    }
    setState('loading')
    setError('')
    setNotice('')
    setResult(null)
    setProgress({})
    try {
      const data = p === 'tiktok' ? await fetchTikTok(link) : await fetchYouTube(link)
      setResult(data)
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.')
      setState('error')
    }
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setUrl(text.trim())
        setState('idle')
        setError('')
      }
    } catch {
      setNotice('Browser tidak izinkan tempel otomatis — tempel manual dengan tekan lama di kolom.')
    }
  }

  const handleDownload = async (item: MediaItem) => {
    if (!result) return
    // Server video YouTube tidak mengizinkan unduhan langsung dari browser,
    // jadi dibuka di tab baru (paling stabil di HP maupun PC).
    if (item.url.includes('googlevideo.com')) {
      window.open(item.url, '_blank', 'noopener')
      setNotice('Video dibuka di tab baru. Tekan lama videonya lalu pilih "Unduh video", atau pakai tombol unduh di pemutar.')
      return
    }
    setBusyItem(item.id)
    setProgress((p) => ({ ...p, [item.id]: 1 }))
    setNotice('')
    try {
      await saveFile(item, result.title, (pct) => setProgress((p) => ({ ...p, [item.id]: pct })))
      setProgress((p) => ({ ...p, [item.id]: 100 }))
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Unduhan gagal, coba lagi.')
    } finally {
      setBusyItem(null)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setNotice('Tidak bisa menyalin otomatis di browser ini.')
    }
  }

  return (
    <div className="card p-4 sm:p-6" style={{ boxShadow: 'var(--shadow-float)' }}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="grid place-items-center w-9 h-9 rounded-xl" style={{ background: 'rgba(201,242,77,0.12)' }}>
            <Link2 size={17} color="#c9f24d" strokeWidth={2} />
          </span>
          <div>
            <p className="font-title font-semibold" style={{ fontSize: 'var(--fs-body)' }}>
              Tempel link video
            </p>
            <p className="fs-small" style={{ color: '#8d979e' }}>
              TikTok &amp; YouTube · tanpa watermark
            </p>
          </div>
        </div>
        <span
          className="chip"
          style={platform ? { borderColor: 'var(--border-glow)', color: '#dcff7a' } : undefined}
        >
          {platform ? PLATFORM_LABEL[platform] : 'Otomatis'}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            className="input-base pr-24"
            placeholder="https://www.tiktok.com/@akun/video/..."
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              if (state === 'error') setState('idle')
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
            inputMode="url"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={handlePaste}
            className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2.5 py-1.5 rounded-lg fs-small"
            style={{ background: 'rgba(255,255,255,0.07)', color: '#cdd5da' }}
          >
            <Clipboard size={13} strokeWidth={2} /> Tempel
          </button>
        </div>
        <button className="btn-primary" onClick={handleFetch} disabled={state === 'loading'}>
          {state === 'loading' ? (
            <>
              <Loader2 size={17} className="animate-spin" /> Memproses
            </>
          ) : (
            <>
              <Download size={17} strokeWidth={2.4} /> Ambil Video
            </>
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {state === 'error' && (
          <motion.div
            key="err"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 flex items-start gap-2 rounded-xl p-3 fs-small"
            style={{ background: 'rgba(255,120,120,0.08)', border: '1px solid rgba(255,120,120,0.22)', color: '#ffc9c9' }}
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {state === 'loading' && (
          <motion.div
            key="load"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-3 rounded-2xl p-4"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}
          >
            <span className="w-16 h-16 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.06)' }} />
            <div className="flex-1 space-y-2">
              <div className="h-3 rounded-full animate-pulse w-2/3" style={{ background: 'rgba(255,255,255,0.08)' }} />
              <div className="h-3 rounded-full animate-pulse w-1/3" style={{ background: 'rgba(255,255,255,0.05)' }} />
            </div>
          </motion.div>
        )}

        {state === 'done' && result && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4"
          >
            <div
              className="flex gap-3 rounded-2xl p-3"
              style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid var(--border-subtle)' }}
            >
              <div
                className="w-16 h-16 shrink-0 rounded-xl overflow-hidden grid place-items-center"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                {result.cover ? (
                  <img src={result.cover} alt="Sampul video" className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <Film size={20} color="#8d979e" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate" style={{ fontSize: 'var(--fs-body)' }}>
                  {result.title}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="chip">
                    {result.platform === 'youtube' ? <Play size={12} /> : <Music4 size={12} />}
                    {PLATFORM_LABEL[result.platform]}
                  </span>
                  {result.duration ? <span className="chip">{formatDuration(result.duration)}</span> : null}
                  {result.author ? (
                    <span className="chip max-w-full truncate" style={{ maxWidth: '100%' }}>
                      {result.author}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-3 grid-auto" style={{ gridTemplateColumns: '1fr' }}>
              {result.items.map((item) => {
                const pct = progress[item.id] ?? 0
                const busy = busyItem === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => handleDownload(item)}
                    disabled={busy}
                    className="relative overflow-hidden flex items-center gap-3 rounded-xl px-3 py-3 text-left transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--border-subtle)',
                      cursor: busy ? 'wait' : 'pointer',
                    }}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 transition-all"
                      style={{ width: `${pct}%`, background: 'rgba(201,242,77,0.14)' }}
                    />
                    <span
                      className="relative grid place-items-center w-9 h-9 rounded-lg shrink-0"
                      style={{ background: 'rgba(201,242,77,0.14)' }}
                    >
                      {busy ? (
                        <Loader2 size={16} className="animate-spin" color="#c9f24d" />
                      ) : pct === 100 ? (
                        <Check size={16} color="#c9f24d" />
                      ) : item.type === 'audio' ? (
                        <Music4 size={16} color="#c9f24d" />
                      ) : (
                        <Download size={16} color="#c9f24d" />
                      )}
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block font-semibold" style={{ fontSize: 'var(--fs-body)' }}>
                        {item.label}
                      </span>
                      <span className="block fs-small" style={{ color: '#8d979e' }}>
                        {busy ? `Mengunduh ${pct}%` : item.note}
                      </span>
                    </span>
                    <span className="relative tag-mono shrink-0">{item.ext.toUpperCase()}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button className="btn-ghost" onClick={() => { setUrl(''); setState('idle'); setResult(null) }}>
                <RefreshCw size={13} /> Link baru
              </button>
              <button className="btn-ghost" onClick={copyLink}>
                {copied ? <Check size={13} /> : <Clipboard size={13} />} {copied ? 'Tersalin' : 'Salin link'}
              </button>
              <span className="fs-small" style={{ color: '#6f7a82' }}>
                Simpan ke galeri lewat menu unduhan browser.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {notice && (
        <p className="mt-3 fs-small" style={{ color: '#c9f24d' }}>
          {notice}
        </p>
      )}
    </div>
  )
}
