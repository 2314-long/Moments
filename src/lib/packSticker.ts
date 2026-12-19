import type { StickerElement } from '@/types/album'

export function isPackId(id: string) {
  return /^(fluent|lucide)\/[a-z0-9-]+$/.test(id)
}

/** 仅存图集与素材名，静态图形由同源资源提供。 */
export function packSticker(id: string): (StickerElement['data'] & { width: number; height: number }) | undefined {
  if (!isPackId(id)) return
  return {
    svgId: id, render: 'pack', glyph: '', category: 'symbol', width: 112, height: 112,
    tint: id.startsWith('lucide/') ? '#365855' : undefined,
  }
}
