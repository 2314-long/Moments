import { CoverArtwork } from './CoverArtwork'
import type { CSSProperties } from 'react'
import type { Album } from '@/types/album'
import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import { THEMES } from '@/lib/designTokens'

export const CLOTHS = {
  jade: { name: '松石绿', color: '#1c514d' },
  chestnut: { name: '栗棕', color: '#863e2c' },
  indigo: { name: '靛蓝', color: '#31445e' },
}

type CoverData = Pick<Album, 'theme' | 'title' | 'cloth' | 'coverPhotoId' | 'startDate' | 'createdAt' | 'photoIds' | 'id'>
type CoverProps = { album: CoverData; width?: number; height?: number; showPages?: boolean }

export function clothColor(album: Pick<Album, 'cloth' | 'theme'>) {
  return album.cloth ? CLOTHS[album.cloth].color : THEMES[album.theme].cover
}

const labels = {
  travel: 'VOYAGE', daily: 'JOURNAL', minimal: 'MOMENTS', birthday: 'BIRTHDAY', graduation: 'GRADUATION',
  vintage: 'MEMORIES', family: 'FAMILY', love: 'OUR STORY', friends: 'FRIENDS',
}
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function useCover(album: CoverData) {
  const id = album.coverPhotoId ?? album.photoIds[0]
  const { url, asset } = usePhotoUrl(id)
  const date = (album.startDate || album.createdAt).slice(0, 7)
  const demo = album.id === 'alb_demo_jiuzhaigou'
  // 静态封面无需等待本地素材索引加载。
  const src = url ?? (demo && id === 'ph_lake_01' ? '/demo/lake-01.png' : null)
  return {
    src, demo, asset,
    label: demo && album.theme === 'travel' ? 'JIUZHAIGOU' : labels[album.theme],
    date: [months[Number(date.slice(5)) - 1], date.slice(0, 4)].filter(Boolean).join('  '),
  }
}

export function BookCover({ album, width, height, showPages = true }: CoverProps) {
  const { src, demo, label, date } = useCover(album)
  const style = { width, height, '--cloth': clothColor(album) } as CSSProperties
  return (
    <div className={showPages ? 'binding bound' : 'binding'} style={style} aria-hidden="true">
      {showPages && <span className="silk-ribbon" />}
      <div className="linen" data-theme={album.theme}>
        {album.theme === 'travel' ? <div className="gilt-rule" /> : <CoverArtwork key={album.theme} theme={album.theme} src={src} />}
        <div className="gold cover-label">{label}</div>
        {album.theme === 'travel' && <div className="cameo">
          {src ? <img draggable={false} alt="" src={src} /> : <div className="engraving" />}
          {(!src || (demo && album.coverPhotoId?.startsWith('ph_lake'))) && <span className="gold-sun" />}
        </div>}
        <div className="cover-lettering gold" style={{ fontSize: album.title.length > 9 ? '6.3cqw' : album.title.length > 7 ? '7.4cqw' : undefined }}>
          {album.title}
        </div>
        <div className="gold cover-date">{date}</div>
        <div key={clothColor(album)} className="foil-shine" />
      </div>
    </div>
  )
}

export function BookCoverInside({ album, width, height, end = false }: CoverProps & { album: Album; end?: boolean }) {
  const { src, asset, label, date } = useCover(album)
  const first = album.pages[0]
  const repeated = first?.elements.some(el => el.kind === 'photo' && el.data.photoId === (album.coverPhotoId ?? album.photoIds[0]))
  if (end || repeated || (!album.coverPhotoId && !album.photoIds.length)) {
    return (
      <div className={'endpaper ' + (end ? 'right' : 'left')} style={{ width, height, '--cloth': clothColor(album) } as CSSProperties} aria-hidden="true">
        <div className="endpaper-rule" />
        <span>{end ? 'FIN' : label}</span>
        <svg width="272" height="200" viewBox="0 0 272 200" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="146" cy="60" r="24" fill="#c99d5d" stroke="none" />
          {Array.from({ length: 13 }, (_, n) => <path key={n} transform={'rotate(' + (n * 15 - 90) + ' 146 60)'} d="M146 26V13" />)}
          <path d="M7 133 79 64 112 95 128 82 166 114 204 69 265 133M56 133 95 92 136 133M131 133 155 105M144 133 194 92 238 133" />
          <path d="M9 139H263M34 148H119M129 148H245M51 157H169M181 157H218M89 166H186M113 175H156" />
        </svg>
        <em>{date}</em>
        <div className={'paper-fold ' + (end ? 'right' : 'left')} />
      </div>
    )
  }
  return (
    <div className="frontispiece" style={{ width, height, '--cloth': clothColor(album) } as CSSProperties} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : <div className="engraving" />}
      <div><span>{asset?.location?.name ?? label}</span><span>01</span></div>
    </div>
  )
}

export function formatRange(start?: string, end?: string): string {
  if (!start) return ''
  const s = start.slice(0, 10).replace(/-/g, '.')
  if (!end || end.slice(0, 10) === start.slice(0, 10)) return s
  return s + ' — ' + end.slice(end.slice(0, 4) === start.slice(0, 4) ? 5 : 0, 10).replace(/-/g, '.')
}
