import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Layers, Maximize2, Minimize2 } from 'lucide-react'
import { ReliefContext } from '@/components/book/PageRelief'
import type { Album, Page } from '@/types/album'
import { BOOK_GAP, BookSpread, type FlipVisual } from '@/components/book/BookSpread'
import { BookPage } from '@/components/book/BookPage'
import { BookCoverInside, clothColor } from '@/components/album/BookCover'
import { useBookOpening } from '@/components/transition/BookOpeningTransition'
import { AlbumElementView } from '@/components/elements/AlbumElementView'
import { celebrateSticker } from '@/components/materials/StickerMotion'
import { resolveAssetUrl } from '@/storage/assetResolver'
import { usePhotoStore } from '@/store/photoStore'
import { buildDuplexSpreads, readerScale, type PageSpread } from '@/lib/bookLayout'
import { measuredTextHeight } from '@/lib/textLayout'
import { easeSettle, FLIP_DURATION, useFlipDriver } from './useFlipDriver'

export interface ReaderProps {
  album: Album
  paused?: boolean
  /** 初始页索引 */
  initialIndex?: number
  onIndexChange?: (index: number) => void
  /** Select a page after a structural edit; optionally animate forward to it. */
  navigationRequest?: { token: number; pageId: string; turn?: boolean }
  onMoveTextElement?: (elementId: string, x: number, y: number, pageId: string) => void
  /** 阅读页内调整照片大小（保持照片原有比例） */
  onResizePhotoElement?: (elementId: string, width: number, height: number, pageId: string) => void
  /** 双击 / 点「编辑」时打开文字编辑 */
  onEditTextElement?: (elementId: string) => void
  /** 点「删除」或按 Delete / Backspace 时删除文字 */
  onDeleteElement?: (elementId: string) => void
  /** 点击某一页，把它设为「新内容落到哪一页」的目标 */
  onPickPage?: (pageId: string) => void
  /** 当前跨页左右两页的 id（翻页落定后回调），供外层决定新内容放哪一页 */
  onSpreadChange?: (pageIds: [string | null, string | null]) => void
}
/** 焦点在输入框里（或弹窗里）时，阅读器不应抢键盘：否则空格会翻页而不是打字 */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable ||
    Boolean(target.closest('[role="dialog"]'))
  )
}


function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const change = () => setMatches(media.matches)
    change()
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [query])
  return matches
}

function buildLegacySpreads(pages: Page[]): Array<[number | null, number | null]> {
  if (!pages.length) return [[null, null]]
  const spreads: Array<[number | null, number | null]> = []
  spreads.push([null, 0])
  const cursor = 1
  for (let index = cursor; index < pages.length; index += 2) {
    spreads.push([index, pages[index + 1] === undefined ? null : index + 1])
  }
  return spreads
}


function useNearbyPhotos(pages: Page[], spreads: PageSpread[], index: number) {
  const assets = usePhotoStore(s => s.byId)
  useEffect(() => {
    let active = true
    const ids = new Set<string>()
    for (const n of [index, index + 1, index - 1]) {
      for (const p of spreads[n] ?? []) {
        if (p === null) continue
        for (const element of pages[p].elements) {
          if (element.kind === 'photo') ids.add(element.data.photoId)
        }
      }
    }
    const buffer: HTMLImageElement[] = []
    for (const id of ids) {
      if (!assets[id]) continue
      void resolveAssetUrl(assets[id]).then(url => {
        if (!active || !url) return
        const img = new Image()
        img.decoding = 'async'
        img.src = url
        buffer.push(img)
        void img.decode().catch(() => {})
      })
    }
    return () => { active = false; buffer.length = 0 }
  }, [assets, pages, spreads, index])
}

export function Reader({
  album, initialIndex = 0, onIndexChange, paused = false, navigationRequest,
  onMoveTextElement, onResizePhotoElement, onEditTextElement,
  onDeleteElement, onPickPage, onSpreadChange,
}: ReaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const { opening, paperCuts, setPaperCuts } = useBookOpening()
  const single = useMedia('(max-width: 700px)')
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const spreads = useMemo<PageSpread[]>(() => {
    if (single) return album.pages.map((_, i) => [i, null])
    return album.pageLayout === 'duplex' ? buildDuplexSpreads(album.pages) : buildLegacySpreads(album.pages)
  }, [single, album.pages, album.pageLayout])
  const [pageIndex, setPageIndex] = useState(initialIndex)
  const spreadIndex = Math.max(0, spreads.findIndex(pair => pair.includes(pageIndex)))
  const [zoomed, setZoomed] = useState(false)
  const [scale, setScale] = useState(.6)
  const size = album.pageSize
  const commit = useCallback((index: number) => {
    const pair = spreads[index]
    if (!pair) return
    const page = pair[1] ?? pair[0] ?? 0
    setPageIndex(page)
    onIndexChange?.(page)
  }, [onIndexChange, spreads])
  const { flip, animate, beginDrag, updateDrag, endDrag, busyRef, hold, clear } =
    useFlipDriver(rootRef, spreadIndex, spreads.length, reducedMotion, commit)
  const blocked = opening || paused || zoomed
  // 直达内页、重新开启纸雕时也能看见展开过程。接手拖动时立刻让出控制权。
  const turnWasActive = useRef(false)
  useLayoutEffect(() => {
    const justLanded = turnWasActive.current
    turnWasActive.current = opening || !!flip
    if (opening || flip || justLanded || !paperCuts || reducedMotion) return
    const animations: Animation[] = []
    rootRef.current?.querySelectorAll<HTMLElement>('.relief-scene').forEach(scene => {
      if (scene.animate) animations.push(scene.animate([
        { '--pc-fold': '1' }, { '--pc-fold': '0' },
      ], { duration: 680, easing: 'cubic-bezier(.28,.06,.22,1)' }))
    })
    return () => animations.forEach(animation => animation.cancel())
  }, [opening, flip, paperCuts, reducedMotion])
  // 印章在封面落稳后盖下。翻回同一页时保留原本的静态排版。
  const wasOpening = useRef(false)
  useLayoutEffect(() => {
    const landed = wasOpening.current && !opening
    wasOpening.current = opening
    if (!landed || reducedMotion) return
    const marks = rootRef.current?.querySelectorAll<HTMLElement>('[data-paper-kind="stamp"] > *')
    marks?.forEach(mark => mark.animate?.([
      { opacity: 0, scale: '1.46', rotate: '-12deg', filter: 'blur(6px)' },
      { opacity: 1, scale: '.94', rotate: '1deg', filter: 'blur(0)', offset: .53 },
      { opacity: .9, scale: '1.035', rotate: '0deg', offset: .77 },
      { opacity: 1, scale: '1', rotate: '0deg' },
    ], { duration: 360, easing: 'ease-out' }))
  }, [opening, reducedMotion])
  useNearbyPhotos(album.pages, spreads, spreadIndex)
  useLayoutEffect(() => {
    const view = frame.current!
    const measure = () => setScale(readerScale(view.clientWidth, view.clientHeight, size, single))
    const observer = new ResizeObserver(measure)
    measure()
    observer.observe(view)
    return () => observer.disconnect()
  }, [size.width, size.height, single])
  useLayoutEffect(() => { clear() }, [single, clear])
  const previousNavigationToken = useRef(navigationRequest?.token)
  useEffect(() => {
    if (!navigationRequest || previousNavigationToken.current === navigationRequest.token) return
    previousNavigationToken.current = navigationRequest.token
    setZoomed(false)
    const p = album.pages.findIndex(page => page.id === navigationRequest.pageId)
    const target = spreads.findIndex(pair => pair.includes(p))
    if (p < 0 || target < 0) return
    if (navigationRequest.turn && target === spreadIndex + 1 && !busyRef.current) animate('next')
    else { clear(); setPageIndex(p); onIndexChange?.(p) }
  }, [album.pages, animate, navigationRequest, onIndexChange, spreadIndex, spreads, busyRef, clear])

  const total = spreads.length
  const spread = spreads[spreadIndex] ?? [null, null]
  const getPage = (index: number | null) => index === null ? null : album.pages[index] ?? null
  const left = getPage(spread[0])
  const right = getPage(spread[1])
  useLayoutEffect(() => {
    onSpreadChange?.([left?.id ?? null, right?.id ?? null])
  }, [onSpreadChange, left?.id, right?.id])
  const displayed = spread[0] !== null && spread[1] !== null
    ? (spread[0] + 1) + ' – ' + (spread[1] + 1) : String((spread[0] ?? spread[1] ?? 0) + 1)

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || isTypingTarget(event.target)) return
      if (event.key === 'Escape') setZoomed(false)
      if (blocked || (event.key === ' ' && event.target instanceof HTMLButtonElement)) return
      const dir = ['ArrowRight',' ','PageDown'].includes(event.key) ? 'next'
        : ['ArrowLeft','PageUp'].includes(event.key) ? 'prev' : null
      if (dir) { event.preventDefault(); animate(dir) }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [animate, blocked])

  const wheelLock = useRef(0)
  const gesture = useRef<{
    pointer: number; x: number; y: number; lastX: number; time: number; width: number
    direction: number; speed: number; pageId?: string; sticker?: HTMLElement
  } | null>(null)

  function startTurn(e: React.PointerEvent<HTMLDivElement>) {
    if (blocked || busyRef.current || !e.isPrimary || e.button !== 0) return
    if ((e.target as Element).closest('button,[data-text-move]')) return
    const p = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-reader-page]')).find(node => {
      const box = node.getBoundingClientRect()
      return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom
    })
    const sticker = !reducedMotion && !onMoveTextElement
      ? (e.target as Element).closest<HTMLElement>('[data-live-sticker]') : null
    gesture.current = { pointer:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp, sticker: sticker ?? undefined,
      lastX:e.clientX, direction:0, width:size.width * scale, speed:0, pageId:p?.dataset.readerPage }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function moveTurn(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const dx = g.x - e.clientX
    if (!g.direction) {
      if (Math.abs(dx) < 7) return
      const dir = dx > 0 ? 'next' : 'prev'
      if (Math.abs(e.clientY - g.y) > Math.abs(dx)) { gesture.current = null; return }
      if (reducedMotion) {
        if (Math.abs(dx) > 36) { animate(dir); gesture.current = null }
        return
      }
      if (!beginDrag(dir)) { gesture.current = null; return }
      g.direction = Math.sign(dx)
    }
    const dt = e.timeStamp - g.time
    if (dt > 0 && e.clientX !== g.lastX) {
      g.speed = (g.lastX - e.clientX) * g.direction / dt
      g.time = e.timeStamp
      g.lastX = e.clientX
    }
    updateDrag(dx * g.direction / g.width)
  }

  function finishTurn(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const cancelled = e.type !== 'pointerup'
    if (!cancelled) moveTurn(e)
    gesture.current = null
    if (g.direction) endDrag(e.timeStamp - g.time > 85 ? 0 : g.speed, cancelled)
    else if (!cancelled && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7) {
      if (g.sticker) celebrateSticker(g.sticker)
      else if (g.pageId && onMoveTextElement) onPickPage?.(g.pageId)
      else if (!onMoveTextElement) animate(e.clientX > e.currentTarget.getBoundingClientRect().left + e.currentTarget.clientWidth / 2 ? 'next' : 'prev')
    }
  }

  /* ---------------------------------------------------------- 拖拽定格（开发期） */

  /**
   * 开发期调试钩子。
   *
   *  - `?flip=next&hold=0.5`：把纸板**定格**在指定进度。用来验证单帧几何
   *    （3D 有没有被拍平、纸板正反面朝向、镜像等）。
   *  - `?sampleAt=24`：按 `easeSettle(N / 总帧数)` 把纸板定格在「真实动画
   *    第 N 帧应当处于的进度」。注意它同样是**定格**，不播放动画，
   *    因此验证的是单帧归属，不是真实时序。
   *
   * 用 useLayoutEffect 保证在浏览器绘制之前写入角度，截图才能抓到目标帧。
   */
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)

    /**
     * 注意：这里必须显式判断 `!== null`，不能直接 `Number(params.get(...))`。
     *
     * `URLSearchParams.get()` 在参数缺失时返回 **null**，而 `Number(null)` 是 **0**、
     * `Number.isFinite(0)` 又是 **true** —— 于是「参数不存在」会被误判成
     * 「参数是 0」，导致**每次打开阅读器都挂上一次进度为 0 的隐形翻页**：
     * `flipping` 恒为 true（左右翻页按钮被禁用），纸叶也一直挂在纸上。
     * 这个坑很隐蔽，因为进度 0 的画面看起来和静止态一模一样。
     */
    const readNumber = (key: string): number | null => {
      const raw = params.get(key)
      if (raw === null) return null
      const value = Number(raw)
      return Number.isFinite(value) ? value : null
    }

    // 定格模式：?flip=next&hold=0.5
    const direction = params.get('flip')
    if (direction === 'next' || direction === 'prev') {
      const value = readNumber('hold')
      if (value !== null) hold(direction, value)
      return
    }

    // 真实动画采样模式：?sampleAt=24
    const sampleAt = readNumber('sampleAt')
    if (sampleAt !== null) {
      // 与 animate() 的时间线保持一致：第 N 帧 ≈ t = N / totalFrames
      const totalFrames = Math.max(1, Math.round((FLIP_DURATION / 1000) * 60))
      const t = Math.min(1, sampleAt / totalFrames)
      hold('next', easeSettle(t))
    }
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const from = spreads[flip?.fromIndex ?? spreadIndex] ?? spread
  const to = spreads[flip?.toIndex ?? spreadIndex] ?? spread
  const forward = flip?.direction === 'next'
  const visual: FlipVisual | null = flip ? {
    ...flip,
    leafFront: getPage(forward ? from[1] : from[0]),
    leafBack: getPage(forward ? to[0] : to[1]),
    underLeft: getPage(forward ? from[0] : to[0]),
    underRight: getPage(forward ? to[1] : from[1]),
    landedLeft: getPage(to[0]), landedRight: getPage(to[1]),
  } : null
  const settled = flip?.progress === 1
  const base = !flip ? left : getPage((settled || forward ? to : from)[0])
  const sheet = !flip || settled ? null : getPage((forward ? from : to)[0])
  const ratio = zoomed ? scale * 1.75 : scale
  const width = single ? size.width : size.width * 2 + BOOK_GAP
  return (
    <div className="reading" ref={rootRef} onWheel={event => {
      if (blocked || busyRef.current || event.ctrlKey) return
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      const time = event.timeStamp
      if (Math.abs(delta) < (event.deltaMode ? 1 : 12) || time < wheelLock.current) return
      wheelLock.current = time + 750
      animate(delta > 0 ? 'next' : 'prev')
    }}>
      <div className={zoomed ? 'book-view zoomed' : 'book-view'} ref={frame}
        onPointerDown={startTurn} onPointerMove={moveTurn}
        onPointerUp={finishTurn} onPointerCancel={finishTurn} onLostPointerCapture={finishTurn}>
        <div data-book-frame="" data-single={single} className="book-shadow"
          style={{ width: width * ratio, height: size.height * ratio, '--cloth': clothColor(album) } as CSSProperties}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width, height: size.height, transform: 'scale(' + ratio + ')' }}>
            <ReliefContext.Provider value={paperCuts ? album : null}>
            {single ? (
              <div className="single-sheet" data-progress={flip?.progress ?? 0}>
                {base && <BookPage page={base} size={size} side="single" thickness={0} />}
                {sheet && <>
                  <div data-shadow="right" />
                  <div data-turn="">
                    <BookPage page={sheet} size={size} side="single" thickness={0} />
                    <div className="gloss-mask"><div data-gloss="" /></div>
                  </div>
                </>}
              </div>
            ) : (
              <BookSpread size={size} left={left} right={right} flip={visual}
                emptySlot={side => <BookCoverInside end={side === 'right'} album={album} width={size.width} height={size.height} />} />
            )}
            </ReliefContext.Provider>
            {onMoveTextElement && !flip && !blocked && (
              <TextMoveOverlays pages={[left, right]} pageWidth={size.width} pageHeight={size.height}
                interactive scale={ratio} onMove={onMoveTextElement} onEdit={onEditTextElement}
                onResizePhoto={onResizePhotoElement} onDelete={onDeleteElement} />
            )}
          </div>
        </div>
      </div>
      <div className="reader-pager">
        <button className="circle-action" aria-label="上一页" disabled={!!flip || blocked || spreadIndex <= 0}
          onClick={() => animate('prev')}><ChevronLeft size={19} /></button>
        <span aria-live="polite">{displayed} <small>/ {album.pages.length}</small></span>
        <button className="circle-action" aria-label="下一页" disabled={!!flip || blocked || spreadIndex >= total - 1}
          onClick={() => animate('next')}><ChevronRight size={19} /></button>
        <button className="circle-action paper-toggle" disabled={!!flip || opening || paused}
          title={paperCuts ? '隐藏纸雕，查看原稿' : '展开立体纸雕'} aria-label="立体纸雕" aria-pressed={paperCuts}
          onClick={() => setPaperCuts(!paperCuts)}><Layers size={17}/></button>
        <button className="circle-action reader-zoom" disabled={!!flip || opening || paused} aria-label={zoomed ? '还原大小' : '放大阅读'}
          onClick={() => setZoomed(v => !v)}>{zoomed ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
      </div>
    </div>
  )
}

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max)

/**
 * 阅读页上的文字交互层：单击选中、按住拖动（可跨页）、双击编辑、Delete 删除。
 *
 * 之前这一层只有「拖动」：没有选中态、没有编辑 / 删除入口，而底层的
 * BookSpread 是纯渲染，于是文字一旦放上页面就只能挪、不能改也删不掉。
 *
 * ── 为什么「拖到另一边就不见了」──────────────────────────────
 * 元素的坐标是**所在页的本地坐标**（0..720）。拖到另一页时 x 会变成
 * 720 以上，而纸面是 `overflow: hidden`：松手后数据还留在原页，
 * 只是位置在纸外，于是被裁掉，看不见也点不到了。
 *
 * 现在的做法：
 *  - 拖动中按**指针落在哪张纸**来决定画在哪一页，并把元素夹在纸面之内；
 *  - 松手时如果换了页，把元素真正搬到那一页（坐标已经是那一页的本地坐标）；
 *  - 拖动过程中不改数据 —— 一改，页面数组变化会让正在拖的 DOM 被卸载重建，
 *    拖动就断了。拖动中的预览由这一层自己画（同步显示原内容）。
 */
function TextMoveOverlays({
  pages,
  pageWidth,
  pageHeight,
  scale,
  interactive,
  onMove,
  onEdit,
  onDelete,
  onResizePhoto,
}: {
  pages: [Page | null, Page | null]
  pageWidth: number
  pageHeight: number
  scale: number
  interactive: boolean
  onMove: (elementId: string, x: number, y: number, pageId: string) => void
  onEdit?: (elementId: string) => void
  onDelete?: (elementId: string) => void
  onResizePhoto?: (elementId: string, width: number, height: number, pageId: string) => void
}) {
  type DragState = {
    id: string
    /** 起始页（0 = 左，1 = 右） */
    fromIndex: number
    /** 按下时指针相对元素左上角的**页面坐标**偏移，拖动全程不变 */
    grabX: number
    grabY: number
    startX: number
    startY: number
    startClientX: number
    startClientY: number
    width: number
    height: number
    /** 当前画在哪一页 */
    toIndex: number
    /** 在 toIndex 那一页里的本地坐标 */
    x: number
    y: number
    moved: boolean
  }

  const [drag, setDrag] = useState<DragState | null>(null)
  type ResizeState = {
    id: string
    pageIndex: number
    startClientX: number
    startClientY: number
    startWidth: number
    startHeight: number
    width: number
    height: number
  }
  const [resize, setResize] = useState<ResizeState | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const resizeRef = useRef<ResizeState | null>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  /** 两张纸各自的容器节点：用真实的屏幕矩形判断指针落在哪一页 */
  const pageNodes = useRef<Array<HTMLDivElement | null>>([null, null])

  // 选中的文字若已被删除 / 翻页后不在当前跨页，自动取消选中
  const visibleIds = pages.flatMap((page) => page?.elements.map((element) => element.id) ?? [])
  const selectedVisible = selectedId !== null && visibleIds.includes(selectedId)
  useEffect(() => {
    if (selectedId && !selectedVisible) setSelectedId(null)
  }, [selectedId, selectedVisible])
  useEffect(() => {
    if (!interactive) setSelectedId(null)
  }, [interactive])

  useEffect(() => {
    /** 指针落在哪张纸上；两张都没命中（书外 / 封面板）时返回 null */
    const hitPage = (clientX: number, clientY: number): { index: number; box: DOMRect } | null => {
      for (let index = 0; index < 2; index += 1) {
        const node = pageNodes.current[index]
        if (!node || !pages[index]) continue
        const box = node.getBoundingClientRect()
        if (clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom) {
          return { index, box }
        }
      }
      return null
    }

    const onPointerMove = (event: PointerEvent) => {
      const active = dragRef.current
      if (!active) return
      // 小于 3 屏幕 px 视为点击，不产生移动（否则每次单击 / 双击都会写一次存档）
      if (!active.moved && Math.hypot(event.clientX - active.startClientX, event.clientY - active.startClientY) < 3) return

      // 指针在书外时，继续按上一次所在的那一页换算（元素会贴在纸边上）
      const hit = hitPage(event.clientX, event.clientY)
      const index = hit?.index ?? active.toIndex
      const box = hit?.box ?? pageNodes.current[index]?.getBoundingClientRect()
      if (!box) return
      const localX = (event.clientX - box.left) / scale - active.grabX
      const localY = (event.clientY - box.top) / scale - active.grabY
      const next: DragState = {
        ...active,
        moved: true,
        toIndex: index,
        // 夹在纸面之内：纸面 overflow:hidden，出界的部分会被裁掉
        x: clamp(localX, 0, Math.max(0, pageWidth - active.width)),
        y: clamp(localY, 0, Math.max(0, pageHeight - active.height)),
      }
      dragRef.current = next
      setDrag(next)
    }

    const onPointerUp = () => {
      const active = dragRef.current
      dragRef.current = null
      if (!active) return
      setDrag(null)
      if (!active.moved) return
      const target = pages[active.toIndex] ?? pages[active.fromIndex]
      if (!target) return
      const samePlace = active.toIndex === active.fromIndex && active.x === active.startX && active.y === active.startY
      if (!samePlace) onMove(active.id, active.x, active.y, target.id)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [onMove, pageHeight, pageWidth, pages, scale])

  // 照片缩放：右下角手柄只按宽度变化，按原始比例同步高度。
  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const active = resizeRef.current
      if (!active) return
      const element = pages[active.pageIndex]?.elements.find(item => item.id === active.id)
      if (!element) return
      const aspect = active.startHeight / active.startWidth
      const max = Math.min(pageWidth - element.x, (pageHeight - element.y) / aspect)
      const width = clamp(active.startWidth + (event.clientX - active.startClientX) / scale, 48, Math.max(48, max))
      const height = width * aspect
      const next = { ...active, width, height }
      resizeRef.current = next
      setResize(next)
    }
    const onPointerUp = () => {
      const active = resizeRef.current
      resizeRef.current = null
      setResize(null)
      if (!active) return
      const page = pages[active.pageIndex]
      if (page && (active.width !== active.startWidth || active.height !== active.startHeight)) {
        onResizePhoto?.(active.id, active.width, active.height, page.id)
      }
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [onResizePhoto, pages, scale, pageWidth, pageHeight])

  // 点在文字层之外 → 取消选中
  useEffect(() => {
    if (!selectedId) return
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest('[data-text-move]')) return
      setSelectedId(null)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [selectedId])

  // Delete / Backspace 删除，Enter 编辑，Esc 取消选中
  useEffect(() => {
    if (!selectedId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return
      if ((event.key === 'Delete' || event.key === 'Backspace') && onDelete) {
        event.preventDefault()
        onDelete(selectedId)
        setSelectedId(null)
      } else if (event.key === 'Enter' && onEdit) {
        event.preventDefault()
        onEdit(selectedId)
      } else if (event.key === 'Escape') {
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onDelete, onEdit, selectedId])

  const movingId = drag?.moved ? drag.id : resize?.id
  const moving = movingId ? pages[drag?.fromIndex ?? resize?.pageIndex ?? 0]?.elements.find(e => e.id === movingId) : undefined
  useLayoutEffect(() => {
    if (!movingId || !interactive) return
    const nodes = layerRef.current?.parentElement?.querySelectorAll<HTMLElement>('[data-paper-element]')
    const original = Array.from(nodes ?? []).find(n => n.dataset.paperElement === movingId)
    if (!original) return
    original.style.visibility = 'hidden'
    return () => { original.style.visibility = '' }
  }, [interactive, movingId])

  if (!interactive) return null

  const inverse = 1 / Math.max(0.05, scale)
  const crossing = drag && drag.moved && drag.toIndex !== drag.fromIndex ? drag : null

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0" style={{ zIndex: 60 }}>
      {moving && (
        <div className="absolute" style={{
          left: (drag?.x ?? moving.x) + (drag?.toIndex ?? resize?.pageIndex ?? 0) * (pageWidth + BOOK_GAP),
          top: drag?.y ?? moving.y, width: resize?.width ?? moving.width,
          height: resize?.height ?? drag?.height ?? moving.height, opacity: moving.opacity,
          transform: 'rotate(' + moving.rotation + 'deg)', filter: 'drop-shadow(0 9px 9px #36210730)',
        }}>
          <AlbumElementView element={moving} />
        </div>
      )}
      {pages.map((page, pageNumber) => (
        <div
          key={page?.id ?? `empty-${pageNumber}`}
          ref={(node) => {
            pageNodes.current[pageNumber] = node
          }}
          data-reader-page={page?.id}
          className="absolute top-0"
          style={{ left: pageNumber === 0 ? 0 : pageWidth + BOOK_GAP, width: pageWidth, height: pageHeight }}
        >
          {page?.elements.filter((element) => !element.locked && (element.kind === 'text' || element.kind === 'art-text' || element.kind === 'photo' || element.kind === 'sticker')).map((element) => {
            // 旧存档可能是在修复前写入的，height 仍只包含第一行。
            // 交互层在读取时按真实宽度补测，确保已有文字无需重新编辑也能被完整选中。
            const contentHeight = element.kind === 'text' || element.kind === 'art-text'
              ? Math.max(element.height, measuredTextHeight(element))
              : element.height
            const resizing = resize?.id === element.id
            const width = resizing ? resize.width : element.width
            const height = resizing ? resize.height : contentHeight
            const dragging = drag?.id === element.id && drag.moved
            // 被拖到另一页时，原位只留一个淡淡的影子，真正的预览画在目标页上
            const leftBehind = dragging && crossing !== null
            const x = dragging && !leftBehind ? drag.x : element.x
            const y = dragging && !leftBehind ? drag.y : element.y
            const selected = selectedId === element.id
            return (
              <div key={element.id}>
                <div
                  className={`pointer-events-auto group absolute cursor-move rounded-sm border ${
                    leftBehind
                      ? 'border-dashed border-clay-500/40'
                      : selected
                        ? 'border-clay-400 bg-clay-500/5'
                        : 'border-transparent hover:border-clay-500/80 hover:bg-clay-500/5'
                  }`}
                  data-text-move=""
                  title="单击选中 · 拖动移动（可拖到另一页） · 双击编辑 · Delete 删除"
                  style={{ left: x, top: y, width, height, transform: `rotate(${element.rotation}deg)`, touchAction: 'none', borderWidth: 1.5 * inverse }}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return
                    event.preventDefault()
                    event.stopPropagation()
                    setSelectedId(element.id)
                    const box = pageNodes.current[pageNumber]?.getBoundingClientRect()
                    const pointerX = box ? (event.clientX - box.left) / scale : element.x
                    const pointerY = box ? (event.clientY - box.top) / scale : element.y
                    const state: DragState = {
                      id: element.id,
                      fromIndex: pageNumber,
                      toIndex: pageNumber,
                      grabX: pointerX - element.x,
                      grabY: pointerY - element.y,
                      startX: element.x,
                      startY: element.y,
                      startClientX: event.clientX,
                      startClientY: event.clientY,
                      width,
                      height,
                      x: element.x,
                      y: element.y,
                      moved: false,
                    }
                    dragRef.current = state
                    setDrag(state)
                  }}
                  onDoubleClick={(event) => {
                    event.stopPropagation()
                    onEdit?.(element.id)
                  }}
                />

                {selected && (element.kind === 'photo' || element.kind === 'sticker') && !dragging && (
                  <div
                    className="pointer-events-auto absolute rounded-sm border border-clay-500 bg-white shadow"
                    data-text-move=""
                    title="拖动以缩放"
                    style={{
                      left: x + width,
                      top: y + height,
                      width: 16 * inverse,
                      height: 16 * inverse,
                      touchAction: 'none',
                      transform: `translate(-50%, -50%) rotate(${-element.rotation}deg)`,
                      cursor: 'nwse-resize',
                    }}
                    onPointerDown={(event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      const state: ResizeState = {
                        id: element.id,
                        pageIndex: pageNumber,
                        startClientX: event.clientX,
                        startClientY: event.clientY,
                        startWidth: element.width,
                        startHeight: element.height,
                        width: element.width,
                        height: element.height,
                      }
                      resizeRef.current = state
                      setResize(state)
                    }}
                  />
                )}

                {/* 选中后的小工具条：固定屏幕尺寸，不随文字旋转 */}
                {selected && !dragging && (onEdit || onDelete) && (
                  <div
                    className="pointer-events-auto absolute flex items-center gap-1 whitespace-nowrap rounded-full border border-white/10 bg-ink-850/95 p-1 shadow-xl"
                    data-text-move=""
                    style={{
                      left: x + width / 2,
                      top: y,
                      transform: `translate(-50%, calc(-100% - ${10 * inverse}px)) scale(${inverse})`,
                      transformOrigin: 'bottom center',
                    }}
                    onPointerDown={(event) => event.stopPropagation()}
                  >
                    {onEdit && (
                      <button
                        className="rounded-full px-3 py-1 text-xs text-ink-100 transition-colors hover:bg-white/10"
                        onClick={() => onEdit(element.id)}
                      >
                        编辑
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="rounded-full px-3 py-1 text-xs text-[#ffb297] transition-colors hover:bg-clay-500/20"
                        onClick={() => {
                          onDelete(element.id)
                          setSelectedId(null)
                        }}
                      >
                        删除
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          {/* 跨页拖动的落点预览：画在目标页上 */}
          {crossing && crossing.toIndex === pageNumber && (
            <>
              <div
                className="absolute rounded-sm border-dashed border-clay-400 bg-clay-500/10"
                style={{
                  left: crossing.x,
                  top: crossing.y,
                  width: crossing.width,
                  height: crossing.height,
                  borderWidth: 1.5 * inverse,
                }}
              />
              <div
                className="absolute whitespace-nowrap rounded-full bg-clay-600/95 px-2.5 py-1 text-[11px] text-white shadow-lg"
                style={{
                  left: crossing.x,
                  top: crossing.y,
                  transform: `translateY(calc(-100% - ${6 * inverse}px)) scale(${inverse})`,
                  transformOrigin: 'bottom left',
                }}
              >
                松开即移到{pageNumber === 0 ? '左' : '右'}页
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
