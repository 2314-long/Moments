import type { AlbumTheme } from '@/types/album'
import { THEME_LIST } from '@/lib/designTokens'
import { BookCover } from './BookCover'

export function ThemeChoice({ value, select }: { value: AlbumTheme; select: (theme: AlbumTheme) => void }) {
  return (
    <fieldset className="cover-choices">
      <legend>封面款式</legend>
      <div className="theme-choice">
        {THEME_LIST.map(item => (
          <button type="button" key={item.id} aria-pressed={value === item.id} onClick={() => select(item.id)}
            title={value === item.id ? '再点一次重播动画' : undefined}>
            <div className="cover-chip">
              <BookCover album={{ id: 'sample', theme: item.id, title: item.name + '纪念册', createdAt: '2026-01', photoIds: [] }} showPages={false} />
            </div>
            {item.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
