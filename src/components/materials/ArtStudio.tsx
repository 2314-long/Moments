import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Shuffle } from 'lucide-react'
import { artFonts, artChoice, combinationCount, effects, palettes, suggestedArt } from '@/lib/artStyles'
import type { ArtChoice } from '@/lib/artStyles'
import { themeMaterials } from '@/lib/themeMaterials'
import type { AlbumTheme, ArtTextElement } from '@/types/album'
import { ArtInk } from '@/components/elements/ArtInk'
import { MaterialDialog } from './MaterialDialog'

const tabs = ['推荐', '字效', '字体', '配色'] as const

export function ArtStudio({ theme = 'travel', initial, onSave, onCancel, destination, onDelete }: {
  theme?: AlbumTheme; initial?: ArtTextElement; onSave: (text: string, choice: ArtChoice) => void
  onCancel: () => void; destination?: ReactNode; onDelete?: () => void
}) {
  const recommended = themeMaterials[theme]
  const [text, setText] = useState(initial?.data.text ?? '')
  const [choice, choose] = useState<ArtChoice>(() => {
    if (!initial) return suggestedArt(recommended.effects[0])
    const { templateId, fontFamily, fontWeight, color, accentColor } = initial.data
    return { templateId, fontFamily, fontWeight, color, accentColor }
  })
  const [tab, setTab] = useState<typeof tabs[number]>('推荐')
  const input = useRef<HTMLTextAreaElement>(null)
  const sample = text.trim() || recommended.sample
  const presets = tab === '推荐' ? [
    ...recommended.effects.map(id => effects.find(row => row[0] === id)!),
    ...effects.filter(row => !recommended.effects.includes(row[0])),
  ] : effects
  const title = effects.find(row => row[0] === choice.templateId)?.[1] ?? ''
  const fontName = artFonts.find(row => row[1] === choice.fontFamily)?.[0] ?? '自定义字体'
  const paletteName = palettes.find(row => '#' + row[1] === choice.color && '#' + row[2] === choice.accentColor)?.[0] ?? '自定义配色'
  function shuffle() {
    const pick = (length: number) => Math.floor(Math.random() * length)
    choose(artChoice(effects[pick(effects.length)][0], pick(artFonts.length), pick(palettes.length)))
  }
  function save() {
    if (!text.trim()) return input.current?.focus()
    onSave(text.trim(), choice)
  }

  return <MaterialDialog title="艺术字" subtitle={combinationCount.toLocaleString('zh-CN') + ' 种搭配'} onCancel={onCancel}>
    <div className="art-workspace">
      <div className="art-draft">
        <div className="art-paper">
          <div style={{fontSize: sample.length > 14 ? 24 : 36}}>
            <ArtInk choice={choice} text={sample} />
          </div>
        </div>
        <div className="art-spec"><span>{title} · {fontName} · {paletteName}</span>
          <button type="button" onClick={shuffle}><Shuffle size={14} />换一组</button>
        </div>
        <textarea ref={input} value={text} placeholder="写下你的文字" aria-label="艺术字内容" rows={2}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') save() }} />
      </div>
      <div className="art-collection">
        <div className="mat-tabs">
          {tabs.map(t => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        <div className={'art-grid' + (tab === '配色' ? ' color-grid' : '')} key={tab}>
          {tab === '配色' ? palettes.map(([name, ink, accent]) =>
            <button key={name} type="button" aria-pressed={paletteName === name} onClick={() => choose({ ...choice, color: '#' + ink, accentColor: '#' + accent })}>
              <i style={{background:'linear-gradient(114deg,#' + ink + ' 52%,#' + accent + ' 53%)'}}/>{name}
            </button>
          ) : tab === '字体' ? artFonts.map(([name, family], i) =>
            <button key={name} type="button" aria-pressed={fontName === name} onClick={() => choose({ ...choice, fontFamily: family, fontWeight: i >= 6 ? 700 : 400 })}>
              <span style={{fontFamily:family, fontSize:22}}>{Array.from(sample).slice(0,5).join('')}</span><small>{name}</small>
            </button>
          ) : presets.map(([id, name]) => {
            const style = tab === '推荐' ? suggestedArt(id) : { ...choice, templateId: id }
            return <button key={id} type="button" aria-label={name} aria-pressed={id === choice.templateId} onClick={() => choose(style)}>
              <b><ArtInk choice={style} text={Array.from(sample.replace(/\s/g,'')).slice(0, id === 'seal' ? 2 : 4).join('')} /></b>
              <small>{name}</small>
            </button>
          })}
        </div>
      </div>
    </div>
    <footer>
      {initial && onDelete && <button className="mat-delete" onClick={onDelete}>删除</button>}
      {destination}
      <button className="mat-confirm" disabled={!text.trim()} onClick={save}><Check size={16}/>{initial ? '保存修改' : '添加到页面'}</button>
    </footer>
  </MaterialDialog>
}
