import { readFileSync } from 'node:fs'
import { join } from 'node:path'

type Entry = { id: string; name: string; group: string; tags: string }
type Emoji = { hexcode: string; group: number; label: string; tags?: string[]; skins?: Emoji[] }
const groups = ['表情', '人物', '人物', '自然', '美食', '旅行', '活动', '物件', '符号', '旗帜']

// 只收录能持续播放、适合贴在手账里的图案。过滤下载按钮、加载指示器及品牌标志。
const weather: Record<string, string> = {
  'falling-stars':'流星雨', 'starry-night':'星空', 'rainbow-clear':'晴空彩虹', 'clear-day':'暖阳', 'snow':'落雪',
  'partly-cloudy-day-rain':'太阳雨', 'clear-night':'月夜', 'thunderstorms-night':'夜间雷雨', 'wind':'清风',
  'rainbow':'彩虹', 'sunrise':'日出', 'sunset':'夕阳', 'mist':'薄雾', 'solar-eclipse':'日食', 'snowflake':'雪花',
  'partly-cloudy-night':'月下云朵', 'partly-cloudy-day':'晴间多云', 'compass':'指南针', 'cloudy':'云朵',
  'wind-snow':'风雪', 'raindrops':'雨滴', 'umbrella':'雨伞', 'hurricane':'飓风', 'windsock':'风向袋',
  'tornado':'龙卷风', 'overcast-day-rain':'绵绵细雨', 'moonrise':'月升', 'moonset':'月落',
  'partly-cloudy-day-snow':'晴天落雪', 'star':'星光', 'pollen-flower':'花粉', 'pollen-tree':'春天的树',
}
const drawings: Record<string,string> = {
  'coffee':'热咖啡', 'beer':'啤酒', 'star-pulsating':'闪烁星星', 'map-marker':'地图定位', 'phone-call':'来电',
  'moon-rising':'月升', 'sunny':'阳光', 'compass':'指南针', 'cloud-alt':'飘云', 'bell':'摇铃',
  'weather-cloudy':'多云', 'watch':'眨眼', 'moon-alt':'星月', 'sun-rising':'日出', 'cog':'齿轮',
}

// 手绘图标的初始状态往往只有半条线。静态预览采用描边结束时的属性，循环眨眼取睁眼帧。
function linePoster(body: string) {
  return body.replace(/(<[a-z]+\b[^>]*>)((?:<(?:animate\w*|set)\b[^>]*\/>)+)/g,
    (_, tag: string, steps: string) => {
      for (const [step] of steps.matchAll(/<(?:animate|set)\b[^>]*\/>/g)) {
        const attr = step.match(/attributeName="(d|opacity|stroke-dashoffset|r|fill-opacity)"/)?.[1]
        if (!attr) continue
        const values = step.match(/values="([^"]+)"/)?.[1].split(';')
        const value = step.match(/to="([^"]+)"/)?.[1] ??
          (step.includes('indefinite') ? values?.[1] : values?.at(-1))
        if (value) tag = tag.replace(new RegExp(' ' + attr + '="[^"]*"'), '').slice(0,-1) + ' ' + attr + '="' + value + '">'
      }
      return tag
    })
}

export function addAnimatedPacks(
  assets: Map<string, string | (() => Buffer)>, catalog: Entry[],
  read: (path: string) => string, emojis: Emoji[], chars: Record<string,string>, keywords: Record<string,string>,
) {
  const noto = new Set(Object.keys(JSON.parse(read('optio-emoji-animated/manifest.json')).emoji))
  const variants: Entry[] = []
  for (const emoji of emojis) {
    for (const item of [emoji, ...emoji.skins ?? []]) {
      const code = item.hexcode.toLowerCase().replace(/-fe0f/g, '')
      const key = code.replaceAll('-', '_')
      if (!noto.delete(key)) continue
      const id = 'noto/' + key
      const entry = {
        id, name: item.label, group: groups[emoji.group] ?? '表情',
        tags: ['动态 动画 Noto', chars[code], ...emoji.tags ?? [],
          ...(chars[code] ?? '').split('-').map(word => keywords[word])].filter(Boolean).join(' '),
      }
      if (item === emoji) catalog.push(entry)
      else variants.push(entry)
      assets.set(id + '.json.gz', () => readFileSync(join(process.cwd(), 'node_modules/optio-emoji-animated/lottie', key + '.json.gz')))
    }
  }
  for (const [prefix, source, names, group] of [
    ['weather', 'meteocons', weather, '天气'], ['draw', 'line-md', drawings, '手绘'],
  ] as const) {
    const icons = JSON.parse(read('@iconify-json/' + source + '/icons.json'))
    for (const [key, name] of Object.entries(names)) {
      const svgKey = key + (prefix === 'weather' ? '-fill' : '-loop')
      const picture = icons.icons[svgKey]
      if (!picture?.body.includes('indefinite')) throw Error('Missing animated icon: ' + svgKey)
      const width = picture.width ?? icons.width ?? icons.height
      const height = picture.height ?? icons.height
      const id = prefix + '/' + key
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" color="#32645d" viewBox="0 0 ' + width + ' ' + height + '">' + picture.body + '</svg>'
      assets.set(id + '.svg', svg)
      const still = (prefix === 'draw' ? linePoster(svg) : svg)
        .replace(/<(?:animate\w*|set)\b[^>]*\/>/g, '')
      assets.set(id + '.still.svg', still)
      catalog.push({ id, name, group, tags: '动态 动画 ' + key + ' ' + source })
    }
  }
  catalog.push(...variants)
}
