import type { ReactNode } from 'react'

export type Point = { x: number; y: number }
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
export const ivory = '#fff0c9'
export const party = ['#d85242', '#e9a832', '#389389', '#e68785', '#527da0']
export const place = (x:number, y:number, scale=1, angle=0) => 'translate('+x+' '+y+') rotate('+angle+') scale('+scale+')'

// 地平线铺满窗口，两侧的主体在窄屏上独立缩放，防止纸雕被拉长。
export function Horizon({ children }: { children: ReactNode }) {
  return <svg className="sc-horizon" viewBox="0 0 1600 940" preserveAspectRatio="none">{children}</svg>
}
export function Wing({ right, children }: { right?: boolean; children: ReactNode }) {
  return <svg className={'sc-wing ' + (right ? 'sc-right' : 'sc-left')} viewBox="0 0 400 700">
    <g className="sc-rise">{children}</g>
  </svg>
}
export function Dust({ n, color }: { n: number; color: string }) {
  return <g fill={color}>{seq(n).map(i =>
    <path key={i} className="sc-twinkle" style={{ animationDelay: -i * .71 + 's' }}
      transform={place(i*347%1589,i*97%887,.24+i%7*.1)}
      d={i % 3 ? 'M-4 0a4 4 0 1 1 8 0a4 4 0 1 1-8 0' : 'M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13'}/>
  )}</g>
}
export function Scatter({ petals = false }: { petals?: boolean }) {
  return <div className={'sc-scatter' + (petals ? ' sc-petals' : '')}>
    {seq(petals ? 20 : 32).map(i => <i key={i} style={{
      left: (i * 7.37 + 1) % 100 + '%', animationDelay: -(i * 2.37) + 's', animationDuration: (petals ? 9 : 6) + i % 5 + 's',
      backgroundColor: (petals ? ['#ffefe2','#e79194','#ffc4ae'] : party)[i % (petals ? 3 : 5)],
    }}/>)}
  </div>
}
export function Sprig({ x, y, angle, size, gold }: Point & { angle: number; size: number; gold?: boolean }) {
  return <g transform={place(x,y,size,angle)}>
    <path d="M0 0Q-21-138 8-270" stroke={gold ? '#edaf52' : '#395a44'} strokeWidth="6" fill="none"/>
    {seq(9).map(i => <g key={i} transform={place(i*i*.54-i*3.8-4,-30-i*25,1-i*.047,(i%2?1:-1)*(74-i*6))}>
      <path d="M0 0Q-55-45-3-102Q53-59 0 0" fill={gold ? '#bf6e32' : '#305847'} stroke="#433923" strokeWidth="1.5"/>
      <path d="M0-2Q-53-48-3-103L4-48Z" fill={gold ? '#ffda73' : '#93a765'}/>
      <path d="M0-2L-3-103Q47-58 0-2" fill={gold ? '#e49136' : '#588169'}/>
      <path d="M0-4L-3-90 3-32Z" fill={ivory} opacity=".8"/>
    </g>)}
  </g>
}
export function Dial({ brass }: { brass?: boolean }) {
  return <g className="sc-cut">
    <circle r="60" fill={brass ? '#ae6f34' : '#334456'} stroke="#ffcd77" strokeWidth="4"/>
    <circle r="50" fill="#fbe1a0" stroke="#533125" strokeWidth="3"/>
    {seq(12).map(i => <path key={i} d="M0-45v9" transform={'rotate('+i*30+')'} stroke="#5a3627" strokeWidth={i%3?2:4}/>)}
    <path d="M0 0L-19-16M0 0L14-32" stroke="#452f2a" strokeWidth="5" strokeLinecap="round"/>
    <g className="sc-hand"><path d="M0 9V-41" stroke="#aa3a24" strokeWidth="2"/></g>
    <circle r="5" fill="#5f392a"/>
  </g>
}
