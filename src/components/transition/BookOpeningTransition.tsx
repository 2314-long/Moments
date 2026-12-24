import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Album, Page } from '@/types/album'
import { BookCover, BookCoverInside, clothColor } from '@/components/album/BookCover'
import { PaperWorld } from '@/components/album/PaperWorld'
import { BookPage } from '@/components/book/BookPage'
import { ReliefContext } from '@/components/book/PageRelief'

type Snapshot = { box: DOMRect; transform: string }
type Journey = {
  album: Album
  opening: boolean
  start: Snapshot
  left?: Page
  right?: Page
  single: boolean
}
type OpeningContextValue = {
  opening: boolean
  paperCuts: boolean
  setPaperCuts: (enabled: boolean) => void
  featuredId: string
  feature: (id: string) => void
  openAlbum: (album: Album, source: HTMLElement) => void
  closeAlbum: (album: Album, pages: [string | null, string | null]) => void
}

const OpeningContext = createContext<OpeningContextValue | null>(null)

export function useBookOpening() {
  const value = useContext(OpeningContext)
  if (!value) throw new Error('BookOpeningProvider missing')
  return value
}

export function Daylight({ theme, quiet = false }: { theme?: Album['theme']; quiet?: boolean }) {
  const { opening } = useBookOpening()
  return <>
    <PaperWorld theme={theme} quiet={quiet} />
    {opening && quiet && <PaperWorld theme={theme} />}
  </>
}

function measure(element: HTMLElement): Snapshot {
  const cover = element.querySelector('.float-volume')
  return { box: element.getBoundingClientRect(), transform: cover ? getComputedStyle(cover).transform : 'none' }
}

export function BookOpeningProvider({ children }: { children: ReactNode }) {
  const [trip, travel] = useState<Journey | null>(null)
  const [featuredId, feature] = useState('')
  const [paperCuts, setPaperCuts] = useState(true)
  function openAlbum(album: Album, source: HTMLElement) {
    feature(album.id)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    travel({ album, opening: true, start: measure(source), right: album.pages[0],
      single: matchMedia('(max-width: 700px)').matches })
  }

  function closeAlbum(album: Album, ids: [string | null, string | null]) {
    feature(album.id)
    const source = document.querySelector<HTMLElement>('[data-book-frame]')
    if (!source || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const single = source.dataset.single === 'true'
    const [left, right] = ids.map(id => album.pages.find(p => p.id === id))
    travel({ album, opening: false, start: measure(source), left: single ? undefined : left,
      right: single ? left ?? right : right, single })
  }

  return <OpeningContext.Provider value={{ opening: !!trip, featuredId, feature, openAlbum, closeAlbum, paperCuts, setPaperCuts }}>
    <div className="h-full" data-journey={trip ? (trip.opening ? 'open' : 'close') : undefined}>{children}</div>
    {trip && <ReliefContext.Provider value={paperCuts ? trip.album : null}>
      <OpeningOverlay trip={trip} travel={travel} />
    </ReliefContext.Provider>}
  </OpeningContext.Provider>
}

/** 以书架和阅读区的实际矩形为起止点，合书时反向播放同一轨迹。 */
function OpeningOverlay({ trip, travel }: { trip: Journey; travel: (next: null) => void }) {
  const overlay = useRef<HTMLDivElement>(null)
  const { album, opening, single, left, right } = trip
  const { width, height } = album.pageSize

  useLayoutEffect(() => {
    const root = overlay.current!
    const moving = root.querySelector<HTMLElement>('.journey-book')!
    const hinge = root.querySelector<HTMLElement>('.journey-hinge')!
    const shadows = root.querySelector<HTMLElement>('.journey-shadow')!
    const animations: Animation[] = []
    const done = () => travel(null)
    const key = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.key === 'Escape') done()
    }
    window.addEventListener('keydown', key, true)
    window.addEventListener('resize', done)
    const frame = requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(opening ? '[data-book-frame]' : '[data-shelf-book]')
      if (!target || !moving.animate) return done()
      const shelf = opening ? trip.start : measure(target)
      const spread = opening ? measure(target).box : trip.start.box
      const pageWidth = single ? spread.width : spread.width / 2
      const x = spread.right - pageWidth / 2
      const y = spread.top + spread.height / 2
      const transform = (cx: number, cy: number, w: number) =>
        'translate3d(' + (cx - width / 2) + 'px,' + (cy - height / 2) + 'px,0) scale(' + w / width + ')'
      const from = transform(shelf.box.left + shelf.box.width / 2, shelf.box.top + shelf.box.height / 2, shelf.box.width)
      const to = transform(x, y, pageWidth)
      const run = (node: HTMLElement, frames: Keyframe[]) => {
        const animation = node.animate(frames, {
          duration: opening ? 870 : 730, direction: opening ? 'normal' : 'reverse', fill: 'both',
        })
        animations.push(animation)
        return animation
      }
      moving.style.visibility = 'visible'
      const glide = run(moving, [
        { transform: from + (shelf.transform === 'none' ? '' : ' ' + shelf.transform), offset: 0, easing: 'cubic-bezier(.24,.75,.21,1)' },
        { transform: transform(x, y - 5, pageWidth * 1.016), offset: .49, easing: 'ease-out' },
        { transform: to, offset: .83 }, { transform: to },
      ])
      run(hinge, [
        { transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .28, easing: 'cubic-bezier(.32,.05,.18,1)' },
        { transform: single ? 'rotateY(-109deg)' : 'rotateY(-180deg)', offset: 1 },
      ])
      run(shadows, [{ opacity: .48 }, { opacity: .48, offset: .32 }, { opacity: 0, offset: .85 }, { opacity: 0 }])
      // 硬封面离开右页后再立起纸景，合书时反向播放。
      root.querySelectorAll<HTMLElement>('[data-pop-page]').forEach(page => {
        page.dataset.folding = ''
        run(page, [
          { '--pc-fold':'1', '--pc-wave':'0' },
          { '--pc-fold':'1', '--pc-wave':'0', offset:.33, easing:'ease-in' },
          { '--pc-fold':'.48', '--pc-wave':'1', offset:.60, easing:'ease-out' },
          { '--pc-fold':'0', '--pc-wave':'0', offset:.95 },
          { '--pc-fold':'0', '--pc-wave':'0' },
        ])
      })
      glide.onfinish = done
    })
    return () => {
      cancelAnimationFrame(frame)
      animations.forEach(a => a.cancel())
      window.removeEventListener('resize', done)
      window.removeEventListener('keydown', key, true)
    }
  }, [trip, width, height, single, opening, travel])

  return <div ref={overlay} className={opening ? 'journey unsealing' : 'journey'} onClick={() => travel(null)} aria-label={opening ? '打开纪念册' : '合上纪念册'}>
    <div className="journey-book" style={{ width, height, '--cloth': clothColor(album) } as CSSProperties}>
      <div className="journey-base book-shadow">
        {right ? <BookPage size={album.pageSize} page={right} side={single ? 'single' : 'right'} thickness={0} />
          : <BookCoverInside album={album} width={width} height={height} end />}
        <div className="journey-shadow" />
      </div>
      <div className="journey-hinge">
        <div className="journey-front"><BookCover album={album} showPages={false} /></div>
        {!single && <div className="journey-back book-shadow">
          {left ? <BookPage size={album.pageSize} page={left} side="left" thickness={0} />
            : <BookCoverInside album={album} width={width} height={height} />}
        </div>}
      </div>
    </div>
  </div>
}
