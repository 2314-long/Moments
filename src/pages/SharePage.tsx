import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookMark } from '@/components/album/PaperWorld'
import { ArrowLeft, ArrowRight, Copy } from 'lucide-react'
import { useLibraryStore } from '@/store/libraryStore'
import { Reader } from '@/components/reader/Reader'
import { BookCover, formatRange } from '@/components/album/BookCover'
import { Daylight, useBookOpening } from '@/components/transition/BookOpeningTransition'
import { Toast, useToast } from '@/components/ui/Toast'

/** 本地只读预览，沿用书架的开合动画。 */
export function SharePage() {
  const { slug = '' } = useParams()
  const albums = useLibraryStore(state => state.albums)
  const { toast, show } = useToast()
  const [reading, setReading] = useState(false)
  const source = useRef<HTMLButtonElement>(null)
  const { openAlbum, closeAlbum, opening } = useBookOpening()
  const [spread, setSpread] = useState<[string | null, string | null]>([null, null])
  const album = useMemo(() => albums.find(entry => entry.share?.slug === slug || entry.id === slug), [albums, slug])

  if (!album) return (
    <div className="studio shelf">
      <Daylight />
      <div className="empty-shelf">
        <p>当前浏览器里没有这本纪念册</p>
        <Link to="/" className="studio-button">去书架</Link>
      </div>
    </div>
  )

  if (reading) return (
    <div className="studio reading-desk">
      <Daylight theme={album.theme} quiet />
      <Reader album={album} onSpreadChange={setSpread} />
      <header className="studio-bar reader-bar">
        <button className="bar-item" disabled={opening} onClick={() => {
          closeAlbum(album, spread)
          setReading(false)
        }}><ArrowLeft size={18} />合上书</button>
        <i className="bar-divider" />
        <h1>{album.title}</h1>
      </header>
    </div>
  )

  const open = () => {
    if (opening || !source.current) return
    openAlbum(album, source.current)
    setReading(true)
  }
  return (
    <div className="studio shelf">
      <Daylight theme={album.theme} />
      <header className="studio-bar">
        <Link className="wordmark" to="/"><BookMark />时光册</Link>
        <div className="bar-spacer" />
        <Link to="/create" className="bar-item">制作我的纪念册 <ArrowRight size={16} /></Link>
      </header>
      <main className="shelf-center">
        <button ref={source} className="hero-book" data-shelf-book="" onClick={open} aria-label={'打开《' + album.title + '》'}>
          <div className="float-volume"><BookCover album={album} /></div>
        </button>
        <section className="shelf-story">
          <div className="eyebrow">本机预览 · {album.pages.length} 页</div>
          <div className="shelf-title">
            <h1>{album.title}</h1>
            <div className="shelf-date">{formatRange(album.startDate ?? album.createdAt, album.endDate)}</div>
          </div>
          {album.subtitle && <p className="shelf-copy">{album.subtitle}</p>}
          <div className="shelf-actions">
            <button className="studio-button" onClick={open}>翻阅这本纪念册 <ArrowRight size={18} /></button>
            <button className="circle-action" aria-label="复制本机预览链接" onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href)
                show('预览链接已复制，仅在本机此浏览器可用')
              } catch { show('复制失败，请复制地址栏链接', { tone: 'error' }) }
            }}><Copy /></button>
          </div>
        </section>
      </main>
      <footer className="shelf-foot"><span className="hint-small">照片和纪念册仅保存在当前浏览器</span></footer>
      <Toast toast={toast} />
    </div>
  )
}
