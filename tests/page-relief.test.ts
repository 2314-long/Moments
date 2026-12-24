import { test } from 'node:test'
import assert from 'node:assert/strict'
import { page, photo, text } from '../src/data/demoPhotos.ts'
import { createDemoAlbum } from '../src/data/seed.ts'
import { boundsOf, rectsIntersect } from '../src/lib/geometry.ts'
import { foldAt, planRelief } from '../src/lib/pageRelief.ts'
import { measuredTextHeight } from '../src/lib/textLayout.ts'
import { composeSheets } from '../src/lib/photoBook.ts'
import { THEME_LIST } from '../src/lib/designTokens.ts'
import type { PhotoAsset } from '../src/types/album.ts'

const size = { width:720, height:900 }
const paper = { paper:'plain' as const, color:'#fff' }

test('手指退回同一角度，单页与双页的每个纸雕都回到同一高度', () => {
  for (const single of [false, true]) {
    for (const [outgoing, incoming] of [['front','back'],['source','destination']] as const) {
      assert.equal(foldAt(0,outgoing,single),0)
      assert.equal(foldAt(1,outgoing,single),1)
      assert.equal(foldAt(0,incoming,single),1)
      assert.equal(foldAt(1,incoming,single),0)
      for(let i=0;i<100;i++){
        const t=i/100
        const v=foldAt(t,outgoing,single)
        assert.ok(Math.abs(v-foldAt(1-t,incoming,single)) < 1e-8)
        assert.ok(v>=0 && v<=foldAt(t+.01,outgoing,single))
      }
    }
  }
  assert.equal(foldAt(.5,'front'),1)
  assert.equal(foldAt(.5,'back'),1)
  assert.ok(foldAt(.5,'front',true)<1)
})

test('空白页两面交替装饰，满版照片不再叠加纸景',()=>{
  const blank=page('留白','content',paper,[])
  const first=planRelief(blank,size,0)
  const second=planRelief(blank,size,1)
  assert.ok(first.main && second.main && first.main.x > second.main.x)
  assert.ok(first.band>220 && first.accent && first.second)
  assert.deepEqual(blank.elements,[])
  const full=page('满版','content',paper,[photo('full',{x:0,y:0,...size})])
  assert.deepEqual(planRelief(full,size,0),{band:0,main:undefined,second:undefined,accent:undefined})
})

test('装饰避让演示册内容、旋转相片和折行后的长题字',()=>{
  const pages=[...createDemoAlbum().pages,page('混排','content',paper,[
    photo('tilted',{x:390,y:454,width:244,height:321,rotation:31}),
    text('body','第一行\n第二行\n第三行\n第四行',{x:36,y:620,width:240,height:12,fontSize:36}),
  ])]
  pages.forEach((p,i)=>{
    const {band,main,second,accent}=planRelief(p,size,i)
    for(const el of p.elements){
      if(!el.opacity)continue
      const height=el.kind==='text'||el.kind==='art-text'?Math.max(el.height,measuredTextHeight(el)):el.height
      const box=boundsOf({...el,height},el.rotation)
      if(band>0)assert.ok(box.y+box.height < size.height-band)
      for(const slot of [main,second,accent]){
        if(slot)assert.ok(!rectsIntersect(slot,0,box,0),p.title)
      }
    }
  })
})

test('每种主题的单图、双图和四图自动排版都有空间展开纸景', () => {
  const photos = Array.from({ length: 7 }, (_, i) => ({
    id: 'asset_' + i, width: i % 2 ? 720 : 1440, height: 1080,
  } as PhotoAsset))
  for (const theme of THEME_LIST) {
    const pages = composeSheets(photos, theme.id, '纪念册')
    pages.slice(0, 3).forEach((page, index) => {
      const { main, band } = planRelief(page, size, index)
      assert.ok(main && band > 16, theme.id + ' / ' + page.title)
    })
  }
})
