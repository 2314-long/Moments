import { readFileSync } from 'node:fs'
import { addAnimatedPacks } from './animatedPacks'
import { join } from 'node:path'
import type { Plugin } from 'vite'

type Picture = { body: string; hidden?: boolean; width?: number; height?: number }
type Pack = { width?: number; height: number; icons: Record<string, Picture> }
type Emoji = { hexcode: string; group: number; subgroup: number; label: string; tags?: string[]; skins?: Emoji[] }

const read = (path: string) => readFileSync(join(process.cwd(), 'node_modules', path), 'utf8')
const fonts = ['ma-shan-zheng', 'zcool-kuaile', 'zcool-xiaowei', 'zcool-qingke-huangyou', 'long-cang', 'zhi-mang-xing']
const categories: Record<string, string> = {
  'Animals & Nature': '自然', 'Travel & Places': '旅行', 'Food & Drink': '美食',
  'Smileys & Emotion': '表情', 'Activities': '活动', 'Objects': '物件', 'Symbols': '符号',
  'People & Body': '人物', 'Flags': '旗帜',
}
const keywords: Record<string,string> = {
  paw:'爪印 宠物', feather:'羽毛', wind:'风', mountain:'山峰 旅行', footprints:'足迹 脚印 旅行', route:'路线 路程 旅行',
  users:'朋友 伙伴', sunrise:'日出', cassette:'磁带 复古', 'mail-open':'信封 恋爱', 'flower-2':'花朵', 'graduation-cap':'毕业帽',
  'map-pin':'定位', 'party-popper':'礼花', 'paw-print':'爪印', 'waves-horizontal':'海浪', 'cassette-tape':'磁带', snowflake:'雪花',
  heart:'爱心 恋爱 喜欢 七夕 婚礼', rose:'玫瑰 鲜花 恋爱', flower:'花朵 植物 春天', sparkles:'星光 闪亮 星星',
  star:'星星 闪耀', spark:'闪光', ribbon:'丝带 蝴蝶结', bow:'蝴蝶结', sun:'太阳 晴天 夏天 日出',
  graduation:'毕业 毕业帽 学校', cake:'生日 蛋糕 甜品', birthday:'生日', gift:'礼物 礼盒', party:'派对 生日 庆祝',
  balloon:'气球 生日', confetti:'彩纸 庆祝', camera:'相机 拍照 摄影 旅行', image:'照片 相片 图片',
  film:'胶片 电影 复古', plane:'飞机 旅行', airplane:'飞机 旅行', map:'地图 旅行', compass:'指南针 旅行',
  tree:'树木 植物 森林', leaf:'树叶 植物 秋天', cloud:'云朵 天气', rainbow:'彩虹',
  moon:'月亮 夜晚', snow:'雪 冬天', waves:'大海 海浪', beach:'沙滩 海边 夏天', tent:'露营 帐篷',
  home:'家 家庭', house:'房子 家庭', family:'家庭 亲子', baby:'宝宝 儿童 家庭', friends:'朋友 友谊',
  cat:'猫咪 宠物', dog:'小狗 宠物', bird:'小鸟', rabbit:'兔子', fish:'鱼',
  coffee:'咖啡 日常', cup:'杯子 饮料', pizza:'披萨 美食', apple:'苹果 水果', music:'音乐 音符',
  pen:'笔 书写 手账', pencil:'铅笔 文具', brush:'画笔', notebook:'笔记本 手账', book:'书籍 读书 毕业',
  school:'学校 毕业', award:'奖章 毕业', trophy:'奖杯 毕业', crown:'皇冠', mail:'信件 信封', letter:'信件 恋爱',
  clock:'时钟 时间', calendar:'日期 日历', pin:'图钉 标记', tag:'标签', ticket:'票根 车票', stamp:'邮戳 印章',
  arrow:'箭头 方向', circle:'圆形', square:'方形', smile:'笑脸 开心', happy:'开心', hand:'手势', flag:'旗帜',
  train:'火车', car:'汽车', bike:'自行车', planeoff:'飞机', bus:'巴士', hotel:'酒店', luggage:'行李箱',
  wedding:'婚礼', ring:'戒指', diamond:'钻石', cherry:'樱桃', tulip:'郁金香 花朵', blossom:'花朵',
  butterfly:'蝴蝶', paint:'绘画', glasses:'眼镜', palette:'调色盘', ballooning:'热气球',
}
const normalize = (s:string) => s.toLowerCase().replace(/-fe0f/g, '')

/** 索引和图形分发为独立的同源静态资源。书架无需加载图集。 */
export function materialPacks(): Plugin {
  const assets = new Map<string, string | (() => Buffer)>()
  const catalog: { id: string; name: string; group: string; tags: string; subgroup?: string }[] = []
  const chars: Record<string, string> = JSON.parse(read('@iconify-json/fluent-emoji-flat/chars.json'))
  const words = new Map<string, Emoji>()
  const emojis = JSON.parse(read('emojibase-data/zh/data.json')) as Emoji[]
  // 两个表情包按相同的 Unicode 子类归档，避免太阳和时钟都被收进“旅行”。
  const { subgroups } = JSON.parse(read('emojibase-data/zh/messages.json')) as { subgroups: { order: number; key: string }[] }
  const subgroup = new Map(subgroups.map(row => [row.order, row.key]))
  const byIcon = new Set(['graduation-cap', 'camera', 'camera-with-flash', 'sparkles', 'sunrise', 'sunset',
    'compass', 'backpack', 'ticket', 'admission-tickets', 'milky-way', 'shooting-star'])
  const refined = new Map<string, string>()
  for (const emoji of emojis) {
    const baseName = chars[normalize(emoji.hexcode)] ?? ''
    const family = /^(baby|child|breast-feeding|pregnant-\w+|\w+-feeding-baby|people-hugging)$/.test(baseName)
    const unicodeGroup = family ? 'family' : subgroup.get(emoji.subgroup)
    for (const entry of [emoji, ...emoji.skins ?? []]) {
      const code = normalize(entry.hexcode)
      const name = chars[code]
      const topic = name && (unicodeGroup === 'sky-weather' || byIcon.has(name)) ? name : unicodeGroup
      if (topic) {
        refined.set('noto/' + code.replaceAll('-', '_'), topic)
        if (name) refined.set('fluent/' + name, topic)
      }
      if (name) words.set(name, { ...entry, tags: emoji.tags })
    }
  }
  const groups = new Map<string, string>()
  const meta = JSON.parse(read('@iconify-json/fluent-emoji-flat/metadata.json'))
  for (const [label, names] of Object.entries<string[]>(meta.categories)) {
    for (const name of names) groups.set(name, categories[label])
  }
  for (const pack of ['fluent-emoji-flat','lucide']) {
    const source: Pack = JSON.parse(read('@iconify-json/' + pack + '/icons.json'))
    for (const [name, picture] of Object.entries(source.icons)) {
      if (picture.hidden) continue
      const flat = pack === 'fluent-emoji-flat'
      const id = (flat ? 'fluent/' : 'lucide/') + name
      const width = picture.width ?? source.width ?? source.height
      const height = picture.height ?? source.height
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '">' + picture.body + '</svg>'
      assets.set(id + '.svg', svg)
      const cn = flat ? words.get(name) : undefined
      const extra = name.split('-').map(key => keywords[key]).filter(Boolean).join(' ')
      catalog.push({
        id, name: cn?.label ?? (keywords[name]?.split(' ')[0] || name.replace(/-/g, ' ')),
        group: flat ? groups.get(name) ?? '物件' : '线稿',
        tags: [name, ...cn?.tags ?? [], extra].join(' '),
      })
    }
  }
  addAnimatedPacks(assets, catalog, read, emojis, chars, keywords)
  for (const row of catalog) row.subgroup = refined.get(row.id)
  assets.set('catalog.json', JSON.stringify(catalog))

  const mit = read('emojibase-data/LICENSE')
  const license = (owner: string) => mit.replace(/^Copyright .*$/m, 'Copyright (c) ' + owner)
  const credits = [
    'Animated emoji by Google Noto · CC BY 4.0 · https://googlefonts.github.io/noto-emoji-files/',
    'Meteocons · https://github.com/basmilius/meteocons', license('2020-present Bas Milius'),
    'Material Line Icons · https://github.com/cyberalien/line-md', license('2020 Vjacheslav Trushkin'),
    'Lottie Web · https://github.com/airbnb/lottie-web', read('lottie-web/LICENSE.md'),
    read('optio-emoji-animated/NOTICE'), read('optio-emoji-animated/LICENSE'),
    'Fluent Emoji Flat · https://github.com/microsoft/fluentui-emoji', license('Microsoft Corporation.'),
    'Lucide · https://lucide.dev/license', read('lucide-react/LICENSE').replace(/^Copyright .*$/m, 'Copyright (c) 2026 Lucide Icons and Contributors'), license('2013-present Cole Bemis'),
    'Emojibase · https://github.com/milesj/emojibase', mit,
  ]
  let faces = ''
  for (const font of fonts) {
    const path = '@fontsource/' + font
    credits.push('https://fontsource.org/fonts/' + font, read(path + '/LICENSE'))
    faces += read(path + '/400.css').replace(/, url\([^)]*\.woff\) format\('woff'\)/g, '')
      .replace(/\.\/files\/([\w.-]+\.woff2)/g, (_, file: string) => {
        assets.set('fonts/' + file, () => readFileSync(join(process.cwd(), 'node_modules', path, 'files', file)))
        return './fonts/' + file
      })
  }
  assets.set('fonts.css', faces)
  assets.set('credits.txt', credits.join('\n\n'))
  return {
    name: 'moments-materials',
    transformIndexHtml: () => [{ tag: 'link', attrs: { rel: 'stylesheet', href: '/materials/fonts.css' }, injectTo: 'head' }],
    configureServer(server) {
      server.middlewares.use('/materials', (req, res, next) => {
        const key = req.url?.slice(1).split('?')[0] ?? ''
        const asset = assets.get(key)
        if (!asset) return next()
        const mime = key.endsWith('.gz') ? 'application/gzip'
          : key.endsWith('.woff2') ? 'font/woff2' : key.endsWith('.svg') ? 'image/svg+xml'
          : key.endsWith('.css') ? 'text/css' : key.endsWith('.json') ? 'application/json' : 'text/plain'
        res.setHeader('Content-Type', mime + (mime.startsWith('text/') ? '; charset=utf-8' : ''))
        res.end(typeof asset === 'string' ? asset : asset())
      })
    },
    generateBundle() {
      for (const [key, content] of assets) {
        this.emitFile({ type: 'asset', fileName: 'materials/' + key, source: typeof content === 'string' ? content : content() })
      }
    },
  }
}
