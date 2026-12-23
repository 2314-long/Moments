import { BookMark, LetterStamp } from '@/components/album/PaperWorld'
import { ThemeChoice } from '@/components/album/ThemeChoice'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BookOpen, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Images, MoreHorizontal,
  Paintbrush, PencilLine, Plus, Search, Settings2, Trash2, X,
} from 'lucide-react'
import { SEED_ALBUM_ID, useLibraryStore } from '@/store/libraryStore'
import { usePhotoStore } from '@/store/photoStore'
import { deleteAlbum, persistAlbum, resetLibrary } from '@/persistence'
import { BookCover, CLOTHS, clothColor, formatRange } from '@/components/album/BookCover'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Toast, useToast } from '@/components/ui/Toast'
import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import { coverMode } from '@/lib/bookLayout'
import { THEMES } from '@/lib/designTokens'
import type { Album } from '@/types/album'
import { Daylight, useBookOpening } from '@/components/transition/BookOpeningTransition'

type Panel = 'books' | 'settings' | 'cover' | 'menu' | 'delete' | 'restore' | null

export function HomePage() {
  const albums = useLibraryStore(s => s.albums)
  const ready = useLibraryStore(s => s.ready)
  const degraded = useLibraryStore(s => s.degraded)
  const photoCount = usePhotoStore(s => s.assets.length)
  const navigate = useNavigate()
  const { openAlbum, opening, featuredId, feature } = useBookOpening()
  const { toast, show } = useToast()
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState<Panel>(null)
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [design, setDesign] = useState<Album['theme']>('travel')
  const [replay, setReplay] = useState(0)
  const [cover, setCover] = useState<Pick<Album, 'coverMode' | 'coverPhotoId'>>({})
  const source = useRef<HTMLButtonElement>(null)
  const index = Math.max(0, albums.findIndex(a => a.id === featuredId))
  const album = albums[index]
  const list = albums.filter(a => [a.title, a.subtitle, a.location?.name, a.location?.region]
    .some(value => value?.toLowerCase().includes(query.trim().toLowerCase())))
  const demo = album?.id === SEED_ALBUM_ID
  const days = album?.endDate && album.startDate
    ? Math.round((Date.parse(album.endDate) - Date.parse(album.startDate)) / 86400000) + 1 : 0

  function pick(id: string) {
    feature(id)
    setPanel(null)
    setQuery('')
  }

  function step(n: number) {
    if (!opening && albums.length > 1) pick(albums[(index + albums.length + n) % albums.length].id)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setPanel(null)
      if (panel || e.repeat || opening || albums.length < 2) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        feature(albums[(index + (e.key === 'ArrowRight' ? 1 : -1) + albums.length) % albums.length].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [albums, feature, index, opening, panel])

  const open = () => {
    if (!source.current || opening || !ready) return
    openAlbum(album, source.current)
    navigate('/album/' + album.id + '/read')
  }

  function customize() {
    setDesign(album.theme)
    setTitle(album.title)
    setSubtitle(album.subtitle ?? '')
    setCover({ coverMode: coverMode(album), coverPhotoId: album.coverPhotoId ?? album.photoIds[0] })
    setPanel('cover')
  }

  async function change(patch: Partial<Album>) {
    if (!ready) return
    try {
      await persistAlbum({ ...album, ...patch, updatedAt: new Date().toISOString() })
      setPanel(null)
    } catch {
      show('未能保存到本机，请检查可用空间', { tone: 'error' })
    }
  }

  return (
    <div className="studio shelf">
      <Daylight key={replay} theme={panel === 'cover' ? design : album?.theme} />
      <header className="studio-bar">
        <div className="wordmark"><BookMark />时光册</div>
        <i className="bar-divider" />
        <button className="bar-item" onClick={() => setPanel('books')}>我的书架 <ChevronDown size={15} /></button>
        <div className="bar-spacer" />
        <Link className="bar-item" to="/photos" aria-label="照片素材库"><Images size={18} /><span>素材库</span></Link>
        <button className="bar-item" aria-label="设置" onClick={() => setPanel('settings')}><Settings2 size={18} /></button>
        <Link className="studio-button small" to="/create" aria-label="创建纪念册"><Plus size={17} /><span>新建纪念册</span></Link>
      </header>

      {album ? <>
        <main className="shelf-center" key={album.id}>
          <button ref={source} className="hero-book" data-shelf-book="" onClick={open}
            disabled={!ready} aria-label={'打开《' + album.title + '》'}
            onPointerMove={event => {
              if (event.pointerType !== 'mouse' || opening) return
              const node = event.currentTarget
              const rect = node.getBoundingClientRect()
              const x = (event.clientX - rect.left) / rect.width
              const y = (event.clientY - rect.top) / rect.height
              node.style.setProperty('--pitch', (0.5 - y) * 11 + 'deg')
              node.style.setProperty('--yaw', (x - 0.5) * 15 + 'deg')
              node.style.setProperty('--light', (x * 100) + '%')
            }}>
            <div className="float-volume"><BookCover album={album} /></div>
          </button>
          <section className="shelf-story" aria-live="polite">
            <LetterStamp theme={album.theme} mark={(album.startDate || album.createdAt).slice(0,4)} />
            <div className="eyebrow">{THEMES[album.theme].name}手账
              {album.location?.region && <><span>/</span>{album.location.region.split('·')[0].trim()}</>}
            </div>
            <div className="shelf-title">
              <h1 title={album.title}>{album.title}</h1>
              <div className="shelf-date">{formatRange(album.startDate ?? album.createdAt, album.endDate)}
                {days > 1 && <span> · {days} 天</span>}
              </div>
            </div>
            <p className="shelf-copy">{demo && album.subtitle === '一段被山水记住的日子'
              ? <>在山里住了五天。<br />回来后，最想念的还是那片水。</>
              : album.subtitle || '把喜欢的瞬间，留在这一册。'}</p>
            <div className="swatches" role="group" aria-label="换书衣">
              <span>换书衣</span>
              {(Object.keys(CLOTHS) as Array<keyof typeof CLOTHS>).map(cloth =>
                <button key={cloth} disabled={!ready} title={CLOTHS[cloth].name} aria-label={CLOTHS[cloth].name}
                  aria-pressed={clothColor(album) === CLOTHS[cloth].color} onClick={() => void change({ cloth })}>
                  <i style={{ backgroundColor: CLOTHS[cloth].color }} />
                </button>)}
              {!['#1c514d', '#863e2c', '#31445e'].includes(THEMES[album.theme].cover) &&
                <button title="主题原色" aria-pressed={!album.cloth} onClick={() => void change({ cloth: undefined })}>
                  <i style={{ backgroundColor: THEMES[album.theme].cover }} />
                </button>}
            </div>
            <div className="shelf-actions">
              <button className="studio-button" disabled={!ready} onClick={open}>翻开纪念册 <ArrowRight size={19} /></button>
              <button className="circle-action" aria-label="更多操作" onClick={() => setPanel('menu')}><MoreHorizontal /></button>
            </div>
          </section>
        </main>
        <footer className="shelf-foot">
          {albums.length > 1 && <button className="circle-action" aria-label="上一本" onClick={() => step(-1)}><ChevronLeft /></button>}
          <button className="shelf-caption" onClick={() => setPanel('books')}>
            <Bookmark size={15} />{albums.length > 1 ? (index + 1) + ' / ' + albums.length : '我的收藏'}
            <span>·</span>{album.pages.length} 页<span>·</span>{album.photoIds.length} 张照片
          </button>
          {albums.length > 1 && <button className="circle-action" aria-label="下一本" onClick={() => step(1)}><ChevronRight /></button>}
        </footer>
      </> : <div className="empty-shelf"><BookOpen size={46} /><h1>书架还是空的</h1>
        <Link to="/create" className="studio-button">创建第一本纪念册 <ArrowRight /></Link>
        <button className="bar-item" onClick={() => void resetLibrary()}>恢复演示纪念册</button></div>}

      {degraded && <div className="storage-alert">临时模式 · 关闭页面后不会保留更改</div>}
      {panel && panel !== 'delete' && panel !== 'restore' && <div className="studio-scrim" onClick={() => setPanel(null)}>
        <section className={'studio-modal ' + (panel === 'books' ? 'books-modal' : panel === 'cover' ? 'cover-modal' : '')}
          role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
          <div className="modal-top"><h2>{{ books: '我的书架', menu: '管理纪念册', settings: '设置', cover: '编辑封面' }[panel]}</h2>
            <button className="circle-action" aria-label="关闭" onClick={() => setPanel(null)}><X /></button>
          </div>
          {panel === 'books' && <>
            <div className="studio-field search-field"><Search size={17} /><input autoFocus placeholder="搜索书名或地点"
              value={query} onChange={e => setQuery(e.target.value)} /></div>
            <div className="books-grid">{list.map(a =>
              <button key={a.id} onClick={() => pick(a.id)} aria-label={a.title}>
                <BookCover album={a} /><span>{a.title}</span>
              </button>)}</div>
            {!list.length && <p>没有找到匹配的纪念册</p>}
          </>}
          {panel === 'menu' && album && <>
            <button className="modal-row" onClick={customize}><Paintbrush />编辑封面与书名</button>
            <Link className="modal-row" to={'/album/' + album.id + '/edit'}><PencilLine />编辑内容</Link>
            <button className="modal-row danger" onClick={() => setPanel('delete')}><Trash2 />删除纪念册</button>
          </>}
          {panel === 'cover' && album && <>
            <div className="cover-edit">
            <div className="edit-preview">
              <BookCover key={replay} album={{ ...album, theme: design, title: title || album.title, ...cover,
                cloth: design === album.theme ? album.cloth : undefined }} />
            </div>
            <div>
            <label>书名<input className="studio-field" value={title} onChange={e => setTitle(e.target.value)} maxLength={64} /></label>
            <label>卷首语<textarea className="studio-field" rows={2} value={subtitle} onChange={e => setSubtitle(e.target.value)} maxLength={96} /></label>
            <ThemeChoice value={design} select={next => next === design ? setReplay(n => n + 1) : setDesign(next)} />
            {album.photoIds.length > 0 && <><p>封面图案</p><div className="cover-picker">
              <button type="button" className="illustration-option" aria-label="使用主题插画"
                aria-pressed={cover.coverMode === 'illustration'} onClick={() => setCover({ ...cover, coverMode: 'illustration' })}>
                <Paintbrush size={18} />插画
              </button>
              {album.photoIds.map(id => <CoverOption key={id} id={id}
                picked={cover.coverMode === 'photo' && id === cover.coverPhotoId}
                choose={() => setCover({ coverMode: 'photo', coverPhotoId: id })} />)}
            </div></>}
            <button className="studio-button" disabled={!title.trim()} onClick={() => void change({ theme: design, cloth: design === album.theme ? album.cloth : undefined, title: title.trim(), subtitle: subtitle.trim(), ...cover })}>保存修改<Check size={16} /></button>
            </div></div>
          </>}
          {panel === 'settings' && <>
            <Link to="/photos" className="modal-row"><Images />照片素材库 · {photoCount} 张</Link>
            <button className="modal-row" onClick={() => setPanel('restore')}>
              <BookOpen />恢复《九寨沟旅行记》</button>
            <p>恢复会覆盖演示册中的修改，你创建的其他纪念册会保留。</p>
            <a className="modal-row" href="/materials/credits.txt" target="_blank" rel="noreferrer">开源图形与字体许可</a>
            <p>纪念册和原图保存在当前浏览器，清除网站数据会丢失存档。</p>
          </>}
        </section>
      </div>}
      <ConfirmDialog open={panel === 'restore'} title="恢复《九寨沟旅行记》？"
        description="演示册中的修改会被替换，其他纪念册将保留。" confirmText="恢复" onCancel={() => setPanel('settings')}
        onConfirm={async () => {
          await resetLibrary()
          pick(SEED_ALBUM_ID)
          show('演示纪念册已恢复')
        }} />
      <ConfirmDialog open={panel === 'delete'} title={'删除《' + album?.title + '》？'} description="删除后无法恢复。"
        confirmText="删除" danger onCancel={() => setPanel(null)} onConfirm={() => {
          setPanel(null)
          void deleteAlbum(album.id).catch(() => show('删除失败', { tone: 'error' }))
        }} />
      <Toast toast={toast} />
    </div>
  )
}

function CoverOption({ id, picked, choose }: { id: string; picked: boolean; choose: () => void }) {
  const { url, asset } = usePhotoUrl(id)
  return <button aria-label={asset?.name ?? '封面照片'} aria-pressed={picked} onClick={choose}>
    {url && <img src={url} alt="" loading="lazy" />}
  </button>
}
