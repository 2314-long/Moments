import type { AlbumTheme } from '@/types/album'
import { Blossom } from '../album/Garden'
import { Gift } from '../album/Party'
import { House, AppleTree } from '../album/Neighborhood'
import { FerrisWheel } from '../album/Pier'
import { Crane } from '../album/InkLandscape'
import { Balloon, PaperBoat, Pine, Peak } from '../album/PaperWorld'
import { Dial, ivory, party, place, seq, Sprig } from '../album/SceneParts'

type Art = { theme: AlbumTheme; alternate: boolean }
const colors: Record<AlbumTheme, [string, string, string, string]> = {
  travel: ['#9dbeae','#56a8a1','#286d65','#e3c475'],
  graduation: ['#c19b76','#697f8b','#283e56','#e4b659'],
  love: ['#f3c0ac','#e09088','#a94053','#ffc88e'],
  birthday: ['#f6bf75','#dc7255','#429890','#ffdda1'],
  family: ['#ddad64','#95a35c','#3d7051','#f5d99e'],
  friends: ['#98d3c5','#359ba3','#f0b369','#fff1ce'],
  daily: ['#e4c696','#93b29c','#436e5e','#f3e3c7'],
  minimal: ['#c4c6b6','#6a8b8e','#2d5057','#d9af71'],
  vintage: ['#d1a06a','#b77643','#543828','#f8d393'],
}

// 各层交错裁切，跨页的两端都接到相同的高度。
export function Backdrop({ theme, alternate }: Art) {
  const [far, mid] = colors[theme]
  return <svg viewBox="0 0 720 250" preserveAspectRatio="none">
    {theme === 'travel' ? <>
      <path d="M-2 128L123 38 212 108 357 13 431 79 500 55 724 128V258H-2" fill={far}/>
      <Peak x={alternate?244:481} y={3} scale={.91}/>
      <Peak x={alternate?504:234} y={51} scale={.77} shade/>
    </> : theme === 'graduation' ? <>
      {seq(13).map(i=><g key={i} transform={place(i*61,82+i*71%52)}>
        <path d="M-32 0H32V219H-32" fill={i%2?'#cf8a61':'#e3b174'}/>
        <path d="M-34 0L0-46 34 0Z" fill={i%2?mid:'#445569'}/>
        <path d="M-14 10v29M12 10v29" stroke={ivory} strokeWidth="10"/>
      </g>)}
    </> : theme === 'daily' || theme === 'vintage' ? <>
      <path d="M-8 76L286 21 490 95 736 18V280H-8" fill={far}/>
      {seq(8).map(i=><path key={i} d={'M-6 '+(100+i*23)+'l350-63'} stroke={ivory} strokeWidth="2" opacity=".59"/>)}
      <path d="M442 103l185-60 9 19-185 61Z" fill="#a35936" opacity=".62"/>
    </> : <>
      <path d="M-10 114Q101-17 261 84T561 66Q630-10 731 114V263H-10" fill={far}/>
      <path d="M-1 124Q87 16 193 68T390 122Q578 6 722 124V257H-1" fill={mid} opacity=".61"/>
    </>}
    <path d="M-6 130Q114 85 245 132T501 132T726 130V263H-6" fill={mid} stroke={ivory} strokeWidth="4"/>
    {(theme==='travel'||theme==='friends') && seq(15).map(i=>
      <path key={i} transform={place(i*157%700,168+i*61%72)} d="M0 0q28-6 60 0q-23 5-60 0" fill={ivory} opacity=".68"/>)}
  </svg>
}

export function Foreground({ theme, alternate }: Art) {
  const [,mid,dark,light] = colors[theme]
  return <svg viewBox="0 0 720 124" preserveAspectRatio="none">
    {theme === 'vintage' ? <>
      <path d="M-5 17H730V130H-5Z" fill={dark} />
      <path d="M0 32H725M0 113H725" stroke={light} strokeDasharray="14 9" strokeWidth="10"/>
      {seq(8).map(i=><path key={i} d={'M'+(i*95+6)+' 45h81v55h-81Z'} fill={mid}/>)}
    </> : theme === 'birthday' ? <>
      <path d="M-10 42H731V130H-10" fill={dark}/>
      {seq(12).map(i=><g key={i} transform={place(i*60,37)}>
        <path d="M0 0a30 32 0 0 1 60 0Q34 86 0 0" fill={ivory}/>
        <circle cx="30" cy="40" r="11" fill={party[i%5]}/>
      </g>)}
    </> : <>
      <path d={alternate?'M-10 46Q120 104 362 43T730 46V130H-10':'M-10 46Q92-10 302 60T730 46V130H-10'} fill={dark} stroke={light} strokeWidth="5"/>
      <path d="M-5 94Q173 48 291 88T731 88V132H-5" fill="#261d2628"/>
      {theme === 'daily' && <path d="M-2 92H724" stroke={light} strokeDasharray="14 8" strokeWidth="4"/>}
      {theme === 'family' && seq(26).map(i=><path key={i} d={'M'+(i*29-10)+' 158v-64l11-17 11 17v64'} fill={light}/>)}
    </>}
  </svg>
}

function Heart() {
  return <>
    <path d="M0 48C-110-21-27-83 0-37C27-83 110-21 0 48Z" fill="#b9394c" stroke="#803434" strokeWidth="1.4"/>
    <path d="M0 48C-110-21-27-83 0-37Z" fill="#f37572"/>
    <path d="M-50-17Q-41-53-15-41Q-40-37-50-17" fill="#ffc4a4"/>
  </>
}

// 画幅 300 × 300，脚下 1/6 留给前景挡片。
export function Subject({ theme, alternate }: Art) {
  switch(theme) {
    case 'travel': return alternate
      ? <g className="relief-boat"><svg x="14" y="75" width="270" height="216"><PaperBoat inset/></svg></g>
      : <g className="relief-drift">
        <svg x="53" y="18" width="195" height="248"><Balloon inset/></svg>
        <path d="M15 204Q14 190 46 190Q59 163 81 186Q107 184 116 204Z" stroke="#c89962" strokeWidth="2" fill={ivory}/>
      </g>
    case 'graduation': return alternate ? <g transform="rotate(-12 150 150)">
      <path d="M67 107V190Q144 242 233 190V107" fill="#23364c" stroke="#132332" strokeWidth="4"/>
      <path d="M12 113L150 56 288 113 150 169Z" fill="#475676" stroke="#edbd5f" strokeWidth="6"/>
      <path d="M23 113L150 61V113Z" fill="#788bab"/>
      <path d="M150 113L252 136" stroke="#ffce6c" strokeWidth="7" fill="none"/>
      <g className="relief-tassel">
        <path d="M252 136V198" stroke="#ffce6c" strokeWidth="7"/>
        <path d="M252 183L233 237H269Z" fill="#ec9f3e"/>
      </g>
      <circle cx="150" cy="110" r="10" fill={ivory}/>
    </g> : <>
      <path d="M56 285V107H244V285" fill="#c56b42" stroke="#75402d" strokeWidth="4"/>
      <path d="M197 107H244V285H197" fill="#8d4335"/>
      <path d="M28 107L150 7 272 107Z" fill="#223957" stroke="#e9bd78" strokeWidth="5"/>
      <path d="M32 105L150 7 129 105Z" fill="#586f86"/>
      <path d="M41 111H260M50 254H250" stroke={ivory} strokeWidth="12"/>
      <g transform="translate(150 181) scale(1.04)"><Dial/></g>
    </>
    case 'love': return alternate ? <>
      <path d="M22 110L145 26 278 110V257H22Z" fill="#c57356"/>
      <g className="relief-letter">
        <path d="M42 64H257V237H42" fill="#ffefca" stroke="#d9aa7d" strokeWidth="4"/>
        <g transform="translate(150 125) scale(.84)"><Heart/></g>
      </g>
      <path d="M22 110L150 190 278 110V257H22Z" fill="#efa780"/>
      <path d="M22 257L150 172 278 257Z" fill="#ffd4a6" stroke="#cf835f" strokeWidth="2"/>
      <circle cx="150" cy="194" r="24" fill="#c13f38" stroke="#ffac6b" strokeWidth="5"/>
    </> : <>
      <g transform="translate(150 135) rotate(10) scale(1.93)" className="sc-cut"><Heart/></g>
      <Blossom x={79} y={209} size={1.04} light/>
      <Blossom x={179} y={232} size={.76} light={false}/>
    </>
    case 'birthday': return alternate ? <g transform="translate(148 113) scale(1.32)"><Gift tone={0}/></g> : <>
      {[-1,0,1].map(i=><g key={i} className="relief-candle" transform={place(150+i*56,122)}>
        <path d="M0 0V-54" stroke={party[i+1]} strokeWidth="18"/>
        <path d="M-8-13l16-11M-8-33l16-11" stroke={ivory} strokeWidth="6"/>
        <path className="relief-flame" d="M0-58Q-28-69 3-106Q26-65 0-58" fill="#ffac26" stroke="#e56d32" strokeWidth="3"/>
      </g>)}
      <rect x="33" y="119" width="234" height="143" rx="14" fill="#dd6156" stroke="#a4433b" strokeWidth="4"/>
      <path d="M33 167H268V206H33" fill="#ffad83"/>
      <path d="M33 145Q30 112 60 112H242Q269 112 267 145Q251 177 232 149T193 149T154 149T115 149T74 149T33 145" fill={ivory}/>
      {seq(6).map(i=><circle key={i} cx={53+i*39} cy="186" r="9" fill={ivory}/>)}
    </>
    case 'family': return alternate ? <g transform="translate(150 278) scale(.74)"><AppleTree/></g>
      : <g transform="translate(150 270) scale(.76)"><House/></g>
    case 'friends': return alternate ? <>
      <path d="M117 278L172 41" stroke="#94552d" strokeWidth="13"/>
      <g transform="translate(151 136) rotate(12)">
        {seq(6).map(i=><path key={i} d={'M0-82L'+(-141+i*47)+' 0q23 35 47 0Z'} fill={i%2?ivory:'#e65d43'} stroke="#ba5735" strokeWidth="2"/>)}
      </g>
      <circle cx="200" cy="212" r="52" fill="#ed8f35" stroke="#ad543a" strokeWidth="4"/>
      <path d="M171 170Q176 203 152 217A52 52 0 0 0 214 263Q182 205 220 167Q192 154 171 170" fill={ivory}/>
    </> : <g transform="translate(79 23) scale(.58)"><FerrisWheel/></g>
    case 'daily': return alternate ? <>
      {[0,1,2].map(i=><g key={i} className="relief-pencil" transform={place(92+i*58,32+i%2*24,1,i*10-10)}>
        <path d="M0 0L19 52V134H-19V52Z" fill={party[i]}/>
        <path d="M-19 52L0 0 19 52Z" fill="#dfab64"/><path d="M-7 20L0 0 7 20Z" fill="#372923"/>
      </g>)}
      <path d="M54 142H252L232 275H74" fill="#518573" stroke="#254e44" strokeWidth="4"/>
      <path d="M52 154H254" stroke={ivory} strokeWidth="13"/>
    </> : <>
      <ellipse cx="152" cy="244" rx="141" ry="29" fill="#e6b069" stroke="#9f6441" strokeWidth="3"/>
      <path d="M222 134Q314 108 265 194L203 214" stroke="#30665d" strokeWidth="19" fill="none"/>
      <path d="M39 118H231V163Q231 243 154 243H114Q39 243 39 160Z" fill="#538e82" stroke="#33584e" strokeWidth="4"/>
      <ellipse cx="135" cy="119" rx="94" ry="19" fill="#894b2b" stroke="#ffe4b5" strokeWidth="9"/>
      <g transform="translate(137 186) scale(.46)"><Heart/></g>
      {[98,130,162].map((x,i)=><path key={x} className="relief-steam" style={{animationDelay:-i*.97+'s'}} d={'M'+x+' 96q-16-19 0-34t0-29'} fill="none" stroke="#a88461" strokeWidth="7" strokeLinecap="round"/>)}
    </>
    case 'minimal': return alternate ? <>
      <path d="M17 222Q132 253 283 216L246 254H65Z" fill="#354d50" stroke="#e9bc74" strokeWidth="3"/>
      <path d="M25 224L78 241H233L272 218" fill="#ae744a"/>
      <path d="M144 34V232" stroke="#41372d" strokeWidth="5"/>
      {[0,1,2].map(i=><g key={i} transform={place(146,37+i*59,1+i*.18)}>
        <path d="M0 0Q12 29 0 48L-79 57Q-45 17 0 0" fill="#eed1a3" stroke="#905b37" strokeWidth="2"/>
        <path d="M0 0L-79 57-14 33Z" fill="#f9eac6"/>
      </g>)}
      <path d="M147 34l48 14-48 11Z" fill="#bc4630"/>
    </> : <>
      <circle r="88" cx="156" cy="132" fill="#cc5238" stroke="#f7af6f" strokeWidth="3"/>
      <g transform="translate(122 166) scale(.63)"><Crane/></g>
    </>
    case 'vintage': return alternate ? <g transform="translate(145 150) scale(1.82)">
      <circle cy="-66" r="11" fill="none" stroke="#ad6c31" strokeWidth="5"/><Dial brass/>
    </g> : <g transform="rotate(-7 150 150)">
      <rect x="19" y="71" width="262" height="164" rx="15" fill="#523224" stroke="#352521" strokeWidth="6"/>
      <path d="M22 105V76H91L106 47H190L204 76H277V105M22 210H277V233H22" fill="#d29955"/>
      {[69,56,41,27].map((r,i)=><circle key={r} r={r} cx="148" cy="151" fill={i%2?'#304342':'#583c29'} stroke="#efc181" strokeWidth="6"/>)}
      <circle className="relief-lens" r="11" cx="129" cy="134" fill={ivory}/><circle r="9" cx="248" cy="91" fill={ivory}/>
    </g>
  }
}

export function Companion({theme,alternate}: Art) {
  switch (theme) {
    case 'travel': return <>
      <Pine x={212} y={257} h={176} tone={1}/>
      <Pine x={104} y={279} h={245}/>
      <Pine x={172} y={277} h={119} tone={3}/>
    </>
    case 'graduation': case 'daily': return <>
      <Sprig x={99} y={278} size={.8} angle={24} gold={theme==='graduation'}/>
      <Sprig x={125} y={285} size={.65} angle={-26} gold={theme==='graduation'}/>
    </>
    case 'love': return <>
      <Sprig x={160} y={263} size={.76} angle={-26}/>
      <Blossom x={190} y={128} size={1.58} light/>
      <Blossom x={81} y={203} size={1.15} light={false}/>
      <Blossom x={209} y={229} size={.79} light/>
    </>
    case 'minimal': return <>
      <path d="M0 271Q42 173 106 194Q212 215 299 283Z" fill="#445f5e" stroke="#f6d18e" strokeWidth="4"/>
      <path d="M113 222Q55 121 156 52M97 158Q179 193 237 130" stroke="#354b4b" strokeWidth="8" fill="none"/>
      {[[154,57,1],[87,108,.73],[212,138,.82],[152,164,.51]].map(([x,y,s])=>
        <g key={x} transform={place(x,y,s)}>
          <path d="M-82 3Q-75-30-44-23Q-13-62 26-30Q59-37 81 3Z" fill="#254749"/>
          <path d="M-74-10Q-48-38-7-16L35-24 77 0Z" fill="#557975"/>
        </g>)}
    </>
    default: return <Subject theme={theme} alternate={!alternate}/>
  }
}

export function Accent({theme,alternate}: Art) {
  if (theme==='love') return <g transform="translate(101 63) rotate(-21)">
    {[-1,1].map(s=><g key={s} className="relief-wing" transform={'scale('+s+' 1)'}>
      <path d="M0 1C64-10 61 48 31 47Q6 43 0 1" fill="#bf3e58"/>
      <path d="M0 8Q10-53 70-47Q84 2 0 8" fill="#ee7370" stroke="#ab4542" strokeWidth="2"/>
      <path d="M6 5L70-47Q84 2 6 5" fill="#f8a18a"/>
      <path d="M0 25Q1-29 16-37" stroke="#704332" strokeWidth="4" fill="none"/>
    </g>)}
  </g>
  if (theme==='friends') return <g transform="translate(114 62) rotate(21)">
    <path d="M0 49C-39 101-79 17-101 66" stroke="#9e623b" strokeWidth="3" fill="none" strokeDasharray="7 4"/>
    <path d="M0-59L-46-16 0 49 46-16Z" fill="#ea6146" stroke="#a45033" strokeWidth="3"/>
    <path d="M0-59V-16H46Z" fill={ivory}/><path d="M0-16V49L-46-16Z" fill="#eeb341"/>
    <path d="M-45 53L-29 72 -27 46Z" fill="#3a968c"/>
  </g>
  if (theme==='vintage') return <g transform="rotate(-12 100 60)">
    <path d="M29 12H170V104H29Z" fill="#f9e0b1" stroke="#995f32" strokeWidth="3"/>
    <path d="M38 21H161V85H38" fill="#875333"/><circle cx="117" cy="45" r="17" fill="#f5bd6a"/>
    <path d="M38 85L77 46 117 82 142 60 161 85" fill="#4f3226"/>
    <path d="M66 4H130V20H66Z" fill="#cf9c62" opacity=".83"/>
  </g>
  if (theme==='minimal' || theme==='family') return <g transform="translate(98 74) scale(.45)"><Crane/></g>
  if (theme==='birthday') return <g transform="rotate(-12 100 50)">
    <path d="M0 8Q98 56 200 8" stroke="#9a5a39" fill="none" strokeWidth="3"/>
    {seq(5).map(i=><path key={i} transform={place(20+i*40,29-(i-2)**2*3.6,1,16-i*8)} d="M-17-2H17L0 42Z" fill={party[i]}/>)}
  </g>
  if (theme==='daily') return <g transform="rotate(24 105 63)">
    <path d="M95 120V26C95-4 138 0 138 27V99C138 130 77 147 77 95V32M115 28V99" stroke="#a7773f" strokeWidth="8" fill="none" strokeLinecap="round"/>
  </g>
  return <g transform={alternate?'translate(200) scale(-1 1)':undefined}>
    <path d="M-8 62Q47 163 65 91T17 72T91 60" fill="none" stroke="#9c6841" strokeWidth="2" strokeDasharray="6 5"/>
    <path d="M67 42L191 9 124 89 111 56Z" fill={theme==='graduation'?'#e9ab48':'#da6247'} stroke="#9f4934" strokeWidth="1.8"/>
    <path d="M111 56L191 9 124 89Z" fill="#83382e"/><path d="M120 61L191 9 156 91Z" fill="#f7b05d"/>
  </g>
}
