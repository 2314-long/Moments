import { test } from 'node:test'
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

test('素材目录条目唯一，每张都能映射到随应用分发的完整 SVG', () => {
  assert.ok(catalog.length > 5000)
  assert.equal(new Set(catalog.map(row => row.id)).size, catalog.length)
  for (const item of catalog) {
    assert.ok(item.name && item.group)
    const data = packSticker(item.id)
    assert.equal(data?.svgId, item.id)
    const svg = files.get('materials/' + data.svgId + '.svg')
    assert.match(String(svg), /^<svg .*viewBox="0 0 \d+ \d+"/)
    assert.doesNotMatch(String(svg), /<script|<foreignObject|javascript:|href="https?:/i)
  }
  assert.equal(catalog.find(row => row.id === 'fluent/cherry-blossom')?.name, '樱花')
  assert.match(catalog.find(row => row.id === 'lucide/camera')?.tags ?? '', /旅行/)
  assert.ok(packSticker('lucide/camera')?.tint)
  for (const invalid of ['../x', 'lucide/../other', 'fluent/x?a', 'https://example.com/s.svg']) {
    assert.equal(packSticker(invalid), undefined)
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
