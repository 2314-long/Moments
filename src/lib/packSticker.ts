import type { StickerElement } from '@/types/album'

export function isPackId(id: string) {
  return /^(fluent|lucide|weather|draw)\/[a-z0-9-]+$/.test(id)
    || /^noto\/[0-9a-f]{4,5}(?:_[0-9a-f]{4,5})*$/.test(id)
}

/** 仅存图集与素材名，贴纸和动画均由同源资源提供。 */
export function packSticker(id: string): (StickerElement['data'] & { width: number; height: number }) | undefined {
  if (!isPackId(id)) return
  return {
    svgId: id, render: 'pack', glyph: '', category: 'symbol', width: 112, height: 112,
    tint: id.startsWith('lucide/') ? '#365855' : undefined,
  }
}
