import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  BookHeart, ChevronLeft, ChevronRight, CloudSun, Coffee, Compass, Flag, Hand, Heart,
  LampDesk, LayoutGrid, Leaf, Library, NotebookPen, PartyPopper, Pause, Play, Search, Smile, Sparkles, X,
} from 'lucide-react'
import {
  filterCatalog, inScope, kinds, makeCatalog, noFilters, styles,
  type CatalogEntry, type Filters, type Scope, type StickerItem,
} from '@/lib/stickerCatalog'
import { topics, topicTree } from '@/lib/stickerTopics'
import { motionChoices, motionNames, type StickerMotion } from '@/lib/stickerMotion'
import { MotionFrame } from './StickerMotion'
import { useReducedMotion } from './AnimatedImage'
import { AlbumElementView } from '@/components/elements/AlbumElementView'
import { STICKER_LIBRARY } from '@/lib/stickerLibrary'
import { THEMES } from '@/lib/designTokens'
import type { AlbumTheme, StickerElement } from '@/types/album'
import { StickerSvg } from '@/components/stickers/StickerSvg'
import { writePayload } from '@/components/editor/useCanvasDrop'
import { PackImage } from './PackImage'
import { MaterialDialog } from './MaterialDialog'

const native = new Map(STICKER_LIBRARY.map(d => [d.id,d]))
const topicIcons = {
  表情爱心: Smile, 人物手势: Hand, 动物植物: Leaf, 天气星空: CloudSun, 旅行风景: Compass, 美食饮品: Coffee,
  庆祝活动: PartyPopper, 手账文具: NotebookPen, 生活物件: LampDesk, 符号旗帜: Flag,
}
const scopes = { 全部: Library, 精选: BookHeart, 收藏: Heart }
const allTopics = ['', ...topics] as const
const allKinds = ['', ...kinds] as const
const count = (value: number) => value.toLocaleString('zh-CN')

let pending: Promise<ReturnType<typeof makeCatalog>> | undefined
function loadPacks() {
  pending ??= fetch('/materials/catalog.json').then(response => {
    if (!response.ok) throw new Error('Missing catalog')
    return response.json() as Promise<CatalogEntry[]>
  }).then(makeCatalog).catch(error => { pending = undefined; throw error })
  return pending
}
const favoriteKey = 'moments.stickers.favorites'
function readFavorites(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(favoriteKey) || '[]')
    return Array.isArray(value) ? value.filter(id => typeof id === 'string') : []
  } catch { return [] }
}

function Thumbnail({ item, frozen }: { item: StickerItem; frozen: boolean }) {
  const def = native.get(item.id)
  if (!def) return <PackImage id={item.id} frozen={frozen} />
  if (!def.svgId) return <span>{def.glyph}</span>
  const scale = 100 / Math.max(def.width, def.height)
  return <StickerSvg svgId={def.svgId} tint={def.tint} uid={'gallery-' + def.id}
    style={{ width: def.width * scale + '%', height: def.height * scale + '%' }}/>
}

export function StickerLibrary({ theme = 'travel', onPick, onCancel, destination, inline = false, editing }: {
  theme?: AlbumTheme; onPick: (id: string | null, motion: StickerMotion) => void; inline?: boolean
  onCancel?: () => void; destination?: ReactNode; editing?: StickerElement
}) {
  const [pack, setPack] = useState<ReturnType<typeof makeCatalog>>()
  const catalog = useMemo(() => pack ?? makeCatalog([]), [pack])
  const [failed, setFailed] = useState(false)
  const [favorites, setFavorites] = useState(readFavorites)
  const [section, setSection] = useState<Scope>('全部')
  const [filters, setFilters] = useState(noFilters)
  const { topic, subtopic, kind, style, query } = filters
  const [motion, setMotion] = useState<StickerMotion>(editing?.data.motion ?? 'original')
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const frozen = paused || reduced || motion === 'still'
  const [page, setPage] = useState(0)
  const limit = inline ? 12 : 24
  function filter(change: Partial<Filters>) {
    setFilters(prev => ({ ...prev, ...change, ...('topic' in change ? { subtopic: '' } : {}) }))
    setPage(0)
  }

  useEffect(() => {
    let active = true
    if (!failed) void loadPacks().then(items => { if (active) setPack(items) }, () => { if (active) setFailed(true) })
    return () => { active = false }
  }, [failed])
  const source = useMemo(() => inScope(catalog, theme, section, favorites), [catalog, theme, section, favorites])
  const { list, topicCounts, subtopicCounts, kindCounts, styleCounts } = useMemo(() => filterCatalog(source, filters), [source, filters])
  const subtopics = topic ? Object.keys(topicTree[topic]).filter(key => subtopicCounts.has(key) || subtopic === key) : []
  const hasFilters = !!(topic || kind || style || query)
  const scopeNames = { 全部: '全部贴纸', 精选: THEMES[theme].name + '精选', 收藏: '我的收藏' }
  const pages = Math.max(1, Math.ceil(list.length / limit))
  const current = Math.min(page, pages - 1)
  function toggle(id: string) {
    const next = favorites.includes(id) ? favorites.filter(value => value !== id) : [id, ...favorites]
    setFavorites(next)
    try { localStorage.setItem(favoriteKey, JSON.stringify(next)) } catch { /* 当前会话仍可收藏 */ }
  }
  const content = <div className={'sticker-catalog' + (inline ? ' compact-catalog' : '')}>
    <div className="sticker-find">
      <div className="sticker-scopes" role="group" aria-label="浏览范围">
        {(Object.keys(scopes) as Scope[]).map(scope => {
          const Icon = scopes[scope]
          return <button type="button" key={scope} aria-pressed={section === scope}
            onClick={() => { setSection(scope); setPage(0) }}>
            <Icon size={17}/>{scopeNames[scope]}
          </button>
        })}
      </div>
      <label className="mat-search"><Search size={16}/>
        <input aria-label="搜索贴纸" value={query} placeholder="搜索贴纸，如 蝴蝶、烟花、爱心"
          onChange={event => filter({ query: event.target.value })} />
        {query && <button aria-label="清空搜索" onClick={() => filter({ query: '' })}><X size={16}/></button>}
      </label>
    </div>
    {failed && <button className="mat-retry" onClick={() => setFailed(false)}>图集加载失败，点击重试</button>}
    <div className="sticker-browser">
      <div className="sticker-topics" role="group" aria-label="贴纸分类">
        <h3>内容分类</h3>
        {allTopics.map(key => {
          const Icon = key ? topicIcons[key] : LayoutGrid
          return <button type="button" key={key} aria-pressed={topic === key} disabled={!!key && !topicCounts.has(key)}
            onClick={() => filter({ topic: key })}>
            <Icon size={16}/>{key || '全部分类'}<small>{count(topicCounts.get(key) ?? 0)}</small>
          </button>
        })}
      </div>
      <div className="sticker-results">
        <div className="sticker-filters">
          <div className="sticker-types" role="group" aria-label="贴纸类型">
            {allKinds.map(key => <button type="button" key={key} aria-pressed={kind === key}
              disabled={!!key && !kindCounts[key]} onClick={() => filter({ kind: key })}>
              {key === '动态' && <Play size={11} fill="currentColor"/>}
              {key || '不限'}{key && <small>{count(kindCounts[key])}</small>}
            </button>)}
          </div>
          <select className="sticker-category-select" aria-label="贴纸分类" value={topic}
            onChange={e => filter({ topic: e.target.value as Filters['topic'] })}>
            {allTopics.map(key => <option key={key} value={key} disabled={!!key && !topicCounts.has(key)}>
              {key || '全部分类'}{!inline && ' · ' + count(topicCounts.get(key) ?? 0)}
            </option>)}
          </select>
          <select aria-label="贴纸画风" value={style} onChange={e => filter({ style: e.target.value as Filters['style'] })}>
            <option value="">全部画风</option>
            {styles.map(key => <option key={key} value={key} disabled={!styleCounts[key]}>
              {key}{!inline && ' · ' + count(styleCounts[key])}
            </option>)}
          </select>
          {hasFilters && <button type="button" className="sticker-clear" onClick={() => filter(noFilters)}>重置</button>}
          <button type="button" className="motion-preview" disabled={reduced || motion === 'still'}
            aria-label={frozen ? '播放预览' : '暂停预览'} onClick={() => setPaused(!paused)}>
            {frozen ? <Play size={15}/> : <Pause size={15}/>}
            <span>{reduced ? '减少动态效果' : frozen ? '播放预览' : '暂停预览'}</span>
          </button>
        </div>
        {topic && (subtopics.length > 1 || subtopic) && <div className="sticker-subtopics" role="group" aria-label={topic + '细分'}>
          {['', ...subtopics].map(key => <button type="button" key={key} aria-pressed={subtopic === key}
            onClick={() => filter({ subtopic: key })}>
            {key || '全部'}<small>{key ? subtopicCounts.get(key) ?? 0 : count(topicCounts.get(topic) ?? 0)}</small>
          </button>)}
        </div>}
        <div className="sticker-scroll" key={[section, current, topic, subtopic, kind, style, query].join(':')}>
          <div className="sticker-grid">
            {list.slice(current * limit, current * limit + limit).map(item => {
              const def = native.get(item.id)
              const saved = favorites.includes(item.id)
              return <div className="sticker-card" key={item.id}>
                <button type="button" title={item.name} aria-label={item.name} onClick={() => onPick(item.id, motion)}
                  draggable={inline} onDragStart={event => writePayload(event, {
                    kind: 'sticker', stickerId: item.id, motion, width: def?.width ?? 112, height: def?.height ?? 112, label: item.name,
                  })}>
                  <div><MotionFrame motion={motion} paused={frozen}>
                    <Thumbnail item={item} frozen={frozen}/>
                  </MotionFrame></div>
                  {item.kind === '动态' && <Play className="motion-badge" aria-hidden="true" fill="currentColor" size={11}/>}
                  <small>{item.name}</small>
                </button>
                <button className="mat-favorite" type="button" aria-pressed={saved} aria-label={(saved?'取消收藏':'收藏') + item.name}
                  onClick={() => toggle(item.id)}><Heart size={14} fill={saved?'currentColor':'none'} /></button>
              </div>
            })}
          </div>
          {!list.length && <div className="sticker-empty">
            {!pack && !failed ? '正在载入图集…' : section === '收藏' && !source.length
              ? '点贴纸右上角的爱心，把喜欢的收在这里。' : '没有符合这些条件的贴纸'}
            {section !== '全部' && <button type="button" onClick={() => {
              setSection('全部'); setPage(0)
            }}>{query ? '在全部贴纸中搜索' : '浏览全部贴纸'}</button>}
            {hasFilters && <button type="button" onClick={() => filter(noFilters)}>清除筛选</button>}
          </div>}
        </div>
        <div className="mat-pagination">
          <span aria-live="polite">{count(list.length)} 款
            <a href="/materials/credits.txt" target="_blank" rel="noreferrer" title="Animated emoji by Google Noto · CC BY 4.0">来源</a>
          </span>
          {destination}
          <button disabled={!current} aria-label="上一组" onClick={() => setPage(current-1)}><ChevronLeft size={17}/></button>
          <span>{current + 1} / {pages}</span>
          <button disabled={current + 1 >= pages} aria-label="下一组" onClick={() => setPage(current+1)}><ChevronRight size={17}/></button>
        </div>
      </div>
    </div>
    {editing && <div className="sticker-current">
      <div><AlbumElementView element={{ ...editing, width:43, height:43, data:{...editing.data, motion: frozen ? 'still' : motion} }} /></div>
      <span>当前贴纸</span>
      <button type="button" onClick={() => onPick(null, motion)}>只改动效</button>
    </div>}
    <div className="sticker-effects" role="group" aria-label="附加动效">
      <strong><Sparkles size={16}/>附加动效</strong>
      <div>{motionChoices.map(key => <button type="button" key={key} aria-pressed={motion === key}
        onClick={() => { setMotion(key); setPaused(false) }}>{motionNames[key]}</button>)}</div>
    </div>
  </div>
  if (inline || !onCancel) return content
  return <MaterialDialog title={editing ? '编辑贴纸' : '贴纸库'}
    subtitle={editing ? '点选新贴纸可替换' : count(catalog.size) + ' 款 · 点选贴纸添加到书页'} onCancel={onCancel}>
    {content}
  </MaterialDialog>
}
