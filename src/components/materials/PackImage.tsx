import { isPackId } from '@/lib/packSticker'
import { isAnimatedPack } from '@/lib/stickerMotion'
import { AnimatedImage } from './AnimatedImage'

export function PackImage({ id, tint = '#365855', frozen, thumbnail }: {
  id: string; tint?: string; frozen?: boolean; thumbnail?: boolean
}) {
  if (!isPackId(id)) return null
  if (isAnimatedPack(id)) return <AnimatedImage id={id} frozen={frozen} thumbnail={thumbnail} />
  const src = '/materials/' + id + '.svg'
  if (id.startsWith('lucide/')) {
    const mask = 'url(' + src + ') center / contain no-repeat'
    return <span className="pack-image lucide-mask" style={{ mask, WebkitMask: mask, background: tint }} />
  }
  return <img className="pack-image" src={src} alt="" draggable={false} />
}
