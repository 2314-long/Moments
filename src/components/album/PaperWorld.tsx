import { memo, useId } from 'react'
import { Cake, Camera, Coffee, GraduationCap, Heart, House, MountainSnow, Send, Sunset } from 'lucide-react'
import type { AlbumTheme } from '@/types/album'
import { CoverArtwork } from './CoverArtwork'
import { CutLake } from './CutLake'
import { Campus } from './Campus'
import { Garden } from './Garden'
import { Party } from './Party'
import { Neighborhood } from './Neighborhood'
import { Pier } from './Pier'
import { CoffeeDesk } from './CoffeeDesk'
import { InkLandscape } from './InkLandscape'
import { Darkroom } from './Darkroom'

const scenery = {
  graduation: Campus, love: Garden, birthday: Party, family: Neighborhood,
  friends: Pier, daily: CoffeeDesk, minimal: InkLandscape, vintage: Darkroom,
}

/**
 * 「湖畔邮局」纸景设计
 * 以相册和来信为主角。1600 × 940 横幅及 375 × 812 竖幅，边景按短边独立缩放。
 * 5 层染色卡纸，从天青 #bed8cf 到湖蓝 #55999b，松针 #22635a、朱红 #bf4f34、
 * 麦黄 #e4aa45，象牙白纸芯 #fff2cf 与褐墨 #603e2d。纤维颗粒独立于字和照片。
 * 左上 50° 暖光，0.3 补光，切面 1–2 px，接触和投影分开。远山与近叶柔焦，书页始终清晰。
 * 从远山、湖岸到折屋、插片松和花丛依次起折，相邻折线间隔 80–160 ms，回弹约 4°。
 * 热气球、纸船和炊烟分别沿风、水和烟道运动。静音，减少动态时直接显示展开态。
 */
const fir = [
  ['#326960', '#1e514c', '#548273', '#95b080'],
  ['#63864a', '#3b6742', '#89a451', '#d8ce77'],
  ['#548d7d', '#366f69', '#78a793', '#c0cca0'],
  ['#d69136', '#ad632f', '#e9ad43', '#ffda84'],
]

export function Pine({ x, y, h, tone = 0 }: { x:number; y:number; h:number; tone?:number }) {
  const [a,b,c,d] = fir[tone]
  return <g transform={`translate(${x} ${y}) scale(${h/160})`}>
    <path d="M-13 0l70-18 28 7-70 14Z" fill="#304435" opacity=".31"/>
    <path d="M-6 0v-41H5V0" fill="#855437"/><path d="M0 0v-34h5V0" fill="#573d2e"/>
    {[0,1,2].map((n) => <g key={n} transform={`translate(0 ${-19-35*n}) scale(${1-.13*n})`}>
      <path d="M-53-3L0-93 53-3Q21 7 0 3Q-32 6-53-3Z" fill={b} stroke="#364c34" strokeWidth="1.6"/>
      <path d="M-52-5L0-94 50-6Q18 1 0-2Q-31 2-52-5" fill={a}/>
      <path d="M0-94L14 0 49-6Z" fill={b}/>
      <path d="M0-94L-20 1 -52-5Z" fill={c}/>
      <path d="M0-94L-52-5 -46-9Z" fill={d}/>
      <path d="M-6-23L-12-8 2-4 0-93Z" fill={c}/>
      <path d="M-31-23l8-9 -4 13ZM-23-15l9-11 -4 14ZM21-18l-6-13 11 9Z" fill={d} opacity=".8"/>
    </g>)}
  </g>
}

function Grove({ trees }: { trees: [number, number, number, number?][] }) {
  return <g className="paper-grove">{trees.map(([x,y,h,tone],i)=><Pine key={i} {...{x,y,h,tone}} />)}</g>
}

export function Peak({ x, y, scale, shade = false }: { x:number; y:number; scale:number; shade?:boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-237 225L-128 118 -104 109 -36 29 0 0 55 63 76 75 112 126 151 140 246 225Z" fill={shade?'#5b8586':'#85a59b'} stroke="#596e66" strokeWidth="1.6"/>
    <path d="M-235 224L-126 118 -104 110 -36 30 0 0 -49 101 -53 134 -143 225" fill={shade?'#769e94':'#9eb6a0'}/>
    <path d="M-80 225L0 0 55 64 77 76 111 127 151 141 245 225 133 225 68 148 77 190 13 101 17 154Z" fill={shade?'#416f77':'#658b88'}/>
    <path d="M-97 108L-36 30 0 0 54 62 77 77 100 112 63 91 57 103 39 81 28 110 3 69 -24 99 -24 72 -71 127 -62 88Z" fill="#395555" opacity=".46"/>
    <path d="M-107 112L-37 29 0-1 56 62 78 76 101 110 63 84 57 95 39 74 27 103 2 63 -23 91 -23 64 -72 118 -61 80Z" fill="#f8efd5"/>
    <path d="M0 0L57 63 78 76 101 110 63 84 57 95 39 74 27 103 2 63Z" fill="#c2d3c8"/>
    <path d="M-102 108L-36 29 0 0 -45 51Z" fill="#fff8db"/>
  </g>
}

function Coast() {
  return <svg className="valley" viewBox="0 0 1600 940" preserveAspectRatio="none">
    <g className="ridge high-ridge">
      <path d="M-30 241Q78 126 198 226L307 159 457 224 609 118 731 161 870 96 974 177Q1143 101 1300 225L1517 147 1630 195V600H-30Z" fill="#abc1aa"/>
      <Peak x={327} y={78} scale={1.4}/>
      <Peak x={553} y={124} scale={1.29} shade/>
      <Peak x={916} y={105} scale={1.3} />
      <Peak x={1517} y={110} scale={1.52}/>
      <Peak x={1343} y={151} scale={1.14} shade/>
      <Peak x={75} y={190} scale={1.05}/>
    </g>
    <g className="ridge mid-ridge">
      <path d="M-5 263Q122 238 355 372Q599 147 891 293Q1250 124 1620 327V788H-5Z" fill="#406a62" stroke="#d9d5a8" strokeWidth="4"/>
      <path d="M-5 299C187 240 299 372 601 426Q1069 370 1164 336Q1425 216 1620 307V680H-5Z" fill="#789766" stroke="#2f5954" strokeWidth="6"/>
      <path d="M-5 306C180 246 299 379 601 431Q1069 375 1164 341Q1425 221 1620 312" fill="none" stroke="#b3bb75" strokeWidth="4"/>
      <path d="M-10 367L175 398Q354 478 708 464Q1207 388 1610 348V660H-10Z" fill="#abc17c"/>
      <path d="M-10 402 Q340 498 743 476Q1390 385 1610 393V950H-10Z" fill="#f1d99d"/>
      <path d="M-10 415Q386 510 743 487Q1390 396 1610 406V950H-10Z" fill="#76b5af"/>
      <path d="M-10 477Q347 546 726 507Q1413 426 1610 440V950H-10Z" fill="#589d9c"/>
      <path d="M-10 560Q231 499 484 564T951 610T1610 527V950H-10Z" fill="#68adac"/>
      <path d="M0 654Q302 516 671 640T1600 551V950H0Z" fill="#509393"/>
      {Array.from({length:52},(_,i)=><path key={i} d={`M${(i*377)%1600} ${510+(i*113)%408}q${15+i%3*10} -3 ${32+i%3*20} 0q-19 4 -${32+i%3*20} 0`} fill={i%3?'#bee1cc':'#326d72'} opacity=".48"/>)}
    </g>
    <g className="ridge low-ridge">
      <path d="M-20 484Q464 511 338 591T483 747Q680 793 725 953H-20Z M1620 535Q1399 532 1188 720T838 960H1620Z" fill="#e2c183" stroke="#2b6e68" strokeWidth="5"/>
      <path d="M-20 477Q456 501 318 590T465 751Q620 787 709 953H-20Z M1620 525Q1399 521 1171 723T855 976H1620Z" fill="#a6b358" stroke="#577140" strokeWidth="3"/>
      <path d="M-20 541Q237 548 229 652Q254 705 428 770T651 953H-20Z M1620 561Q1421 557 1220 760T899 976H1620Z" fill="#739755" stroke="#c1c678" strokeWidth="4"/>
      <path d="M-20 736Q194 605 432 805Q534 886 759 963H-20Z M1620 728Q1401 605 1165 815Q1058 872 856 959H1620Z" fill="#40775d" stroke="#305841" strokeWidth="4"/>
    </g>
  </svg>
}

function Cottage() {
  return <g transform="translate(168 425) rotate(-4)">
    <path d="M-83-6L21-59 163-11 56 26Z" fill="#4e532f" opacity=".55"/>
    <path d="M-16-80h75v80h-75Z" fill="#cb9d63"/>
    <path d="M-83 0v-74l39-41 40 41V0Z" fill="#ffe2ab" stroke="#805330" strokeWidth="2"/>
    <path d="M-86-59L-45-97 -4-59V-72L-44-116 -83-77Z" fill="#ba7949"/>
    <path d="M-20-3v-45h-23v45" fill="#915234" stroke="#b0763f" strokeWidth="3"/>
    <circle cx="-36" cy="-22" r="2.2" fill="#f4be55"/>
    <path d="M-83-4h80M-6-4h63" stroke="#bb5b3a" strokeWidth="8"/>
    {[[-71,-45],[9,-48],[35,-48]].map(([x,y])=><g key={x} transform={`translate(${x} ${y})`}>
      <path d="M-2-2H17V22H-2Z" fill="#4d5443" stroke="#f4d391" strokeWidth="3"/>
      <path d="M7 0v20M0 10h15" fill="none" stroke="#f6c983" strokeWidth="2.7"/>
    </g>)}
    <circle cx="-44" cy="-71" r="9" fill="#475547" stroke="#cb7546" strokeWidth="4"/>
    <path d="M-93-72L-45-125 26-125 72-69 -1-62 -44-108 -88-61Z" fill="#713c2e"/>
    <path d="M-47-125H26L71-70H-2Z" fill="#b7452e"/>
    <path d="M-92-71L-45-125 -1-70 -8-67 -45-112 -86-66Z" fill="#f07c42" stroke="#ffb15f" strokeWidth="2"/>
    {[0,1,2].map(i=><path key={i} d={`M${-36+i*12} ${-113+14*i}h60`} stroke="#e16a39" strokeWidth="5" strokeDasharray="16 3"/>)}
    <path d="M9-111v-31h16v43Z" fill="#91513c"/><path d="M6-142h22" stroke="#c26a44" strokeWidth="7"/>
    {[0,1,2].map(i=><path key={i} className="paper-smoke" style={{animationDelay:-i*1.55+'s'}} d="M13-153q-10-6 0-14q-1-11 12-9q12 3 5 12q8 8-2 13Z" fill="#fcf0cc"/>)}
  </g>
}

function Shore({ east }: {east?:boolean}) {
  return <svg className={'shore '+(east?'east':'west')} viewBox="0 0 400 660">
    <Grove trees={east?[[207,246,165,2],[260,246,210,0],[316,245,152,1],[177,270,120,1],[381,230,258,0],[338,280,187,2]]:[[10,284,246,2],[49,293,174,0],[129,255,159,1],[217,266,173,0],[299,256,135,2],[159,274,128,2]]}/>
    <path d="M-25 268Q215 194 414 282V674H-25Z" fill="#637e3c" stroke="#455d38" strokeWidth="3"/>
    <path d="M-25 269Q181 212 414 282L415 462Q203 342 -25 466Z" fill="#a4aa52"/>
    <path d="M-20 407Q151 278 414 378V646H-20Z" fill="#829848" stroke="#b7bc64" strokeWidth="5"/>
    {!east && <>
      <Grove trees={[[249,358,165,1],[57,382,212,0],[9,401,180,1],[283,384,120,3]]}/>
      <path d="M134 420Q289 440 232 499Q129 555 233 657H119Q67 553 202 487Q249 464 134 420" fill="#eac788"/>
      <Cottage/>
    </>}
    {east && <Grove trees={[[214,351,152,3],[298,362,196,1],[366,381,267,0],[161,377,147,2],[280,406,182,2]]}/>}
    {Array.from({length:21},(_,i)=><path key={i} transform={`translate(${i*163%397} ${438+i*71%142}) rotate(${i%2?3:-14})`} d="M-6 0l-6-12 10 8 1-14 4 13 9-8 -5 13Z" fill={i%3?'#c7be64':'#456944'}/>)}
    <Grove trees={east?[[149,517,208,1],[246,478,234,0],[364,505,250,1],[305,535,174,3],[200,549,148,2]]:[[300,526,120,1],[30,494,160,3],[92,515,105,1],[354,514,194,0]]}/>
    <path d="M-19 550Q234 486 439 529V680H-19Z" fill="#3a7056"/>
  </svg>
}

function Spray({x,y,angle,size,tone}:{x:number; y:number; angle:number; size:number; tone:number}) {
  const [a,b,c] = fir[tone]
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
    <path d="M0 5Q-15-75 0-151" fill="none" stroke={b} strokeWidth="6"/>
    {[0,1,2,3,4,5,6].map(i=><g key={i} transform={`translate(-5 ${-28-17*i}) rotate(${(i%2?-1:1)*(74-6*i)}) scale(${1-i*.059})`}>
      <path d="M0 3Q-44-31 -3-83Q38-42 0 3" fill={b} stroke="#324734" strokeWidth="1.6"/>
      <path d="M-1-1Q-42-35 -3-83L2-27Z" fill={c}/>
      <path d="M0-2L-3-83Q33-41 0-2" fill={a}/>
      <path d="M-1 0L-3-70 2-23Z" fill="#ece59f" opacity=".55"/>
    </g>)}
  </g>
}

function Flower({x,y,size,tone}:{x:number; y:number; size:number; tone:number}) {
  const [light,base,core] = [['#ff864b','#c4452d','#ffda80'],['#fff4ce','#e9c994','#e69530'],['#ffca52','#e68b2a','#a84932']][tone]
  return <g transform={`translate(${x} ${y}) scale(${size}) rotate(${x%30})`}>
    <g className="paper-petals">
      {Array.from({length:7},(_,i)=><g key={i} transform={`rotate(${i*360/7})`}>
        <path d="M0 0Q-30-32 -18-48Q-12-59 2-54Q18-55 19-43Q17-20 0 0" fill={base} stroke="#9e592f" strokeWidth="1.8"/>
        <path d="M0 0Q-31-40 -13-52Q-7-57 3-53Z" fill={light}/>
        <path d="M-9-51Q-4-54 4-51L-4-49Z" fill="#ffefae"/>
      </g>)}
      <circle cy="3" r="20" fill="#854229"/>
      <circle r="18" fill={core} stroke="#ffdd8a" strokeWidth="2"/>
      <path d="M-6-6h4M6-4h4M-6 7h5M2 4h4" stroke="#8c5027" strokeWidth="4"/>
    </g>
  </g>
}

function Bouquet({ east }: {east?:boolean}) {
  return <svg className={'bouquet '+(east?'east':'west')} viewBox="0 0 565 353">
    <g transform={east?'translate(565) scale(-1 1)':undefined}>
      <path d="M-25 90Q15 40 78 134Q183 123 235 227T432 307L562 368H-25Z" fill="#24564b"/>
      <Spray x={94} y={239} size={1.3} angle={-25} tone={2}/>
      <Spray x={149} y={263} size={1.18} angle={22} tone={1}/>
      <Spray x={282} y={342} size={1.06} angle={-10} tone={0}/>
      <Spray x={314} y={339} size={.99} angle={42} tone={1}/>
      <Spray x={388} y={374} size={.92} angle={59} tone={2}/>
      <Flower x={70} y={162} size={east ? .91 : 1.16} tone={east?2:0}/>
      <Flower x={155} y={208} size={.65} tone={1}/>
      <Flower x={242} y={247} size={.57} tone={east?0:2}/>
      <Flower x={364} y={298} size={.71} tone={east?1:0}/>
      <g className="near-leaves">
        <Spray x={40} y={378} size={1.34} angle={-18} tone={0}/>
        <Spray x={56} y={384} size={1.36} angle={50} tone={east?2:1}/>
        <Spray x={269} y={388} size={.92} angle={-47} tone={2}/>
        <Flower x={119} y={309} size={1.07} tone={east?0:2}/>
        <Flower x={268} y={356} size={.8} tone={1}/>
      </g>
    </g>
  </svg>
}

export function Balloon({ inset = false }: { inset?: boolean }) {
  return <svg className={inset ? undefined : 'airmail'} viewBox="0 0 140 182">
    <path d="M46 107L58 148H82L94 107M70 115V147" stroke="#805333" strokeWidth="3" fill="none"/>
    <path d="M55 145H85L81 166L59 166Z" fill="#bd7640" stroke="#77422d" strokeWidth="2"/>
    <path d="M57 145H68V165H59Z" fill="#edac4e"/>
    <path d="M54 145H86" stroke="#83402c" strokeWidth="6"/>
    <path d="M54 120C32 99 10 85 10 53C10-11 130-11 130 53C130 85 109 99 86 120Z" fill="#cb4b36" stroke="#823e29" strokeWidth="2.6"/>
    <path d="M53 118Q27 95 18 77Q1 30 41 15C16 38 18 70 53 118" fill="#f38148"/>
    <path d="M58 120C6 60 26 7 70 5C49 12 38 72 63 119M80 119C101 67 92 9 70 5C116 7 134 56 86 119" fill="#fff0bc"/>
    <path d="M70 5C92 24 96 62 77 119H69Z" fill="#ae392c"/>
    <path d="M70 6C140 3 152 75 86 119C128 72 126 19 70 6" fill="#8d3526"/>
    <path d="M11 53C13 17 48 2 75 7C30 9 22 33 11 53" fill="#ffcb89"/>
    <path d="M53 117h34v9H53Z" fill="#e7a345" stroke="#833f2c" strokeWidth="2"/>
  </svg>
}

export function PaperBoat({ inset = false }: { inset?: boolean }) {
  return <svg className={inset ? undefined : 'lake-boat'} viewBox="0 0 180 144">
    <path d="M15 123Q78 111 175 126L140 132 64 130Z" fill="#2f6362" opacity=".65"/>
    <path d="M21 102L147 96 126 118 53 120Z" fill="#ce5035" stroke="#733d2b" strokeWidth="2"/>
    <path d="M29 105L141 99 106 109 48 113Z" fill="#f9cc87"/>
    <path d="M83 100L81 8" stroke="#7d5133" strokeWidth="4"/>
    <path d="M76 14L71 93 12 96Z" fill="#fff3d3" stroke="#987146" strokeWidth="1.5"/>
    <path d="M76 14L71 93 51 85Z" fill="#d5b780"/>
    <path d="M90 31L139 87 92 91Z" fill="#e6a145" stroke="#995339" strokeWidth="2"/>
    <path d="M91 50L114 71 92 72Z" fill="#f8e5ae"/>
    <path d="M82 8L111 16 82 25Z" fill="#bb442f"/>
    <path d="M0 123h37M106 136h55M38 131h32" stroke="#badacf" strokeWidth="3"/>
  </svg>
}

function Cloud({n}:{n:number}) {
  return <svg className={'snip-cloud cloud-'+n} viewBox="0 0 257 91">
    <path d="M7 77Q-3 48 39 51Q51 18 91 32Q137-29 187 37Q214 30 222 57Q252 55 251 77Z" fill="#fff4da" stroke="#ddc69f" strokeWidth="2"/>
    <path d="M48 78Q57 51 96 55Q123 35 148 60Q174 59 180 78Z" fill="#e8d8b7"/>
    <path d="M42 74Q51 49 93 52Q121 28 150 59Q175 58 180 74Z" fill="#faf1d9"/>
  </svg>
}

/** Decorative scenery never takes focus or intercepts the book's pointer gestures. */
export const PaperWorld = memo(function PaperWorld({theme = 'travel', quiet = false}: { theme?: AlbumTheme; quiet?: boolean }) {
  const id = 'bank-' + useId().replace(/:/g,'')
  if (theme !== 'travel') {
    const Scene = scenery[theme]
    return <div key={theme} aria-hidden="true" className={'paper-world sc-world'+(quiet?' quiet':'')} data-season={theme}>
      <div className="sc-stage"><Scene/></div>
      <div className="grain"/>
    </div>
  }
  return <div aria-hidden="true" className={'paper-world'+(quiet?' quiet':'')} data-season={theme}>
    <svg className="bank-mask" width="0" height="0">
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d="M0 0H1V.378Q.94 .384 .84 .497Q.854 .556 .94 .608L1 .773V1H0Z"/>
        </clipPath>
      </defs>
    </svg>
    {!quiet && <>
      <div className="sun-cut"/>
      <Cloud n={1}/><Cloud n={2}/><Cloud n={3}/>
      <Coast />
      <Balloon/>
      <div className="bank west" style={{clipPath:'url(#'+id+')'}}><Shore/></div>
      <div className="bank east" style={{clipPath:'url(#'+id+')'}}><Shore east/></div>
      <PaperBoat/>
    </>}
    <Bouquet/><Bouquet east/>
    <div className="grain" />
  </div>
})

/** 扉页上三道独立折线，读者翻回首页时也能重新展开。 */
export function Foldout({ theme }: {theme: AlbumTheme}) {
  return <div className="paper-foldout" data-design={theme} aria-hidden="true">
    <div className="popup-foot" />
    <svg className="popup-foliage" viewBox="0 0 480 350">
      <Spray x={196} y={324} size={1.42} tone={1} angle={-31}/>
      <Spray x={246} y={325} size={1.52} tone={2} angle={41}/>
      <Spray x={178} y={320} size={.97} tone={2} angle={-61}/>
    </svg>
    <div className="popup-picture">
      {theme === 'travel' ? <CutLake /> : <CoverArtwork theme={theme} src={null}/>}
    </div>
    <svg className="popup-fringe" viewBox="0 0 480 350">
      <Spray x={200} y={330} angle={-64} size={.68} tone={0}/>
      <Spray x={295} y={337} angle={59} size={.71} tone={1}/>
      <Flower x={137} y={286} size={.67} tone={0}/>
      <Flower x={195} y={309} size={.42} tone={1}/>
      <Flower x={318} y={294} size={.57} tone={2}/>
    </svg>
  </div>
}

export function BookMark() {
  return <svg viewBox="0 0 52 45" aria-hidden="true">
    <path d="M2 9L24 14L27 13L50 9L49 38L26 43L2 38Z" fill="#205944" stroke="#443927" strokeWidth="2"/>
    <path d="M6 4L26 10L46 4V33L26 40L6 33Z" fill="#fff0cf" stroke="#855830" strokeWidth="1.6"/>
    <path d="M26 10L46 4V33L26 40Z" fill="#dfc596"/>
    <path d="M11 15l10 3M11 22l10 3M31 26l10-3" stroke="#b47941" strokeWidth="2.5"/>
    <path d="M31 8L39 6V21L35 17L31 22Z" fill="#b3442d"/>
  </svg>
}

const stampIcons = {
  travel: MountainSnow, graduation: GraduationCap, love: Heart, birthday: Cake, family: House,
  friends: Send, daily: Coffee, minimal: Sunset, vintage: Camera,
}

export function LetterStamp({ mark, theme }: {mark:string; theme:AlbumTheme}) {
  const Icon = stampIcons[theme]
  return <svg className="letter-stamp" viewBox="0 0 135 86" aria-hidden="true">
    <g stroke="currentColor" fill="none">
      <path strokeWidth="2.6" d="M79 43a36 36 0 1 1-72 0a36 36 0 1 1 72 0Z"/>
      <circle cx="43" cy="43" r="31" strokeWidth="1.4" strokeDasharray="3 2"/>
      <Icon x={22} y={17} size={42} strokeWidth={1.55}/>
      {[0,1,2].map(i=><path key={i} transform={`translate(0 ${i*9})`} d="M70 28Q85 19 102 29T136 28" strokeWidth="2"/>)}
    </g>
    <text x="43" y="70" textAnchor="middle" fontSize="10" fontFamily="Georgia" fill="currentColor">{mark}</text>
  </svg>
}
