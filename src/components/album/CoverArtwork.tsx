import { useId } from 'react'
import type { AlbumTheme } from '@/types/album'

const gold = '#ebcf93'
const paper = '#fff1d6'
const ink = '#263c42'
const coral = '#cd6753'
const sun = '#edb65c'

function Stars({ x, y, size = 11 }: { x: number; y: number; size?: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') scale(' + size / 10 + ')'}>
    <path className="ca-star" d="M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12" fill={gold} />
  </g>
}

function Twig({ x, y, angle }: { x: number; y: number; angle: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
    <path d="M0 0Q-15 -45 8 -109" stroke="currentColor" strokeWidth="1.6" fill="none" />
    {[0,1,2,3,4,5].map(i => (
      <g key={i} transform={'translate(' + (Math.pow(i - 2, 2) - 5) + ' ' + (-12 - 15*i) + ') rotate(' + (i*7 - 12) + ')'}>
        <path d="M0 0Q-20 -5 -18 -22 Q-3 -18 0 0M0 3Q19 -5 19 -17Q2 -15 0 3" fill="currentColor" />
      </g>
    ))}
  </g>
}

function Hills() {
  return <>
    <rect width="400" height="500" fill="#e8cfac" />
    <circle className="ca-sun" cx="242" cy="181" r="38" fill="#bf5840" />
    <path className="ca-mist" d="M-20 210q128-8 187 0q-90 9-187 0M253 195q83-5 175 0q-119 7-175 0" fill="#fff5dc" />
    <path className="ca-range" fill="#a7adaa" d="M0 259L85 178 143 218 189 193 275 242 321 212 400 219V500H0Z" />
    <path className="ca-range" style={{animationDelay:'.12s'}} fill="#657577" d="M0 266L70 226 160 247 262 217 330 246 400 237V500H0Z" />
    <path className="ca-range" style={{animationDelay:'.24s'}} fill="#334b4e" d="M0 284Q70 257 172 272T400 251V500H0Z" />
  </>
}

/** 固定画幅，沿用相同照片、标题、书脊及开合动画。每本书使用独立裁剪路径。 */
export function CoverArtwork({ theme, src }: { theme: Exclude<AlbumTheme, 'travel'>; src: string | null }) {
  const clip = 'frame-' + useId().replace(/:/g, '')
  const photo = (x: number, y: number, width: number, height: number) =>
    src && <image href={src} x={x} y={y} width={width} height={height} preserveAspectRatio="xMidYMid slice" />
  const frame = (shape: React.ReactNode, content: React.ReactNode) => <>
    <defs><clipPath id={clip}>{shape}</clipPath></defs>
    <g clipPath={'url(#' + clip + ')'}>{content}</g>
  </>
  function motif() {
    switch (theme) {
      case 'graduation': return <>
        <path d="M48 32H372V468H48Z M55 39H365V461H55Z" fill="none" stroke={gold} />
        <path d="M53 42L97 42 53 89ZM367 42L323 42 367 89Z" fill={gold} opacity=".82" />
        {[1,-1].map(s => <g key={s} transform={'translate(210 0) scale(' + s + ' 1)'}>
          <path d="M-4 340Q-137 295 -120 173" stroke={gold} strokeWidth="2.3" fill="none" />
          {Array.from({length:10},(_,i) => {
            const t = (i + 1) / 11
            const x = -4 - 266*t + 150*t*t
            const y = 340 - 90*t - 77*t*t
            const angle = -Math.atan2(266-300*t,90+154*t) * 180 / Math.PI
            return <g key={i} transform={'translate('+x+' '+y+') rotate('+angle+')'}>
              <path className="ca-leaf" style={{animationDelay:i*.048+'s'}} fill={gold}
                d="M0 0Q-21-8-17-26Q-4-18 0 0M0 0Q2-17 16-22Q14-8 0 0"/>
            </g>
          })}
        </g>)}
        <circle cx="210" cy="218" r="91" fill="none" stroke={gold} strokeDasharray="2 5" strokeWidth="2" />
        {src ? frame(<circle cx="210" cy="218" r="84" />, photo(126,134,168,168)) :
          <g className="ca-pages" fill={gold} stroke={gold}>
            <path d="M143 238Q183 227 210 249Q242 226 277 238V279Q237 267 210 286Q180 267 143 279Z" />
            <path d="M210 249V286M152 248Q175 242 197 253M152 258Q175 252 197 263M268 248Q245 242 222 253M268 258Q245 252 222 263" stroke={ink} fill="none" strokeWidth="2" />
          </g>}
        <g transform={src ? 'translate(122 47) scale(.42)' : 'translate(0 48)'}><g className="ca-cap ca-relief">
          <path d="M162 110V153Q208 183 258 153V110" fill={gold} stroke={ink} strokeWidth="4" />
          <path d="M114 112L210 75L306 112L210 151Z" fill={gold} stroke={ink} strokeWidth="4" />
          <path d="M121 112L210 79 210 111Z" fill="#fff1bd"/>
          <path d="M210 111L299 112 210 148Z" fill="#c5954e"/>
          <path d="M210 111L283 124" stroke="#aa7242" strokeWidth="4" fill="none" />
          <g className="ca-tassel">
            <path d="M283 124V165" stroke="#ab693d" strokeWidth="4"/>
            <path d="M283 154L273 179H293Z" fill={sun} />
            <circle cx="283" cy="154" r="5" fill="#de7842"/>
          </g>
        </g>
        </g>
        <Stars x={120} y={130} /><Stars x={300} y={130} />
        <path d="M120 416H192M228 416H300" stroke={gold}/><Stars x={210} y={416} size={8} />
      </>
      case 'love': return <>
        <path d="M78 35H342Q344 65 371 65V435Q344 435 342 465H78Q76 435 49 435V65Q76 65 78 35Z" fill="none" stroke={gold} strokeWidth="1.5"/>
        <path d="M87 170L210 87 333 170V306H87Z" fill="#e3b392" />
        <g className="ca-letter ca-relief"><g transform="rotate(-6 210 205)">
          <rect x="116" y="108" width="187" height="167" fill={paper} />
          {src ? photo(124,116,171,149) : <>
            <g color="#527269"><Twig x={214} y={236} angle={-27}/><Twig x={217} y={244} angle={24}/></g>
            {[[-38,5],[37,8],[0,-13]].map(([x,y])=><g key={x} transform={'translate('+(209+x)+' '+(161+y)+')'}><g className="ca-bloom" style={{animationDelay:(.44+(x+38)*.004)+'s'}}>
              <path d="M0 22C-61 -8 -11 -34 0 -13 C16 -39 51 -5 0 22Z" fill={x ? '#c8807c':'#a74846'} />
              <path d="M-12 -10Q-3 9 12 -11" fill="none" stroke={paper} />
            </g></g>)}
          </>}
        </g></g>
        <path d="M87 169L210 243L333 169V306H87Z" fill="#f7d4ad" />
        <path d="M87 306L210 226L333 306" stroke="#d3a689" strokeWidth="1.6" fill={paper} />
        <path d="M87 169L207 243 87 306" fill="#edc19e"/>
        <g className="ca-seal ca-relief">
        <circle cx="210" cy="240" r="26" fill="#8a3025"/><circle cx="210" cy="237" r="21" fill="#b94731" stroke="#df8562" strokeWidth="2"/>
        <path d="M210 249C183 232 204 220 210 231C219 220 233 235 210 249Z" fill="#f5bc88" />
        </g>
        {[94,325].map((x,i)=><g key={x} transform={'translate('+x+' 152)'}><path className="ca-heart" style={{animationDelay:-i*1.75+'s'}} d="M0 8C-25-6-5-17 0-7C5-17 25-6 0 8" fill={i?'#f99a89':paper}/></g>)}
        <Stars x={87} y={116}/><Stars x={338} y={146} size={7}/>
      </>
      case 'birthday': return <>
        {Array.from({length:68},(_,i)=>{
          const x = 48 + (i*71)%327, y = 23 + (i*53)%449
          if(x>90 && x<332 && y>54 && y<419) return null
          return <g key={i} transform={'translate('+x+' '+y+') rotate('+i*37+')'}>
            <rect className="ca-sprinkle" style={{animationDelay:-(i%17)*.25+'s'}} width={i%2?5:8} height={i%2?14:8} rx={i%2?1:4} fill={[paper,sun,'#87c8c1','#f3a6a3'][i%4]}/>
          </g>
        })}
        <ellipse cx="210" cy="342" rx="121" ry="18" fill={gold} />
        <g className="ca-cake ca-relief"><rect x="103" y="207" width="214" height="135" rx="14" fill="#f5b093"/>
        {src ? frame(<rect x="109" y="210" width="202" height="126" rx="12" />,photo(109,210,202,126)) :
          <>
            <path d="M105 263H315V306H105Z" fill="#d96454"/>
            {[0,1,2,3,4,5].map(i=><circle key={i} cx={129+i*32} cy="285" r="8" fill={paper}/>)}
          </>}
        </g>
        <path className="ca-icing ca-relief" d="M103 229Q103 207 122 207H298Q317 207 317 229V238Q307 256 293 240T265 240T237 240T209 240T181 240T153 240T125 240Q108 255 103 240Z" fill={paper} />
        {[-53,0,53].map((x,i)=><g key={x} transform={'translate('+(210+x)+' 206)'}>
          <g className="ca-wick" style={{animationDelay:(.35+i*.11)+'s'}}>
          <rect x="-7" y="-47" width="14" height="49" rx="3" fill={['#74bdb6','#f0928a','#ecb24d'][i]} />
          <path d="M-7 -30L7 -39M-7 -15L7 -24M-7 0L7 -9" stroke={paper} strokeWidth="4" />
          <g className="ca-ignite" style={{animationDelay:(.67+i*.12)+'s'}}><path className="candle" d="M0 -49Q-19 -53 1 -78Q20 -53 0 -49" fill="#ffde85"/><path d="M0-50Q-8-52 0-65Q8-52 0-50" fill="#fff7d0"/></g></g>
        </g>)}
        <Stars x={96} y={158} size={17}/><Stars x={313} y={118} size={10}/>
      </>
      case 'family': return <>
        <path fill="none" stroke="#e4c386" strokeWidth="2" d="M63 333V193A147 147 0 0 1 357 193V333M62 334H358"/>
        <circle className="ca-sun" cx="285" cy="130" r="33" fill={gold}/>
        {[-1,1].map(s=><g key={s} transform={'translate(210) scale('+s+' 1)'}>
          <path className="ca-tree" d="M92 310L119 164L148 310Z" fill="#9da579"/>
          <path d="M119 245V334" stroke={gold} strokeWidth="4" />
        </g>)}
        <g className="ca-home"><path d="M120 214L210 139L300 214V333H120Z" fill={paper}/>
        <g className="ca-roof ca-relief">
        <path d="M260 190V140H280V206M103 221L210 126 318 221 308 233 210 149 112 233Z" fill="#ba5f43" stroke={gold} strokeWidth="2"/>
        </g>
        {[0,1,2].map(i=><circle key={i} className="ca-smoke" style={{animationDelay:-i*1.12+'s'}} cx="269" cy="132" r="7" fill={paper}/>)}
        <circle className="ca-window" cx="210" cy="199" r="16" fill={sun} stroke="#ce8348" strokeWidth="4"/>
        <path d="M210 184V214M194 199H226" stroke={paper} strokeWidth="3"/>
        {src ? photo(129,221,162,103) : <>
          <path d="M188 333V275A22 22 0 0 1 232 275V333" fill="#456158"/>
          <path d="M138 310h25m89 0h25" stroke="#bc7149" strokeWidth="5"/>
          {[136,244].map(x=><g key={x} transform={'translate('+x+' 238)'}>
            <rect className="ca-window" width="39" height="54" fill="#d9975b"/><path stroke={paper} strokeWidth="3" d="M20 0V54M0 27H39"/>
          </g>)}
        </>}
        </g>
        <Stars x={212} y={84} />
      </>
      case 'friends': return <>
        <g className="ca-snapshot ca-relief"><g transform="rotate(-13 202 254)">
          <rect x="85" y="153" width="199" height="209" fill="#e5d7c0" />
          <rect x="93" y="163" width="183" height="155" fill="#9bbfbe"/>
          <circle cx="153" cy="237" r="42" fill={sun}/>
          <path d="M139 237Q152 252 167 237M139 222V228M164 222V228" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
        </g></g>
        <g className="ca-polaroid ca-relief"><g transform="rotate(8 235 262)">
          <rect x="141" y="151" width="199" height="217" fill={paper}/>
          {src ? photo(151,162,179,165) : frame(<rect x="151" y="162" width="179" height="165" />,<g>
            <rect x="151" y="162" width="179" height="165" fill="#8acacd"/>
            <circle cx="271" cy="211" r="32" fill="#ffc265"/>
            <path d="M145 244H333V334H145" fill="#348790"/>
            <path d="M145 269Q195 233 254 271T340 263V334H145" fill="#7dc4ad"/>
            <path d="M146 301Q196 266 339 319V334H146" fill="#ffd78c" stroke={paper} strokeWidth="5"/>
            <g className="ca-umbrella">
              <path d="M188 302L210 218" stroke="#885732" strokeWidth="6"/>
              <path d="M161 224Q222 171 255 245Z" fill="#d75743"/>
              <path d="M179 228L214 204 229 239 205 234 214 204 198 232Z" fill={paper}/>
            </g>
          </g>)}
          <path className="ca-write" pathLength="1" d="M185 349Q209 328 207 346T237 338T244 345T286 338" fill="none" stroke={ink} strokeWidth="2.5"/>
          <path className="ca-tape" d="M201 141L276 138L274 165L201 170Z" fill="#ecc76b" opacity=".9"/>
        </g></g>
        <path d="M78 114L95 128M60 145L87 148M111 98L113 117" fill="none" stroke={gold} strokeWidth="3"/>
        <path className="ca-airplane" d="M284 400L350 386 306 422 310 396 349 387" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round"/>
        <Stars x={333} y={126} size={18}/><Stars x={57} y={345}/><Stars x={88} y={374} size={18}/>
      </>
      case 'daily': return <>
        <rect x="50" y="47" width="311" height="403" rx="6" fill="#1d190e" opacity=".25" />
        <rect x="54" y="42" width="310" height="402" rx="5" fill="#f4ecd6" />
        {Array.from({length:15},(_,i)=><path key={i} d={'M72 '+(83+i*24)+'h273'} stroke="#66878d" opacity=".33"/>)}
        <path d="M97 42V444" stroke="#ce8379" strokeWidth="1.3"/>
        {Array.from({length:9},(_,i)=><g className="ca-loop" style={{animationDelay:i*.053+'s'}} key={i} transform={'translate(76 '+(83+39*i)+')'}>
          <circle r="6" fill="#655b48"/><path d="M-25 1Q-10 -12 0 1" stroke={gold} fill="none" strokeWidth="5" />
        </g>)}
        <g className="ca-note ca-relief"><g transform="rotate(-7 221 273)">
          <rect x="114" y="186" width="205" height="153" fill="#fffdf5" stroke="#ded0b7"/>
          {src ? photo(122,194,189,137) : <>
            <path d="M155 235H246V266Q243 310 201 309Q160 307 155 266Z" fill="#658b85"/>
            <path d="M244 243Q291 241 256 277H242" fill="none" strokeWidth="10" stroke="#658b85"/>
            <ellipse cx="200" cy="235" rx="45" ry="8" fill="#855133" stroke="#93ada1" strokeWidth="4"/>
            {[180,198,219].map((x,i)=><path key={x} className="ca-steam" style={{animationDelay:-i*1.13+'s'}} d={'M'+x+' 227q-10-8 1-18t0-16'} stroke="#af9262" strokeWidth="3" fill="none"/> )}
          </>}
          <rect className="ca-tape" x="176" y="176" width="78" height="25" fill="#b39464" opacity=".65"/>
        </g></g>
        <g className="ca-sprig" color="#638361"><Twig x={264} y={370} angle={29}/></g>
        <path d="M342 0V500" stroke="#463022" strokeWidth="13" opacity=".75" />
      </>
      case 'minimal': return <>
        <path d="M68 39V86M68 41H115M352 460V416M352 458H304" fill="none" stroke={paper} />
        <g className="ca-panorama">{src ? photo(42,179,337,165) : frame(<rect x="42" y="179" width="337" height="165" />, <g transform="translate(0 27)"><Hills/></g>)}</g>
        <path className="ca-birds" d="M106 201q10-4 16 6q3-11 16-9M129 217q6-2 11 6q3-8 10-7" stroke={paper} strokeWidth="2.6" fill="none"/>
        <circle cx="69" cy="409" r="9" fill={coral} />
        <path className="ca-write" pathLength="1" d="M94 409h70" stroke={paper} />
      </>
      case 'vintage': return <>
        <path d="M56 39H364V461H56Z M63 46H357V454H63Z" fill="none" stroke={gold} strokeWidth="1.3" />
        {[-1,1].map(i=>[-1,1].map(j=><g key={i+'-'+j} transform={'translate(210 250) scale('+i+' '+j+') translate(-210 -250)'}>
          <path d="M53 132Q80 101 70 58Q128 75 149 35M68 119C118 99 80 65 70 92C63 110 112 97 121 54" stroke={gold} strokeWidth="2" fill="none"/>
          <Stars x={58} y={42} size={13}/>
        </g>))}
        <ellipse className="ca-clockwork" cx="210" cy="218" rx="106" ry="127" fill="none" stroke={gold} strokeWidth="4" strokeDasharray="1 6" />
        <ellipse cx="210" cy="218" rx="98" ry="119" fill="#d9bd91" stroke="#ffe1ab" strokeWidth="2" />
        <g className="ca-iris">{src ? frame(<ellipse cx="210" cy="218" rx="93" ry="114"/>, <g style={{filter:'sepia(.72)'}}>{photo(117,104,186,228)}</g>) :
          <g fill="#654535" stroke="#654535">
            <rect x="135" y="165" width="150" height="102" rx="14" />
            <path d="M136 191H285M136 246H285" stroke={gold} strokeWidth="3"/>
            <path d="M180 170L190 149H230L240 170M153 169V159H169V169"/>
            {[43,36,29,19].map(r=><circle key={r} cx="210" cy="220" r={r} stroke={gold} strokeWidth="2"/>)}
            <g className="ca-aperture">
              {Array.from({length:7},(_,i)=><path key={i} transform={'rotate('+i*360/7+' 210 220)'} d="M210 181L226 189 238 212 219 205Z" fill="#ae7845" stroke={gold} strokeWidth="1.2"/>)}
            </g>
            <circle cx="202" cy="211" r="6" fill={paper}/><circle cx="260" cy="179" r="5" fill={paper}/>
            <path d="M167 286H253M185 293H235"/>
          </g>}</g>
        <path className="ca-gleam" d="M128 203Q139 139 199 121L134 223Z" fill="#fff9d9" opacity=".36"/>
        <Stars x={280} y={143} size={13}/>
      </>
    }
  }
  return <svg className="cover-art" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">{motif()}</svg>
}
