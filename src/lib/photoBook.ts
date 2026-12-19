import { buildPage } from '@/ai/layoutEngine'
import { PAPERS, THEMES } from '@/lib/designTokens'
import { newPageId } from '@/lib/id'
import type { AlbumTheme, Page, PhotoAsset } from '@/types/album'

/** 保留选图顺序。卷首用单张大图，后面交替用双图与四图，不跳过尾组。 */
export function composeSheets(assets: PhotoAsset[], theme: AlbumTheme, title: string): Page[] {
  const paper = THEMES[theme].paper
  const paperColor = PAPERS[paper].color
  const pages: Page[] = []
  for (let i = 0; i < assets.length;) {
    const variant = pages.length
    const group = assets.slice(i, i + (variant === 0 ? 1 : variant % 2 ? 2 : 4))
    const first = group[0]
    const location = first.location?.name
    const date = first.takenAt?.slice(0, 10)
    const label = variant === 0 ? title : location || String(variant + 1).padStart(2, '0') + '.'
    const page = buildPage(group.length === 1 ? 'hero' : group.length === 2 ? 'diptych' : 'collage', {
      photos: group.map(({ id, width, height }) => ({ photoId: id, width, height })),
      title: label.length <= 11 ? label : label.slice(0, 10) + '…',
      caption: variant === 0 ? location ?? '' : '', date, paperColor, paper, variant,
    })
    page.elements = page.elements.filter(el => el.kind !== 'text' || el.data.text.trim())
    pages.push(page)
    i += group.length
  }
  const total = Math.max(2, Math.ceil(pages.length / 2) * 2)
  while (pages.length < total) {
    pages.push({
      id: newPageId(), title: pages.length ? '留白' : '开始记录', role: 'content', elements: [],
      background: { color: paperColor, paper, vignette: 0.18 },
    })
  }
  for (let i = 0; i < total; i += 2) {
    const sheetId = 'sheet_' + pages[i].id
    pages[i].sheetId = pages[i + 1].sheetId = sheetId
    pages[i].sheetSide = 'front'
    pages[i + 1].sheetSide = 'back'
  }
  return pages
}
