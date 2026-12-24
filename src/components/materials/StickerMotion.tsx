import type { ReactNode } from 'react'
import type { StickerMotion } from '@/lib/stickerMotion'
import './sticker-motion.css'

export function MotionFrame({ children, motion, animated = false, paused }: {
  children: ReactNode; motion?: StickerMotion; animated?: boolean; paused?: boolean
}) {
  const effect = paused ? 'still' : motion ?? 'original'
  const live = effect !== 'still' && (animated || effect !== 'original')
  return <span className="sticker-motion" data-motion={effect} data-live-sticker={live || undefined}>
    <span className="sticker-design">{children}</span>
    {(effect === 'glint' || effect === 'confetti') &&
      Array.from({ length: 8 }, (_, i) => <i key={i} aria-hidden="true" style={{ rotate: i * 45 + 'deg' }}>
        <b style={{ animationDelay: -i * .43 + 's' }} />
      </i>)}
  </span>
}

// 仅响应阅读时的轻点。粒子不占据相册排版，也不拦截拖动翻页。
export function celebrateSticker(node: HTMLElement) {
  node.animate([
    { scale:'1', rotate:'0deg' }, { scale:'.85', rotate:'-6deg', offset:.17 },
    { scale:'1.18', rotate:'5deg', offset:.48 }, { scale:'1', rotate:'0deg' },
  ], {duration:510, easing:'ease-out'})
  node.querySelectorAll('.sticker-burst').forEach(p => p.remove())
  for (let i=0; i<14; i++) {
    const bit = document.createElement('i')
    bit.className = 'sticker-burst'
    node.appendChild(bit)
    const a = Math.PI * i / 7
    const offset = node.offsetWidth * (.65 + i % 4 * .085)
    const x = offset * Math.cos(a)
    const y = offset * Math.sin(a)
    const fly = bit.animate([
      {transform:'scale(.1)', opacity:0},
      {opacity:1, offset:.16},
      {transform:'translate(' + x + 'px,' + y + 'px) rotate(180deg)', opacity:1, offset:.64},
      {transform:'translate(' + 1.1*x + 'px,' + (y + offset*.37) + 'px) rotate(315deg) scale(.45)', opacity:0},
    ], { duration:560 + i%4*85, easing:'ease-out' })
    fly.onfinish = () => bit.remove()
  }
}
