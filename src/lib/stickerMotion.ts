import type { AlbumTheme } from '@/types/album'

export const motionNames = {
  original: '原样', float: '漂浮', bounce: '弹跳', sway: '摇摆', pulse: '心跳',
  spin: '旋转', glint: '星光', confetti: '撒花', still: '定格',
}
export type StickerMotion = keyof typeof motionNames
export const motionChoices = Object.keys(motionNames) as StickerMotion[]

export function isAnimatedPack(id?: string) {
  return !!id && /^(noto|weather|draw)\//.test(id)
}

const emoji = (...codes: string[]) => codes.map(code => 'noto/' + code)
export const animatedPicks: Record<AlbumTheme,string[]> = {
  travel: [...emoji('2708','1f4f8','1f3d5','1f30d','1f30a','26f5'), 'weather/compass','weather/sunrise'],
  graduation: [...emoji('1f393','1f389','1f3c6','1f4da','1f38a','1f4f7','1f44f'),'draw/star-pulsating'],
  love: [...emoji('1f48c','1f493','1f339','1f48d','1f49e','1f98b','1f60d'),'weather/falling-stars'],
  birthday: [...emoji('1f382','1f381','1f388','1f389','1f386','1f973','1f38a','1f369')],
  family: [...emoji('1f3e0','1f415','1f331','1f43e','1f49e','1f37c','1f373'),'weather/rainbow-clear'],
  friends: [...emoji('1f3a1','1f933','1f3c0','1f602','1f355','1f37b','270c','1f3b8')],
  daily: ['draw/coffee',...emoji('1f33c','1f343','1f353','1f373','1f375','1f4da'),'weather/umbrella'],
  minimal: ['weather/starry-night','draw/sunny','draw/moon-alt','weather/wind','weather/snowflake','weather/sunset','draw/cloud-alt','weather/raindrops'],
  vintage: [...emoji('1f4f7','1f39e','1f3ac','1f4bf','23f3','1f3b7'),'draw/watch','draw/phone-call'],
}

export const motionHighlights = [
  ...emoji('1f389','1f98b','1f496','1f386','1f338','1f30a','1f984','1f382'),
  'weather/falling-stars','weather/rainbow-clear','draw/coffee','weather/partly-cloudy-day-rain',
  ...emoji('1f4f8','1f38a','2728','1f60d','1f308','1f525','1f43c','1f3a1','1f4af','1f3c0','1f48c','1f427'),
]
