import { isPackId } from '@/lib/packSticker'

export function PackImage({ id, tint = '#365855' }: { id: string; tint?: string }) {
  if (!isPackId(id)) return null
  const src = '/materials/' + id + '.svg'
  if (id.startsWith('lucide/')) {
    const mask = 'url(' + src + ') center / contain no-repeat'
    return <span className="pack-image" style={{ mask, WebkitMask: mask, background: tint }} />
  }
  return <img className="pack-image" src={src} alt="" draggable={false} />
}
