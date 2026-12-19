import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Heart, Search, X } from 'lucide-react'
import { STICKER_LIBRARY, STICKER_CATEGORY_LABEL } from '@/lib/stickerLibrary'
import { themeMaterials } from '@/lib/themeMaterials'
import { THEMES } from '@/lib/designTokens'
import type { AlbumTheme } from '@/types/album'
import { StickerSvg } from '@/components/stickers/StickerSvg'
import { writePayload } from '@/components/editor/useCanvasDrop'
import { PackImage } from './PackImage'
import { MaterialDialog } from './MaterialDialog'

type Item = { id: string; group: string; name: string; tags: string }
const native = new Map(STICKER_LIBRARY.map(d => [d.id,d]))
const builtIn = STICKER_LIBRARY.map(d => ({
  id: d.id, group: '手账', name: d.name, tags: d.id + ' ' + STICKER_CATEGORY_LABEL[d.category],
}))
const categories = ['精选','收藏','全部','手账','自然','旅行','美食','表情','活动','物件','人物','符号','线稿','旗帜']
const featured = [
  'red-heart','camera-with-flash','cherry-blossom','birthday-cake','graduation-cap','sparkles','love-letter','bouquet',
  'hot-beverage','rainbow','teddy-bear','camping','sunflower','party-popper','penguin','sunrise-over-mountains',
  'butterfly','wrapped-gift','airplane','four-leaf-clover','balloon','artist-palette','crescent-moon','bicycle',
  'maple-leaf','panda','sun-with-face','strawberry','doughnut','cat-face','potted-plant','umbrella-with-rain-drops',
].map(k => 'fluent/' + k).concat(['lucide/heart','lucide/camera','lucide/flower-2','lucide/sparkles'])
let pending: Promise<Item[]> | undefined
function loadPacks() {
  pending ??= fetch('/materials/catalog.json').then(response => {
    if (!response.ok) throw new Error('Missing catalog')
    return response.json() as Promise<Item[]>
  }).catch(error => { pending = undefined; throw error })
  return pending
}
const favoriteKey = 'moments.stickers.favorites'
function readFavorites(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(favoriteKey) || '[]')
    return Array.isArray(value) ? value.filter(id => typeof id === 'string') : []
  } catch { return [] }
}

function Thumbnail({ item }: { item: Item }) {
  const def = native.get(item.id)
  if (!def) return <PackImage id={item.id} />
  return def.svgId ? <StickerSvg svgId={def.svgId} tint={def.tint} uid={'gallery-' + def.id}/> : <span>{def.glyph}</span>
}

export function StickerLibrary({ theme = 'travel', onPick, onCancel, destination, inline = false, replace = false }: {
  theme?: AlbumTheme; onPick: (id: string) => void; inline?: boolean; onCancel?: () => void; destination?: ReactNode; replace?: boolean
}) {
  const [pack, setPack] = useState<Item[]>()
  const [failed, setFailed] = useState(false)
  const [favorites, setFavorites] = useState(readFavorites)
  const [category, setCategory] = useState('精选')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const limit = inline ? 24 : 36

  useEffect(() => {
    let active = true
    if (!failed) void loadPacks().then(items => { if (active) setPack(items) }, () => { if (active) setFailed(true) })
    return () => { active = false }
  }, [failed])
  const all = useMemo(() => builtIn.concat(pack ?? []), [pack])
  const byId = useMemo(() => new Map(all.map(d => [d.id, d])), [all])
  const list = useMemo(() => {
    const pick = (ids: string[]) => ids.map(id => byId.get(id)).filter((v): v is Item => !!v)
    const q = query.trim().toLowerCase()
    if (q) {
      const parts = q.split(/\s+/)
      return all.filter(row => {
        const text = (row.name + ' ' + row.tags + ' ' + row.group).toLowerCase()
        return parts.every(part => text.includes(part))
      }).sort((a,b) => Number(b.name === q) - Number(a.name === q))
    }
    if (category === '收藏') return pick(favorites)
    if (category === '精选') {
      const ids = new Set([...themeMaterials[theme].stickers, ...featured])
      return pack ? pick([...ids].slice(0, 36)) : builtIn
    }
    if (category === '全部') return all
    return all.filter(item => item.group === category)
  }, [all, byId, pack, category, favorites, query, theme])
  const pages = Math.max(1, Math.ceil(list.length / limit))
  const current = Math.min(page, pages - 1)
  function toggle(id: string) {
    const next = favorites.includes(id) ? favorites.filter(value => value !== id) : [id, ...favorites]
    setFavorites(next)
    try { localStorage.setItem(favoriteKey, JSON.stringify(next)) } catch { /* 当前会话仍可收藏 */ }
  }
  const content = <div className={'sticker-catalog' + (inline ? ' compact-catalog' : '')}>
    <label className="mat-search"><Search size={16}/>
      <input aria-label="搜索贴纸" value={query} placeholder="搜贴纸，如 旅行、猫、爱心" onChange={event => {
        setQuery(event.target.value); setPage(0)
      }} />
      {query && <button aria-label="清空搜索" onClick={() => {setQuery('');setPage(0)}}><X size={16}/></button>}
    </label>
    <div className="mat-tabs">
      {categories.map(group => <button key={group} aria-pressed={!query && group === category}
        onClick={() => { setCategory(group); setQuery(''); setPage(0) }}>{group === '精选' ? THEMES[theme].name + group : group}</button>)}
    </div>
    {failed && <button className="mat-retry" onClick={() => setFailed(false)}>图集加载失败，点击重试</button>}
    <div className="sticker-scroll" key={current + category + query}>
      <div className="sticker-grid">
        {list.slice(current * limit, current * limit + limit).map(item => {
          const def = native.get(item.id)
          const saved = favorites.includes(item.id)
          return <div className="sticker-card" key={item.id}>
            <button type="button" title={item.name} aria-label={item.name} onClick={() => onPick(item.id)}
              draggable={inline} onDragStart={event => writePayload(event, {
                kind: 'sticker', stickerId: item.id, width: def?.width ?? 112, height: def?.height ?? 112, label: item.name,
              })}>
              <div><Thumbnail item={item}/></div>
              <small>{item.name}</small>
            </button>
            <button className="mat-favorite" type="button" aria-pressed={saved} aria-label={(saved?'取消收藏':'收藏') + item.name}
              onClick={() => toggle(item.id)}><Heart size={14} fill={saved?'currentColor':'none'} /></button>
          </div>
        })}
      </div>
      {!list.length && <p>{!pack && !failed ? '正在载入图集…' : category === '收藏' && !query ? '点贴纸右上角的爱心，把喜欢的收在这里。' : '没有找到，试试其他中英文关键词。'}</p>}
    </div>
    <div className="mat-pagination">
      <span aria-live="polite">{list.length.toLocaleString('zh-CN')} 款</span>
      {destination}
      <button disabled={!current} aria-label="上一组" onClick={() => setPage(current-1)}><ChevronLeft size={17}/></button>
      <span>{current + 1} / {pages}</span>
      <button disabled={current + 1 >= pages} aria-label="下一组" onClick={() => setPage(current+1)}><ChevronRight size={17}/></button>
    </div>
  </div>
  if (inline || !onCancel) return content
  return <MaterialDialog title={replace ? '替换贴纸' : '贴纸库'}
    subtitle={pack ? '共 ' + all.length.toLocaleString('zh-CN') + ' 款 · 点击' + (replace ? '替换' : '添加') : '手账素材'} onCancel={onCancel}>
    {content}
  </MaterialDialog>
}
