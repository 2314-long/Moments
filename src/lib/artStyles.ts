import { FONT_STACK } from './designTokens'
import type { ArtTextElement } from '@/types/album'

export const artFonts = [
  ['马善政', FONT_STACK.hand],
  ['站酷小薇', '"ZCOOL XiaoWei", ' + FONT_STACK.serif],
  ['站酷快乐', '"ZCOOL KuaiLe", ' + FONT_STACK.sans],
  ['站酷庆科黄油', '"ZCOOL QingKe HuangYou", ' + FONT_STACK.sans],
  ['龙藏体', '"Long Cang", ' + FONT_STACK.hand],
  ['志莽行书', '"Zhi Mang Xing", ' + FONT_STACK.hand],
  ['经典宋体', FONT_STACK.serif],
  ['简洁黑体', FONT_STACK.sans],
] as const

// 每组颜色分别控制正文和装饰，保存时写入颜色值，避免以后调整色板改变旧书。
export const palettes = [
  ['松石','184d48','c08c48'],['山茶','a52c40','e69991'],['蓝晒','194c87','84b8d0'],['可可','56321d','bf8666'],
  ['麦田','845214','edbd44'],['靛紫','473173','c2a4de'],['西瓜','ae2940','78bc92'],['丹青','263a4c','c76242'],
  ['莓果','782149','d982ac'],['春野','37553a','aec88d'],['琥珀','983c16','ffb549'],['海盐','145472','60c4bb'],
  ['柏林','244940','86a894'],['陶土','873b32','e6a55e'],['鸢尾','53398e','f29e75'],['铅笔','373a42','a8b3c2'],
  ['桃花','8b3654','e9b69a'],['乌龙','594b31','afbb84'],['晚风','40427b','a7b7df'],['朱砂','ae3422','e58150'],
  ['绣球','405491','d7a4d0'],['洋红','a81567','f68cb7'],['柠檬','575d22','dbca45'],['雾霭','44495b','99a2b1'],
  ['圣诞','19513b','c74238'],['爵士','30283f','d4a449'],['沙丘','82532c','c7b387'],['夜航','183758','e48262'],
  ['茉莉','316247','cfbd76'],['咖啡','492818','d0a889'],['珊瑚','ac392d','ef8873'],['薰衣草','664286','b896ce'],
  ['湖蓝','085683','72a6ec'],['薄荷','11645c','6bc7a2'],['蔷薇','963152','efabb9'],['橄榄','525525','a89d55'],
  ['钢蓝','334868','68bdcd'],['黑金','25231f','b8924b'],['绛红','721a27','be864e'],['青瓷','265859','79a4a1'],
] as const

// 样式标识持久化，显示名和排序可调整。后两项为推荐字体与色板。
export const effects = [
  ['letterpress','活版凸印',1,7], ['marker','荧光笔',4,4], ['postmark','邮戳',0,38], ['pop','漫画贴纸',2,10],
  ['ribbon','剪尾缎带',1,1], ['glaze','琉璃渐变',3,11], ['film','胶片字幕',7,37], ['wave','海浪线',4,2],
  ['seal','篆印',0,19], ['stitch','布标',1,12], ['shadow','长投影',2,5], ['ticket','车票',3,27],
  ['brush','水彩刷痕',5,9], ['neon','霓虹灯',3,21], ['outline','镂空描边',7,7], ['double','复古双线',6,13],
  ['tape','半透胶带',4,17], ['capsule','糖果胶囊',2,20], ['notebook','横线笔记',4,2], ['fold','折角便条',0,22],
  ['label','双色标签',7,19], ['deco','装饰画框',1,37], ['echo','双色错版',3,31], ['dots','波点手账',2,6],
  ['serif','书页题签',6,3], ['candy','条纹糖纸',2,34], ['handwritten','手写下划线',4,0], ['travel','旅行手记',0,11],
  ['cinema','电影字幕',7,38], ['magazine','杂志边栏',7,19], ['calligraphy','墨迹',5,15], ['twinkle','星光',1,25],
] as const
export type ArtEffect = typeof effects[number][0]
export type ArtChoice = Pick<ArtTextElement['data'], 'templateId' | 'fontFamily' | 'fontWeight' | 'color' | 'accentColor'>
export const combinationCount = effects.length * palettes.length * artFonts.length

export function artChoice(templateId: ArtEffect, font: number, palette: number): ArtChoice {
  const [,primary,secondary] = palettes[palette]
  return { templateId, fontFamily: artFonts[font][1], fontWeight: font >= 6 ? 700 : 400,
    color: '#' + primary, accentColor: '#' + secondary }
}

export function suggestedArt(id: ArtEffect) {
  const [, , font, palette] = effects.find(e => e[0] === id) ?? effects[0]
  return artChoice(id, font, palette)
}

export function resizeArt(element: ArtTextElement, choice: ArtChoice, text: string): ArtTextElement {
  const seal = choice.templateId === 'seal'
  const changedShape = (element.data.templateId === 'seal') !== seal
  return {
    ...element, width: changedShape ? (seal ? 180 : Math.min(430, Math.max(180, 710 - element.x))) : element.width,
    data: { ...element.data, ...choice, text, fontSize: changedShape ? (seal ? 54 : 42) : element.data.fontSize },
  }
}
