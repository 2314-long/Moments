import type { CSSProperties } from 'react'
import type { ArtChoice } from '@/lib/artStyles'

export function ArtInk({ choice, text }: { choice: ArtChoice; text: string }) {
  return <span className="art-ink" data-effect={choice.templateId} style={{
    fontFamily: choice.fontFamily, fontWeight: choice.fontWeight, '--ink-color': choice.color, '--accent': choice.accentColor,
  } as CSSProperties}>{text}</span>
}
