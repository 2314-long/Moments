import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { shouldTurnPage } from '@/lib/bookLayout'
import { foldAt, type FaceRole } from '@/lib/pageRelief'

type Direction = 'next' | 'prev'
type Flip = { direction: Direction; progress: number; fromIndex: number; toIndex: number }
export const FLIP_DURATION = 680
export const easeSettle = (t: number) => t * t * (3 - 2 * t)

/** 起手时缓存节点。纸板、纸雕与素材共用同一进度，反向拖动也不重启动画。 */
function bindTurn(root: HTMLElement, direction: Direction) {
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)
  const board = get('[data-progress]')
  const sheet = get('[data-turn]')
  const back = get('[data-turn-back]')
  const shine = get('[data-gloss]')
  const l = get('[data-shadow="left"]')
  const r = get('[data-shadow="right"]')
  const single = !!get('[data-single="true"]')
  const forward = direction === 'next'
  const thickness = Number(back?.dataset.turnBack ?? 0)
  const pages = Array.from(root.querySelectorAll<HTMLElement>('[data-pop-page]'), page => {
    const moving = !!page.closest('[data-turn]')
    let role: FaceRole
    if (single) role = moving ? (forward ? 'front' : 'back') : (forward ? 'destination' : 'source')
    else if (moving) role = page.closest('[data-face]')?.getAttribute('data-face') === 'back' ? 'back' : 'front'
    else role = (page.dataset.popPage === 'left') === forward ? 'source' : 'destination'
    page.dataset.folding = ''
    return { page, role }
  })
  function paint(t: number) {
    const lift = Math.sin(Math.PI * t)
    if (board) board.dataset.progress = t.toFixed(5)
    const angle = single ? -99 * (forward ? t : 1 - t) : (forward ? -180 : 180) * t
    if (sheet) sheet.style.transform = 'rotateY(' + angle + 'deg)'
    if (back) back.style.transform = 'translateZ(' + (-thickness * (1 - t)) + 'px) rotateY(180deg)'
    if (shine) {
      shine.style.opacity = String(lift)
      shine.style.transform = 'translateX(' + (forward ? 1 : -1) * (t * 110 - 55) + '%)'
    }
    if (l) l.style.opacity = String(lift * (forward ? t : 1-t))
    if (r) r.style.opacity = String(lift * (forward ? 1-t : t))
    for (const {page, role} of pages) {
      const fold = foldAt(t, role, single)
      page.style.setProperty('--pc-fold', fold.toFixed(4))
      page.style.setProperty('--pc-wave', (4 * fold * (1 - fold)).toFixed(4))
    }
  }
  function reset() {
    for (const {page} of pages) {
      delete page.dataset.folding
      page.style.removeProperty('--pc-fold')
      page.style.removeProperty('--pc-wave')
    }
  }
  return { paint, reset }
}

export function useFlipDriver(root: RefObject<HTMLDivElement>, spreadIndex: number, count: number,
  reduced: boolean, onCommit: (index: number) => void) {
  const [flip, setFlip] = useState<Flip | null>(null)
  const busyRef = useRef(false)
  const raf = useRef(0)
  const current = useRef<Flip | null>(null)
  const paint = useRef<((t: number) => void) | undefined>()
  const commit = useRef(onCommit)
  useLayoutEffect(() => { commit.current = onCommit })

  const clear = useCallback(() => {
    cancelAnimationFrame(raf.current)
    busyRef.current = false
    current.current = null
    paint.current = undefined
    setFlip(null)
  }, [])
  useLayoutEffect(() => () => cancelAnimationFrame(raf.current), [])
  useLayoutEffect(() => {
    if (!flip || !root.current || flip.progress === 1) return
    const turn = bindTurn(root.current, flip.direction)
    paint.current = turn.paint
    paint.current(current.current?.progress ?? flip.progress)
    return turn.reset
  }, [flip, root])

  const start = useCallback((direction: Direction, progress = 0) => {
    const toIndex = spreadIndex + (direction === 'next' ? 1 : -1)
    if (toIndex < 0 || toIndex >= count || busyRef.current) return false
    current.current = { direction, fromIndex: spreadIndex, toIndex, progress }
    busyRef.current = true
    setFlip({ ...current.current })
    return true
  }, [spreadIndex, count])

  const updateDrag = useCallback((progress: number) => {
    if (!current.current) return
    current.current.progress = Math.max(0, Math.min(1, progress))
    paint.current?.(current.current.progress)
  }, [])

  const play = useCallback((finish: boolean, gesture: boolean) => {
    const state = current.current
    if (!state) return
    const from = state.progress
    const distance = (finish ? 1 : 0) - from
    const duration = Math.max(130, Math.abs(distance) * (finish ? (gesture ? 520 : FLIP_DURATION) : 370))
    let first: number | undefined
    const tick = (now: number) => {
      first ??= now
      const t = Math.min(1, Math.max(0, now - first) / duration)
      const easing = gesture ? 1 - Math.pow(1 - t, 3) : easeSettle(t)
      updateDrag(from + distance * easing)
      if (t < 1) raf.current = requestAnimationFrame(tick)
      else {
        // 落平帧和提交后的静态帧使用同一棵 DOM。
        setFlip({ ...state, progress: finish ? 1 : 0 })
        raf.current = requestAnimationFrame(() => {
          clear()
          if (finish) commit.current(state.toIndex)
        })
      }
    }
    raf.current = requestAnimationFrame(tick)
  }, [clear, updateDrag])

  const animate = useCallback((direction: Direction) => {
    if (!start(direction)) return
    if (reduced) {
      const toIndex = current.current!.toIndex
      clear()
      commit.current(toIndex)
    } else play(true, false)
  }, [start, reduced, clear, play])

  const endDrag = useCallback((velocity: number, cancel: boolean) => {
    if (current.current) play(!cancel && shouldTurnPage(current.current.progress, velocity), true)
  }, [play])
  return { flip, animate, beginDrag: start, updateDrag, endDrag, busyRef, hold: start, clear }
}
