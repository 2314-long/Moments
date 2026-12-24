import { stickerTopic, type Topic } from './stickerTopics'
import type { AlbumTheme } from '@/types/album'
import { animatedPicks, isAnimatedPack, motionHighlights } from './stickerMotion'
import { themeMaterials } from './themeMaterials'
import { STICKER_CATEGORY_LABEL, STICKER_LIBRARY } from './stickerLibrary'

export const styles = ['彩色', '线稿', '手账'] as const
export const kinds = ['动态', '静态'] as const
type Style = typeof styles[number]
type Kind = typeof kinds[number]
export type Scope = '全部' | '精选' | '收藏'
export type Filters = { topic: Topic | ''; subtopic: string; style: Style | ''; kind: Kind | ''; query: string }
export const noFilters: Filters = { topic: '', subtopic: '', style: '', kind: '', query: '' }
export type CatalogEntry = { id: string; group: string; name: string; tags: string; subgroup?: string }

function indexSticker(row: CatalogEntry) {
  const { topic, subtopic } = stickerTopic(row.id, row.subgroup)
  const style: Style = row.group === '手账' ? '手账' : /^(lucide|draw)\//.test(row.id) ? '线稿' : '彩色'
  const kind: Kind = isAnimatedPack(row.id) ? '动态' : '静态'
  const search = [row.name, row.tags, row.subgroup ? '' : row.group, topic, subtopic, style, kind].join(' ').toLowerCase()
  return { id: row.id, name: row.name, topic, subtopic, style, kind, search }
}
export type StickerItem = ReturnType<typeof indexSticker>

const builtIn = STICKER_LIBRARY.map(d => indexSticker({
  id: d.id, group: '手账', name: d.name, tags: d.id + ' ' + STICKER_CATEGORY_LABEL[d.category],
}))
const featured = [
  'red-heart','camera-with-flash','cherry-blossom','birthday-cake','graduation-cap','sparkles','love-letter','bouquet',
  'hot-beverage','rainbow','teddy-bear','camping','sunflower','party-popper','penguin','sunrise-over-mountains',
  'butterfly','wrapped-gift','airplane','four-leaf-clover','balloon','artist-palette','crescent-moon','bicycle',
  'maple-leaf','panda','sun-with-face','strawberry','doughnut','cat-face','potted-plant','umbrella-with-rain-drops',
].map(k => 'fluent/' + k).concat(['lucide/heart','lucide/camera','lucide/flower-2','lucide/sparkles'])

export function makeCatalog(pack: CatalogEntry[]) {
  // 先展示不同图案，肤色变体仍可通过名称搜索和翻页找到。
  const items = builtIn.concat(pack.map(indexSticker))
    .sort((a,b) => Number(a.name.includes('肤色')) - Number(b.name.includes('肤色')))
  return new Map(items.map(item => [item.id, item]))
}

export function inScope(catalog: Map<string, StickerItem>, theme: AlbumTheme, scope: Scope, favorites: string[]) {
  const pick = (ids: string[]) => ids.flatMap(id => catalog.get(id) ?? [])
  if (scope === '收藏') return pick(favorites)
  if (scope === '精选') return pick([...animatedPicks[theme], ...themeMaterials[theme].stickers])
  // 总览交错展示不同主题、画风和类型，精选则只展示当前主题。
  const highlights = motionHighlights.flatMap((id, index) => [id, featured[index]])
  return pick([...new Set([...highlights, ...featured, ...catalog.keys()])])
}

// 每一栏的数量只受其他栏影响。例如选中“动态”后，仍能看到改选“静态”会有多少结果。
export function filterCatalog(source: StickerItem[], { query, topic, subtopic, kind, style }: Filters) {
  const q = query.trim().toLowerCase()
  const parts = q.split(/\s+/)
  const topicCounts = new Map<Topic | '', number>()
  const subtopicCounts = new Map<string, number>()
  const kindCounts = { 动态: 0, 静态: 0 }
  const styleCounts = { 彩色: 0, 线稿: 0, 手账: 0 }
  const list: StickerItem[] = []
  for (const item of source) {
    if (q && !parts.every(part => item.search.includes(part))) continue
    const sameTopic = !topic || topic === item.topic
    const sameBranch = sameTopic && (!subtopic || subtopic === item.subtopic)
    const sameKind = !kind || kind === item.kind
    const sameStyle = !style || style === item.style
    if (sameKind && sameStyle) {
      topicCounts.set(item.topic, (topicCounts.get(item.topic) ?? 0) + 1)
      topicCounts.set('', (topicCounts.get('') ?? 0) + 1)
      if (topic && sameTopic) subtopicCounts.set(item.subtopic, (subtopicCounts.get(item.subtopic) ?? 0) + 1)
      if (sameBranch) list.push(item)
    }
    if (sameBranch && sameStyle) kindCounts[item.kind]++
    if (sameBranch && sameKind) styleCounts[item.style]++
  }
  if (q) list.sort((a,b) => Number(b.name.toLowerCase() === q) - Number(a.name.toLowerCase() === q))
  return { list, topicCounts, subtopicCounts, kindCounts, styleCounts }
}
