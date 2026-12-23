import type { Album, Page } from '@/types/album'

/** 旧演示册默认展示纸雕。用户明确选过的照片（包括原来的第一张）优先。 */
export function coverMode(album: Pick<Album, 'id' | 'theme' | 'coverMode' | 'coverPhotoId' | 'photoIds'>) {
  if (album.coverMode) return album.coverMode
  if (album.id === 'alb_demo_jiuzhaigou' && album.theme === 'travel' && album.coverPhotoId === 'ph_lake_01') {
    return 'illustration'
  }
  return album.coverPhotoId || album.photoIds.length ? 'photo' : 'illustration'
}

export type PageSpread = [number | null, number | null]

/** 位移量相对可见的单张纸宽度计算，速度为朝翻动方向的 CSS px/ms。 */
export function shouldTurnPage(progress: number, velocity: number): boolean {
  if (velocity < -0.45) return false
  return progress >= 0.3 || (progress >= 0.08 && velocity >= 0.48)
}

export function readerScale(width: number, height: number, page: {width: number; height: number}, single: boolean) {
  const gutter = single ? 36 : 112
  return Math.max(0.08, Math.min((width - gutter) / (page.width * (single ? 1 : 2)), (height - 16) / page.height, 1.3))
}

/** 首张纸右侧单独展开，其余纸张按「上一张背面 + 当前张正面」排列。 */
export function buildDuplexSpreads(pages: Page[]): PageSpread[] {
  if (!pages.length) return [[null, null]]

  const sheets = new Map<string, { front: number | null; back: number | null }>()
  pages.forEach((page, index) => {
    const sheetId = page.sheetId ?? `legacy_${index}`
    const sheet = sheets.get(sheetId) ?? { front: null, back: null }
    sheet[page.sheetSide ?? 'front'] = index
    sheets.set(sheetId, sheet)
  })

  const ordered = [...sheets.values()]
  const spreads: PageSpread[] = [[null, ordered[0].front]]
  for (let index = 1; index < ordered.length; index += 1) {
    spreads.push([ordered[index - 1].back, ordered[index].front])
  }
  const lastBack = ordered.at(-1)?.back ?? null
  if (lastBack !== null) spreads.push([lastBack, null])
  return spreads
}

export function pagesForSheet(pages: Page[], pageId: string): Page[] {
  const page = pages.find((item) => item.id === pageId)
  if (!page) return []
  return page.sheetId ? pages.filter((item) => item.sheetId === page.sheetId) : [page]
}

export function pageIndexAfterSheet(pages: Page[], pageId: string): number {
  const index = pages.findIndex((page) => page.id === pageId)
  if (index === -1) return pages.length
  const sheetId = pages[index].sheetId
  if (!sheetId) return index + 1
  let lastIndex = index
  for (let cursor = index + 1; cursor < pages.length; cursor += 1) {
    if (pages[cursor].sheetId === sheetId) lastIndex = cursor
  }
  return lastIndex + 1
}
