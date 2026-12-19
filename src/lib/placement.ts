import { boundsOf } from './geometry'
import type { Rect, Size, Vec2 } from './geometry'

/** 在安全边距内寻找空白位置。没有整块留白时，优先选重叠面积最小的位置。 */
export function freePosition(item: Rect, page: Size, occupied: Array<Rect & { rotation: number }>): Vec2 {
  const boxes = occupied.map(el => boundsOf(el, el.rotation))
  const availableX = Math.max(0, page.width - item.width)
  const availableY = Math.max(0, page.height - item.height)
  const padX = Math.min(44, availableX / 2)
  const padY = Math.min(44, availableY / 2)
  const clampX = (x: number) => Math.max(padX, Math.min(availableX - padX, x))
  const clampY = (y: number) => Math.max(padY, Math.min(availableY - padY, y))
  let best = { x: clampX(item.x), y: clampY(item.y) }
  let score = Infinity
  const test = (x: number, y: number) => {
    let overlap = 0
    for (const box of boxes) {
      const w = Math.min(x + item.width, box.x + box.width + 16) - Math.max(x, box.x - 16)
      const h = Math.min(y + item.height, box.y + box.height + 16) - Math.max(y, box.y - 16)
      if (w > 0 && h > 0) overlap += w * h
    }
    const cost = overlap + 0.01 * Math.hypot(x - item.x, y - item.y)
    if (cost < score) { score = cost; best = { x, y } }
  }
  test(best.x, best.y)
  if (score === 0) return best
  for (let y = padY; y <= availableY - padY + 24; y += 24) {
    for (let x = padX; x <= availableX - padX + 24; x += 24) test(clampX(x), clampY(y))
  }
  return best
}
