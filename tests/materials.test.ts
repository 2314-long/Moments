import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { animatedPicks, isAnimatedPack, motionChoices, motionHighlights } from '../src/lib/stickerMotion.ts'
import { buildStickerElement } from '../src/store/editorStore.ts'
import { filterCatalog, inScope, makeCatalog, noFilters } from '../src/lib/stickerCatalog.ts'
import { topics, topicTree } from '../src/lib/stickerTopics.ts'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { materialPacks } from '../scripts/materialPacks.ts'
import { artChoice, artFonts, combinationCount, effects, palettes, suggestedArt } from '../src/lib/artStyles.ts'
import { themeMaterials } from '../src/lib/themeMaterials.ts'
import { THEMES } from '../src/lib/designTokens.ts'
import { packSticker } from '../src/lib/packSticker.ts'
import { STICKER_LIBRARY } from '../src/lib/stickerLibrary.ts'

const files = new Map<string, string | Buffer>()
const plugin = materialPacks()
assert.equal(typeof plugin.generateBundle, 'function')
plugin.generateBundle.call({
  emitFile(asset) {
    assert.ok(!files.has(asset.fileName))
    files.set(asset.fileName, asset.source)
  },
})
const catalog: { id: string; name: string; group: string; tags: string }[] =
  JSON.parse(String(files.get('materials/catalog.json')))

test('每个主题都提供独立的首选素材，所有推荐项都在当前素材库中', () => {
  const ids = new Set([...catalog, ...STICKER_LIBRARY].map(row => row.id))
  assert.deepEqual(Object.keys(themeMaterials).sort(), Object.keys(THEMES).sort())
  const recommendations = Object.values(themeMaterials)
  assert.equal(new Set(recommendations.map(s => s.stickers[0])).size, recommendations.length)
  for (const group of recommendations) {
    assert.equal(new Set(group.stickers).size, 18)
    for (const id of group.stickers) assert.ok(ids.has(id), id)
    for (const id of group.effects) assert.ok(effects.some(row => row[0] === id), id)
  }
})

test('每款贴纸只有一个主分类和子类，不同风格的同一图案能在同一处找到', () => {
  const index = makeCatalog(catalog)
  const all = inScope(index, 'graduation', '全部', [])
  assert.equal(all.length, catalog.length + STICKER_LIBRARY.length)
  assert.equal(new Set(all.map(item => item.id)).size, all.length)
  const total = filterCatalog(all, noFilters)
  assert.equal(topics.reduce((n, key) => n + total.topicCounts.get(key)!, 0), all.length)
  assert.equal(total.kindCounts.动态 + total.kindCounts.静态, all.length)
  for (const topic of topics) {
    const branch = filterCatalog(all, { ...noFilters, topic })
    assert.deepEqual([...branch.subtopicCounts.keys()].sort(), Object.keys(topicTree[topic]).sort(), topic)
    assert.equal([...branch.subtopicCounts.values()].reduce((n, v) => n + v, 0), branch.list.length)
  }
  for (const id of ['lucide/graduation-cap', 'fluent/graduation-cap', 'noto/1f393']) {
    assert.equal(index.get(id)?.subtopic, '庆典', id)
  }
  for (const id of ['fluent/sun', 'lucide/sun', 'draw/sunny', 'nature-sun', 'noto/1f31e']) {
    assert.equal(index.get(id)?.subtopic, '晴空', id)
  }
})

test('主题精选、收藏和全部独立于类型、画风、分类和搜索，各维度计数可切换', () => {
  const index = makeCatalog(catalog)
  for (const theme of Object.keys(themeMaterials) as (keyof typeof themeMaterials)[]) {
    const source = inScope(index, theme, '精选', [])
    const { list, kindCounts } = filterCatalog(source, { ...noFilters, kind: '动态' })
    assert.deepEqual(list.map(item => item.id), animatedPicks[theme])
    assert.deepEqual(kindCounts, { 动态: 8, 静态: 18 })
    assert.deepEqual(source.slice(8).map(item => item.id), themeMaterials[theme].stickers)
  }
  const favorites = inScope(index, 'travel', '收藏', ['draw/sunny', 'fluent/sun', 'missing', 'draw/coffee', 'draw/moon-rising'])
  const filters = { ...noFilters, topic: '天气星空', subtopic: '晴空', kind: '动态' } as const
  const result = filterCatalog(favorites, filters)
  assert.deepEqual(result.list.map(item => item.id), ['draw/sunny'])
  assert.deepEqual(result.kindCounts, { 动态: 1, 静态: 1 })
  assert.equal(result.topicCounts.get('美食饮品'), 1)
  assert.equal(result.subtopicCounts.get('星月'), 1)
  assert.equal(filterCatalog(favorites, { ...filters, style: '彩色' }).list.length, 0)
  const all = inScope(index, 'travel', '全部', [])
  const search = filterCatalog(all, { ...filters, style: '线稿', query: '日出 SUN' })
  assert.deepEqual(search.list.map(item => item.id), ['draw/sun-rising'])
})

test('素材目录条目唯一，图形与动画都能映射到本地文件', () => {
  assert.ok(catalog.length > 5000)
  assert.equal(new Set(catalog.map(row => row.id)).size, catalog.length)
  for (const item of catalog) {
    assert.ok(item.name && item.group)
    const data = packSticker(item.id)
    assert.equal(data?.svgId, item.id)
    if (item.id.startsWith('noto/')) {
      const raw = files.get('materials/' + item.id + '.json.gz')
      assert.ok(Buffer.isBuffer(raw), item.id)
      const animation = JSON.parse(gunzipSync(raw).toString())
      assert.ok(animation.layers.length && animation.op > animation.ip && animation.fr > 0, item.id)
      assert.ok(!animation.assets?.some(a => a.p), item.id)
      continue
    }
    const svg = files.get('materials/' + data.svgId + '.svg')
    if (isAnimatedPack(item.id)) {
      assert.match(String(svg), /repeatCount="indefinite"/)
      const still = files.get('materials/' + item.id + '.still.svg')
      assert.match(String(still), /^<svg /)
      assert.doesNotMatch(String(still), /<(?:animate|set)/)
    }
    assert.match(String(svg), /^<svg .*viewBox="0 0 \d+ \d+"/)
    assert.doesNotMatch(String(svg), /<script|<foreignObject|javascript:|href="https?:/i)
  }
  assert.equal(catalog.find(row => row.id === 'fluent/cherry-blossom')?.name, '樱花')
  assert.match(catalog.find(row => row.id === 'lucide/camera')?.tags ?? '', /旅行/)
  assert.ok(packSticker('lucide/camera')?.tint)
  for (const invalid of ['../x', 'lucide/../other', 'fluent/x?a', 'https://example.com/s.svg',
    'noto/1f389.gz', 'noto/../../a', 'noto/not-an-id', 'weather/star?v', 'draw/../bell']) {
    assert.equal(packSticker(invalid), undefined)
  }
})

test('九种动态精选均有可用素材，保留来源与许可', () => {
  const live = new Set(catalog.filter(row => isAnimatedPack(row.id)).map(row => row.id))
  assert.ok(live.size >= 900)
  assert.deepEqual(Object.keys(animatedPicks).sort(), Object.keys(THEMES).sort())
  for (const id of [...Object.values(animatedPicks).flat(), ...motionHighlights]) assert.ok(live.has(id), id)
  const credits = String(files.get('materials/credits.txt'))
  for (const name of ['Google Noto', 'CC BY 4.0', 'Bas Milius', 'Vjacheslav Trushkin', 'Bodymovin']) {
    assert.ok(credits.includes(name), name)
  }
})

test('新旧贴纸都可单独保存动效，旧稿默认保留原样', () => {
  for (const id of ['symbol-heart','fluent/camera','lucide/sun','noto/1f98b','draw/coffee','weather/snow']) {
    const original = buildStickerElement(id, {})
    assert.equal(original.data.motion, undefined)
    for (const motion of motionChoices) {
      const item = JSON.parse(JSON.stringify(buildStickerElement(id, { motion })))
      assert.equal(item.data.motion, motion)
      assert.equal(item.data.svgId, original.data.svgId)
      assert.equal(item.width, original.width)
    }
  }
})

test('字效、字体和色板组合独立，保留旧纪念册的六种样式', () => {
  const css = readFileSync('src/art-effects.css', 'utf8')
  const styles = new Set<string>()
  for (const [effect] of effects) {
    assert.ok(css.includes('[data-effect=' + effect + ']'))
    assert.equal(suggestedArt(effect).templateId, effect)
    artFonts.forEach((_, font) => palettes.forEach((_, palette) => {
      styles.add(JSON.stringify(artChoice(effect, font, palette)))
    }))
  }
  assert.equal(styles.size, combinationCount)
  assert.equal(styles.size, 10240)
  for (const id of ['handwritten', 'travel', 'cinema', 'magazine', 'seal', 'calligraphy']) {
    assert.ok(effects.some(effect => effect[0] === id))
  }
})

test('六款中文字体使用本地分片，并随素材分发许可证', () => {
  const css = String(files.get('materials/fonts.css'))
  for (const [,stack] of artFonts.slice(0,6)) {
    assert.ok(css.includes(stack.split('"')[1]), stack)
  }
  const urls = Array.from(css.matchAll(/url\(([^)]+)\)/g))
  assert.ok(urls.length > 6)
  for (const [,url] of urls) {
    assert.match(url, /^\.\/fonts\/[\w.-]+\.woff2$/)
    assert.ok(files.get('materials/' + url.slice(2))?.length)
  }
  const credits = String(files.get('materials/credits.txt'))
  for (const text of ['Microsoft Corporation', 'Lucide', 'Cole Bemis', 'Emojibase', 'SIL OPEN FONT LICENSE']) {
    assert.ok(credits.includes(text), text)
  }
})
