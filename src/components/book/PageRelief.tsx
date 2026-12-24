import { createContext, memo, useContext } from 'react'
import type { CSSProperties } from 'react'
import type { Album, Page } from '@/types/album'
import { planRelief } from '@/lib/pageRelief'
import { Accent, Backdrop, Companion, Foreground, Subject } from './ReliefArt'
import './page-relief.css'

export const ReliefContext = createContext<Album | null>(null)

export const PageRelief = memo(function PageRelief({ page }: { page: Page }) {
  const album = useContext(ReliefContext)
  if (!album || page.background.imageUrl) return null
  const { theme, pageSize: size } = album
  const index = Math.max(0, album.pages.indexOf(page))
  const { main, second, band, accent } = planRelief(page, size, index)
  const art = { theme, alternate: index % 2 === 1 }
  const mirror = (x:number) => x > size.width/2 ? 'left' : 'right'
  const bandSize = { height: band, width:size.width }
  return <div className="relief-scene" aria-hidden="true" data-relief={theme}>
    {band > 16 && <div className="relief-plane relief-far" style={bandSize}>
      <Backdrop {...art}/>
    </div>}
    {accent && <div className="relief-plane relief-accent" style={{width:accent.width,height:accent.height,left:accent.x,top:accent.y}}>
      <svg viewBox="0 0 200 130"><Accent {...art}/></svg>
    </div>}
    {second && <div className="relief-plane relief-small" style={{width:second.width,height:second.height,top:second.y,left:second.x}}>
      <svg viewBox="0 0 300 300"><Companion {...art}/></svg>
    </div>}
    {main && <div className="relief-plane relief-main" data-hinge={mirror(main.x)}
      style={{width:main.width,height:main.height,top:main.y,left:main.x}}>
      <svg viewBox="0 0 300 300"><Subject {...art}/></svg>
    </div>}
    {band > 16 && <div className="relief-plane relief-near" style={{...bandSize,height:band*.43}}>
      <Foreground {...art}/>
    </div>}
  </div>
})

// 不改写元素本身的拖拽坐标、旋转角度或透明度。
export function materialStyle(order: number): CSSProperties {
  return { '--flutter': (order%2 ? -1 : 1) * (.82 + .09 * (order%4)) } as CSSProperties
}
