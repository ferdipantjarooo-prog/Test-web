import { useState, type ReactElement } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  ImageDown,
  KeyRound,
  Layers,
  QrCode,
  Scale,
  ShieldCheck,
  Sparkles,
  Type,
  Zap,
} from 'lucide-react'
import { Section, Grid } from './components/layout/Section'
import { Downloader } from './components/Downloader'
import { ToolModal } from './components/ToolModal'
import { ImageTool } from './components/tools/ImageTool'
import { PdfTool } from './components/tools/PdfTool'
import { QrTool } from './components/tools/QrTool'
import { TextTool } from './components/tools/TextTool'
import { PassTool } from './components/tools/PassTool'
import { UnitTool } from './components/tools/UnitTool'

type ToolId = 'image' | 'pdf' | 'qr' | 'text' | 'pass' | 'unit'

type ToolDef = {
  id: ToolId
  name: string
  desc: string
  tag: string
  icon: typeof ImageDown
  badge?: string
  render: () => ReactElement
}

const TOOLS: ToolDef[] = [
  {
    id: 'image',
    name: 'Kompres & Konversi Gambar',
    desc: 'Kecilkan ukuran foto sampai 80% atau ubah ke JPG, PNG, WEBP langsung di perangkat.',
    tag: 'Gambar',
    icon: ImageDown,
    badge: 'Paling dipakai',
    render: () => <ImageTool />,
  },
  {
    id: 'pdf',
    name: 'Gabung & Pisah PDF',
    desc: 'Satukan beberapa PDF jadi satu file, atau ambil halaman tertentu saja.',
    tag: 'Dokumen',
    icon: FileText,
    render: () => <PdfTool />,
  },
  {
    id: 'qr',
    name: 'QR Code Generator',
    desc: 'Buat QR untuk link, nomor WA, atau teks — langsung unduh PNG siap cetak.',
    tag: 'Utility',
    icon: QrCode,
    render: () => <QrTool />,
  },
  {
    id: 'text',
    name: 'Toolkit Teks',
    desc: 'Hitung kata, ubah huruf, hapus duplikat, sampai encode Base64 dalam sekali klik.',
    tag: 'Teks',
    icon: Type,
    render: () => <TextTool />,
  },
  {
    id: 'pass',
    name: 'Pembuat Sandi Kuat',
    desc: 'Sandi acak 8–40 karakter dengan penanda kekuatan. Dibuat di HP kamu, tidak dikirim ke mana pun.',
    tag: 'Keamanan',
    icon: KeyRound,
    render: () => <PassTool />,
  },
  {
    id: 'unit',
    name: 'Konverter Satuan',
    desc: 'Panjang, berat, suhu, sampai ukuran data — hasilnya muncul saat kamu mengetik.',
    tag: 'Hitung',
    icon: Scale,
    render: () => <UnitTool />,
  },
]

const FAQ = [
  {
    q: 'Apakah benar-benar gratis?',
    a: 'Ya. Semua fitur di YANZ bisa dipakai tanpa akun, tanpa batas harian, dan tanpa watermark tambahan dari kami.',
  },
  {
    q: 'Kenapa video TikTok bisa tanpa watermark?',
    a: 'Kami mengambil versi bersih dari server publik TikTok, bukan merekam ulang layar. Jadi hasilnya tetap tajam seperti aslinya.',
  },
  {
    q: 'File yang saya unduh disimpan di server kalian?',
    a: 'Tidak. Pengolahan gambar, PDF, QR, dan teks berjalan di browser kamu sendiri. File tidak pernah dikirim ke server kami.',
  },
  {
    q: 'Kenapa link YouTube kadang gagal?',
    a: 'Video privat, berbayar, atau yang dibatasi usia tidak bisa diambil. Kalau video publik juga gagal, tunggu sebentar lalu coba lagi.',
  },
  {
    q: 'Bisa dipakai di HP?',
    a: 'Bisa. Buka di browser HP, lalu pilih “Tambahkan ke layar utama” supaya YANZ terbuka seperti aplikasi biasa.',
  },
]

const PLATFORMS = ['TikTok', 'YouTube', 'YouTube Shorts', 'MP3 Audio', 'Foto Slide', 'Tanpa Watermark']

export default function App() {
  const [active, setActive] = useState<ToolId | null>(null)
  const activeTool = TOOLS.find((t) => t.id === active) ?? null

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-deep)' }}>
      {/* NAV */}
      <header
        className="sticky top-0 z-40"
        style={{
          background: 'rgba(7,8,10,0.82)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid var(--border-subtle)',
          paddingInline: 'clamp(1rem, 4vw, 2rem)',
        }}
      >
        <div className="mx-auto flex items-center justify-between gap-3 py-3" style={{ width: 'min(100%, var(--container-max))' }}>
          <a href="#atas" className="flex items-center gap-2 min-w-0">
            <span
              className="grid place-items-center w-9 h-9 rounded-xl shrink-0"
              style={{ background: 'var(--gradient-primary)' }}
            >
              <Download size={18} color="#08090b" strokeWidth={2.6} />
            </span>
            <span className="font-title font-extrabold tracking-tight" style={{ fontSize: 'var(--fs-body)' }}>
              YANZ
            </span>
          </a>
          <nav className="hidden sm:flex items-center gap-6 fs-small" style={{ color: '#a4aeb5' }}>
            <a href="#download" className="hover:text-white transition-colors">Downloader</a>
            <a href="#tools" className="hover:text-white transition-colors">Alat</a>
            <a href="#cara" className="hover:text-white transition-colors">Cara pakai</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>
          <a href="#download" className="btn-primary !py-2 !px-3.5" style={{ fontSize: 'var(--fs-small)' }}>
            Mulai <ArrowRight size={14} />
          </a>
        </div>
      </header>

      {/* HERO */}
      <div id="atas" style={{ background: 'var(--gradient-hero)' }}>
        <Section className="!pb-6">
          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-8 items-center">
            <div>
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="chip"
                style={{ borderColor: 'var(--border-glow)', color: '#dcff7a' }}
              >
                <Sparkles size={13} /> Tanpa watermark · Tanpa aplikasi
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="fs-hero font-extrabold mt-4"
              >
                Simpan video apa pun,
                <br />
                <span
                  style={{
                    background: 'var(--gradient-primary)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  cukup satu tempel.
                </span>
              </motion.h1>

              <p className="mt-4 max-w-xl" style={{ color: '#a4aeb5', lineHeight: 1.65 }}>
                TikTok dan YouTube tanpa watermark, plus enam alat harian — kompres gambar, PDF, QR code, sampai
                konverter satuan. Semua langsung di browser, tanpa ribet.
              </p>

              <div className="flex flex-wrap gap-2 mt-5">
                {['Gratis total', 'Tanpa daftar', 'File tidak diunggah'].map((t) => (
                  <span key={t} className="chip">
                    <Check size={13} color="#c9f24d" /> {t}
                  </span>
                ))}
              </div>
            </div>

            <div id="download">
              <Downloader />
            </div>
          </div>
        </Section>
      </div>

      {/* PLATFORM STRIP */}
      <div style={{ borderBlock: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.015)' }}>
        <div
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3"
          style={{ paddingInline: 'clamp(1rem, 4vw, 2rem)' }}
        >
          {PLATFORMS.map((p) => (
            <span key={p} className="tag-mono flex items-center gap-2" style={{ color: 'rgba(232,236,239,0.5)' }}>
              <Zap size={12} color="#35e1f0" /> {p}
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <Section className="!py-10">
        <Grid minItemWidth={200}>
          {[
            { n: '7', l: 'Alat siap pakai' },
            { n: '2', l: 'Platform video' },
            { n: '0', l: 'Watermark tambahan' },
            { n: '100%', l: 'Diproses di perangkat' },
          ].map((s) => (
            <div key={s.l} className="card px-4 py-4 text-center">
              <p className="fs-stat font-extrabold" style={{ color: '#c9f24d' }}>
                {s.n}
              </p>
              <p className="fs-small mt-1" style={{ color: '#8d979e' }}>
                {s.l}
              </p>
            </div>
          ))}
        </Grid>
      </Section>

      {/* TOOLS */}
      <Section id="tools">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="tag-mono">Toolkit harian</p>
            <h2 className="fs-display font-extrabold mt-2">Enam alat, satu tempat</h2>
          </div>
          <p className="fs-small max-w-sm" style={{ color: '#8d979e' }}>
            Ketuk kartunya — alat langsung terbuka. Semua proses jalan di HP kamu, jadi cepat dan privat.
          </p>
        </div>

        <Grid minItemWidth={280}>
          {TOOLS.map((tool, i) => (
            <motion.button
              key={tool.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setActive(tool.id)}
              className="card card-hover p-5 text-left flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="grid place-items-center w-11 h-11 rounded-xl shrink-0"
                  style={{ background: 'rgba(201,242,77,0.12)', border: '1px solid rgba(201,242,77,0.18)' }}
                >
                  <tool.icon size={19} color="#c9f24d" strokeWidth={2} />
                </span>
                {tool.badge ? (
                  <span className="chip" style={{ fontSize: 11, color: '#7df0fb', borderColor: 'rgba(53,225,240,0.3)' }}>
                    {tool.badge}
                  </span>
                ) : (
                  <span className="tag-mono" style={{ color: 'rgba(232,236,239,0.35)' }}>
                    {tool.tag}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-title font-semibold" style={{ fontSize: 'var(--fs-subheading)' }}>
                  {tool.name}
                </h3>
                <p className="fs-small mt-1.5" style={{ color: '#8d979e', lineHeight: 1.6 }}>
                  {tool.desc}
                </p>
              </div>
              <span className="fs-small mt-auto flex items-center gap-1.5" style={{ color: '#c9f24d' }}>
                Buka alat <ArrowRight size={13} />
              </span>
            </motion.button>
          ))}
        </Grid>
      </Section>

      {/* HOW IT WORKS */}
      <Section id="cara" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <p className="tag-mono">Cara pakai</p>
        <h2 className="fs-display font-extrabold mt-2 mb-7">Tiga langkah, selesai</h2>
        <Grid minItemWidth={260}>
          {[
            { icon: Layers, t: 'Salin link', d: 'Buka video di TikTok atau YouTube, tekan Bagikan → Salin link.' },
            { icon: Download, t: 'Tempel & ambil', d: 'Tempel di kolom atas, pilih format yang kamu mau, lalu unduh.' },
            { icon: ShieldCheck, t: 'Simpan ke galeri', d: 'File langsung masuk folder unduhan HP kamu. Tanpa antre, tanpa iklan.' },
          ].map((s, i) => (
            <div key={s.t} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="tag-mono" style={{ fontSize: '0.85rem' }}>
                  0{i + 1}
                </span>
                <span className="glow-line flex-1" />
                <s.icon size={17} color="#35e1f0" />
              </div>
              <h3 className="font-title font-semibold mt-3" style={{ fontSize: 'var(--fs-subheading)' }}>
                {s.t}
              </h3>
              <p className="fs-small mt-1.5" style={{ color: '#8d979e', lineHeight: 1.6 }}>
                {s.d}
              </p>
            </div>
          ))}
        </Grid>
      </Section>

      {/* FAQ */}
      <Section id="faq">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-7">
          <div>
            <p className="tag-mono">FAQ</p>
            <h2 className="fs-display font-extrabold mt-2">Pertanyaan yang sering muncul</h2>
            <p className="fs-small mt-3" style={{ color: '#8d979e', lineHeight: 1.65 }}>
              Belum ketemu jawabannya? Coba lagi beberapa saat — server kami diperbarui otomatis setiap hari.
            </p>
          </div>
          <div className="space-y-2.5">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="card px-4 py-3 group"
                style={{ borderRadius: 16 }}
              >
                <summary
                  className="flex items-center justify-between gap-3 cursor-pointer list-none font-semibold"
                  style={{ fontSize: 'var(--fs-body)' }}
                >
                  {item.q}
                  <span
                    className="grid place-items-center w-6 h-6 rounded-full shrink-0 transition-transform group-open:rotate-45"
                    style={{ background: 'rgba(201,242,77,0.14)', color: '#c9f24d' }}
                  >
                    +
                  </span>
                </summary>
                <p className="fs-small mt-2.5" style={{ color: '#a4aeb5', lineHeight: 1.65 }}>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="!pb-12">
        <div
          className="rounded-3xl p-6 sm:p-8 relative overflow-hidden"
          style={{
            background: 'linear-gradient(140deg, rgba(201,242,77,0.14) 0%, rgba(53,225,240,0.09) 100%)',
            border: '1px solid var(--border-glow)',
          }}
        >
          <h2 className="fs-heading font-extrabold max-w-lg">Siap simpan video berikutnya?</h2>
          <p className="fs-body mt-2 max-w-md" style={{ color: '#b9c2c8' }}>
            Tempel linknya sekarang — nggak perlu daftar, nggak perlu pasang aplikasi.
          </p>
          <a href="#download" className="btn-primary mt-5">
            <Download size={16} /> Buka downloader
          </a>
        </div>
      </Section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', paddingInline: 'clamp(1rem, 5vw, 3rem)' }}>
        <div className="mx-auto py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ width: 'min(100%, var(--container-max))' }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="grid place-items-center w-8 h-8 rounded-lg" style={{ background: 'var(--gradient-primary)' }}>
                <Download size={15} color="#08090b" strokeWidth={2.6} />
              </span>
              <span className="font-title font-bold">YANZ</span>
            </div>
            <p className="fs-small mt-2 max-w-md" style={{ color: '#6f7a82', lineHeight: 1.6 }}>
              Alat harian untuk menyimpan video dan merapikan file. Gunakan hanya untuk konten yang kamu berhak
              menyimpannya.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 fs-small" style={{ color: '#8d979e' }}>
            <a href="#download" className="hover:text-white transition-colors">Downloader</a>
            <a href="#tools" className="hover:text-white transition-colors">Alat</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
        </div>
      </footer>

      {activeTool && (
        <ToolModal
          open={!!active}
          onClose={() => setActive(null)}
          title={activeTool.name}
          subtitle={activeTool.desc}
          icon={
            <span className="grid place-items-center w-10 h-10 rounded-xl shrink-0" style={{ background: 'rgba(201,242,77,0.12)' }}>
              <activeTool.icon size={18} color="#c9f24d" />
            </span>
          }
        >
          {activeTool.render()}
        </ToolModal>
      )}
    </div>
  )
}
