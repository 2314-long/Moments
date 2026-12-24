import type { Page, Album } from '@/types/album'
import { boundsOf, rectsIntersect } from './geometry'
import { measuredTextHeight } from './textLayout'

export type FaceRole = 'front' | 'back' | 'source' | 'destination'

// 0 为立起，1 为收平。两个方向共用一条折线，拖回原处无须倒播一次新的动画。
export function foldAt(progress: number, role: FaceRole, single = false) {
  const smooth = (v: number) => {
    const t = Math.max(0, Math.min(1, v))
    return t * t * (3 - 2 * t)
  }
  const duration = single ? .88 : .48
  switch (role) {
    case 'front': return smooth(progress / duration)
    case 'back': return smooth((1 - progress) / duration)
    case 'source': return smooth((progress - .15) / .8)
    case 'destination': return smooth((.85 - progress) / .8)
  }
}

export type ReliefSlot = { x: number; y: number; width: number; height: number }

/** 只用印刷内容之外的留白。照片和题字沿用保存的坐标，纸景不写入素材列表。 */
export function planRelief(page: Page, size: Album['pageSize'], index: number) {
  const { width: w, height: h } = size
  const occupied = page.elements.filter(e => e.opacity > 0).map(e => {
    const height = e.kind === 'text' || e.kind === 'art-text'
      ? Math.max(measuredTextHeight(e), e.height) : e.height
    const box = boundsOf({ x: e.x, y: e.y, width: e.width, height }, e.rotation)
    const pad = w * .018
    return { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2 }
  })
  const clear = (slot: ReliefSlot) => !occupied.some(box => rectsIntersect(box, 0, slot, 0))
  const bottom = Math.max(0, ...occupied.map(r => r.y + r.height))
  const band = Math.max(0, Math.min(h * .29, h - bottom))
  function fit(right: boolean, top: boolean, max: number) {
    for (let f = max; f >= .115; f -= .025) {
      const width = w * f
      const height = top ? width * .65 : width
      const margin = w * (top ? .045 : .018)
      const slot = {
        x: right ? w - width - margin : margin,
        y: top ? margin : h - height - band * .13,
        width, height,
      }
      if (clear(slot)) return slot
    }
  }
  const right = index % 2 === 0
  const corners = [fit(right, false, .47), fit(!right, false, .47)]
  if ((corners[0]?.width ?? 0) < (corners[1]?.width ?? 0) * .78) corners.reverse()
  const main = corners[0]
  const other = corners[1]
  const second = other && fit(other.x > w/2, false, .32)
  const accent = fit(right, true, .32)
  return { band, main, second, accent }
}
