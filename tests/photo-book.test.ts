import { freePosition } from '../src/lib/placement.ts'
import { rectsIntersect } from '../src/lib/geometry.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildDuplexSpreads, coverMode, readerScale, shouldTurnPage } from '../src/lib/bookLayout.ts'
import { composeSheets } from '../src/lib/photoBook.ts'
import type { PhotoAsset } from '../src/types/album.ts'

test('演示封面可以选回首张照片，其他纪念册保留原照片或使用主题插画', () => {
  const demo = { id: 'alb_demo_jiuzhaigou', theme: 'travel' as const, coverPhotoId: 'ph_lake_01', photoIds: ['ph_lake_01'] }
  assert.equal(coverMode(demo), 'illustration')
  assert.equal(coverMode({ ...demo, coverMode: 'photo' }), 'photo')
  const book = { ...demo, id: 'my-album' }
  assert.equal(coverMode(book), 'photo')
  assert.equal(coverMode({ ...book, coverMode: 'illustration' }), 'illustration')
  assert.equal(coverMode({ ...book, coverPhotoId: undefined, photoIds: [] }), 'illustration')
})

test('短拖回弹，足够快的短划或越过阈值的慢拖完成翻页', () => {
  assert.equal(shouldTurnPage(0.07, 1), false)
  assert.equal(shouldTurnPage(0.11, 0.18), false)
  assert.equal(shouldTurnPage(0.11, 0.55), true)
  assert.equal(shouldTurnPage(0.3, 0), true)
  assert.equal(shouldTurnPage(0.68, -0.6), false)
})

test('单页、双页都保留书边，横屏受高度限制', () => {
  const page = { width: 720, height: 900 }
  assert.equal(readerScale(390, 620, page, true) * 720, 354)
  assert.equal(readerScale(1024, 800, page, false) * 1440, 912)
  assert.equal(readerScale(1800, 466, page, false) * 900, 450)
})

test('未选照片时仍提供可编辑的双面空白纸', () => {
  const pages = composeSheets([], 'travel', '新册')
  assert.deepEqual(buildDuplexSpreads(pages), [[null, 0], [1, null]])
  assert.ok(pages.every(p => p.elements.length === 0))
})

test('成册时保留每一张选图的顺序，不丢尾组，正反面和跨页都可访问', () => {
  for (let n = 1; n <= 27; n++) {
    const photos = Array.from({ length: n }, (_, i) => ({
      id: 'ph_' + i, width: i % 2 ? 720 : 1440, height: 1080,
    } as PhotoAsset))
    const pages = composeSheets(photos, 'travel', '旅行')
    const ids = pages.flatMap(page => page.elements.flatMap(e => e.kind === 'photo' ? [e.data.photoId] : []))
    assert.deepEqual(ids, photos.map(p => p.id))
    assert.equal(pages.length % 2, 0)
    const visible = buildDuplexSpreads(pages).flat().filter(n => n !== null)
    assert.deepEqual(visible, pages.map((_, index) => index))
    for (let i = 0; i < pages.length; i += 2) {
      assert.equal(pages[i].sheetId, pages[i + 1].sheetId)
      assert.equal(pages[i].sheetSide, 'front')
      assert.equal(pages[i + 1].sheetSide, 'back')
    }
  }
})

test('新增题注会避让旋转照片，空白页保留原始位置', () => {
  const size = { width: 720, height: 900 }
  const photo = { x: 55, y: 80, width: 600, height: 436, rotation: 4 }
  const item = { x: 96, y: 360, width: 340, height: 65 }
  assert.deepEqual(freePosition(item, size, []), { x: 96, y: 360 })
  const placed = { ...item, ...freePosition(item, size, [photo]) }
  assert.equal(rectsIntersect(placed, 0, photo, photo.rotation), false)
  assert.ok(placed.y + placed.height <= 900)
})
