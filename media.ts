export type Platform = 'tiktok' | 'youtube'

export type MediaItem = {
  id: string
  label: string
  note: string
  url: string
  ext: string
  type: 'video' | 'audio'
}

export type MediaResult = {
  platform: Platform
  title: string
  author: string
  cover: string
  duration?: number
  items: MediaItem[]
}

export function detectPlatform(raw: string): Platform | null {
  const url = raw.trim().toLowerCase()
  if (!url) return null
  if (/tiktok\.com|vt\.tiktok|vm\.tiktok/.test(url)) return 'tiktok'
  if (/youtube\.com|youtu\.be|youtube-nocookie/.test(url)) return 'youtube'
  return null
}

export function slugify(input: string, fallback = 'yanz') {
  const base = (input || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60)
  return base || fallback
}

const abs = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://www.tikwm.com${u.startsWith('/') ? '' : '/'}${u}`)

function cleanTitle(t: string) {
  return (t || 'video').replace(/[#@]/g, '').trim()
}

/** TikTok — diambil langsung di browser (API publik, sudah izinkan lintas domain) */
export async function fetchTikTok(link: string): Promise<MediaResult> {
  const endpoint = `https://www.tikwm.com/api/?url=${encodeURIComponent(link)}&hd=1`
  const res = await fetch(endpoint)
  if (!res.ok) throw new Error('Server TikTok sedang sibuk. Coba lagi sebentar.')
  const json = (await res.json()) as {
    code?: number
    msg?: string
    data?: Record<string, any>
  }
  if (!json || json.code !== 0 || !json.data) {
    throw new Error(json?.msg && json.msg !== 'success' ? json.msg : 'Link tidak bisa dibaca. Pastikan video tidak privat.')
  }
  const d = json.data
  const items: MediaItem[] = []

  if (d.hdplay) {
    items.push({
      id: 'hd',
      label: 'Video HD',
      note: 'Tanpa watermark · kualitas terbaik',
      url: abs(d.hdplay),
      ext: 'mp4',
      type: 'video',
    })
  }
  if (d.play) {
    items.push({
      id: 'sd',
      label: 'Video Standar',
      note: 'Tanpa watermark · ringan & cepat',
      url: abs(d.play),
      ext: 'mp4',
      type: 'video',
    })
  }
  if (Array.isArray(d.images) && d.images.length > 0) {
    d.images.slice(0, 12).forEach((src: string, i: number) => {
      items.push({
        id: `img-${i}`,
        label: `Foto ${i + 1}`,
        note: 'Slide foto',
        url: abs(src),
        ext: 'jpg',
        type: 'video',
      })
    })
  }
  if (d.music) {
    items.push({
      id: 'audio',
      label: 'Audio / MP3',
      note: 'Suara asli video',
      url: abs(d.music),
      ext: 'mp3',
      type: 'audio',
    })
  }
  if (!items.length) throw new Error('Media tidak ditemukan pada video ini.')

  return {
    platform: 'tiktok',
    title: cleanTitle(d.title),
    author: d.author?.nickname ? `@${d.author.unique_id ?? ''} ${d.author.nickname}`.trim() : '',
    cover: d.cover ? abs(d.cover) : '',
    duration: d.duration,
    items,
  }
}

const YT_VIDEO_PICKS: Record<number, { label: string; note: string }> = {
  22: { label: 'Video 720p', note: 'MP4 · sudah ada suara' },
  18: { label: 'Video 360p', note: 'MP4 · sudah ada suara' },
}

const YT_HD_PICKS: Record<number, { label: string; note: string }> = {
  137: { label: 'Video 1080p', note: 'MP4 · gambar saja, tanpa suara' },
  136: { label: 'Video 720p', note: 'MP4 · gambar saja, tanpa suara' },
  399: { label: 'Video 1080p', note: 'MP4 · gambar saja, tanpa suara' },
  398: { label: 'Video 720p', note: 'MP4 · gambar saja, tanpa suara' },
}

const YT_AUDIO_PICKS: Record<number, { label: string; note: string }> = {
  140: { label: 'Audio (M4A)', note: 'Suara jernih 128kbps' },
  139: { label: 'Audio (M4A)', note: 'Suara ringan 48kbps' },
}

/** YouTube — metadata lewat jalur server situs (bebas masalah lintas domain) */
export async function fetchYouTube(link: string): Promise<MediaResult> {
  const res = await fetch('/api2/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: link }),
  })
  if (!res.ok) throw new Error('Server YouTube sedang penuh. Coba lagi beberapa saat.')
  const json = (await res.json()) as {
    success?: boolean
    title?: string
    thumbnail?: string
    duration?: number
    medias?: Array<{ itag: number; url: string }>
  }
  if (!json?.success || !Array.isArray(json.medias) || json.medias.length === 0) {
    throw new Error('Video tidak bisa diproses. Coba video lain atau ulangi sebentar lagi.')
  }

  const byItag = new Map<number, string>()
  json.medias.forEach((m) => {
    if (!byItag.has(m.itag)) byItag.set(m.itag, m.url)
  })

  const items: MediaItem[] = []
  const push = (itag: number, meta: { label: string; note: string }, type: 'video' | 'audio') => {
    const url = byItag.get(itag)
    if (url) items.push({ id: `itag-${itag}`, label: meta.label, note: meta.note, url, ext: type === 'audio' ? 'm4a' : 'mp4', type })
  }

  for (const itag of [22, 18]) push(itag, YT_VIDEO_PICKS[itag], 'video')
  for (const itag of [140, 139]) push(itag, YT_AUDIO_PICKS[itag], 'audio')
  if (!items.some((i) => i.type === 'video')) {
    for (const itag of [137, 136, 399, 398]) push(itag, YT_HD_PICKS[itag], 'video')
  }

  if (!items.length) throw new Error('Format video ini tidak tersedia untuk diunduh.')

  return {
    platform: 'youtube',
    title: cleanTitle(json.title || 'video'),
    author: 'YouTube',
    cover: json.thumbnail || '',
    duration: json.duration,
    items,
  }
}

/** Unduh file ke perangkat, dengan fallback kalau browser memblokir */
export async function saveFile(item: MediaItem, title: string, onProgress?: (pct: number) => void) {
  const filename = `${slugify(title)}-${item.id}.${item.ext}`
  try {
    const res = await fetch(item.url)
    if (!res.ok) throw new Error('gagal')
    const total = Number(res.headers.get('content-length') || 0)
    if (!res.body || !total) {
      const blob = await res.blob()
      triggerDownload(blob, filename)
      onProgress?.(100)
      return
    }
    const reader = res.body.getReader()
    const chunks: Uint8Array[] = []
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (value) {
        chunks.push(value)
        received += value.length
        onProgress?.(Math.min(99, Math.round((received / total) * 100)))
      }
    }
    onProgress?.(100)
    triggerDownload(new Blob(chunks as BlobPart[], { type: item.type === 'audio' ? 'audio/mpeg' : 'video/mp4' }), filename)
  } catch {
    // beberapa server file menolak unduhan langsung dari browser
    window.open(item.url, '_blank', 'noopener')
    throw new Error('Browser tidak bisa menyimpan langsung. File dibuka di tab baru — tekan lama lalu pilih Simpan.')
  }
}

export function triggerDownload(blob: Blob | string, filename: string) {
  const url = typeof blob === 'string' ? blob : URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  if (typeof blob !== 'string') setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function formatDuration(sec?: number) {
  if (!sec || sec <= 0) return ''
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
