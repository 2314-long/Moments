import { Horizon, ivory, party, place, seq, Wing } from './SceneParts'

export function FerrisWheel() {
  return <g transform="translate(122 179)" className="sc-cut">
    <path d="M-114 264L0-17 114 264" stroke="#a24239" strokeWidth="25" fill="none"/>
    <path d="M-114 264L0-17 114 264" stroke="#f1794d" strokeWidth="10" fill="none"/>
    <g className="sc-rotor">
      <circle r="161" fill="none" stroke={ivory} strokeWidth="15"/>
      <circle r="169" fill="none" stroke="#ab4338" strokeWidth="5"/>
      <circle r="133" fill="none" stroke="#ce4833" strokeWidth="6"/>
      {seq(12).map(i=><g key={i} transform={'rotate('+30*i+')'}>
        <path d="M-40-127L0-169 40-127M0 0V-169" fill="none" stroke={ivory} strokeWidth="5"/>
        <path d="M0 0L-18-74 18-74Z" fill={i%2?'#e4633e':'#ffb644'}/>
        <g transform={place(0,-169,1,-30*i)}>
          <g className="sc-gondola">
            <rect x="-18" y="6" width="36" height="37" rx="7" fill="#fff3bd" stroke="#8e4336" strokeWidth="4"/>
            <path d="M-24 8Q-12-17 0-14Q16-13 24 8ZM-23 26H23L14 48H-16Z" fill={party[i%5]} stroke="#723736" strokeWidth="2"/>
            <path d="M0 7V27" stroke="#b04e34" strokeWidth="4"/>
            <circle cy="37" r="5" fill="#fff5c8"/>
          </g>
        </g>
      </g>)}
    </g>
    <circle r="31" fill="#e25437" stroke="#ffc047" strokeWidth="7"/>
    <path d="M0-22L5-7 21-7 9 3 14 19 0 9-14 19-9 3-21-7-6-7Z" fill={ivory}/>
  </g>
}

export function Pier() {
  return <>
    <div className="sc-pier-sun"/>
    <Horizon>
      <path className="sc-geese" d="M237 135Q490 128 491 123Q502 106 560 113Q596 36 688 99Q741 97 761 133H231M938 84Q1003 65 1044 68Q1088 17 1152 58L1310 79Z" fill={ivory}/>
      <path d="M-10 411H1610V950H-10" fill="#63c0b3" stroke="#fff3bf" strokeWidth="9"/>
      <path d="M-20 462Q313 598 892 475T1620 494V950H-20" fill="#308893"/>
      <path d="M-20 601Q487 487 885 613T1620 536V950H-20" fill="#68baac"/>
      {seq(32).map(i=><path key={i} transform={place(i*173%1600,433+i*51%252)} d="M0 0Q27-7 71 0Q19 6 0 0" fill="#fff4cc" opacity=".73"/>)}
      <path className="sc-wash" d="M-30 602Q444 802 857 687T1630 704V945H-30" fill="#bbe2c4" stroke="#fff0cb" strokeWidth="13"/>
      <path d="M-15 702Q208 567 734 807Q1484 579 1621 774V955H-15" fill="#f3bf72" stroke="#ffdc92" strokeWidth="11"/>
      {seq(44).map(i=><path key={i} d={'M'+i*213%1600+' '+(793+i*33%145)+'l12-3 9 7Z'} fill="#cd8347"/>)}
    </Horizon>
    <Wing>
      <FerrisWheel/>
      <path d="M-9 426H412M36 432V633M163 432V566M303 432V539" stroke="#964433" strokeWidth="27"/>
      <path d="M-9 410H412" stroke="#ffe7ad" strokeWidth="14"/>
      <g className="sc-cut" transform="translate(123 614) rotate(-18)">
        {seq(8).map(i=><path key={i} transform={'rotate('+i*45+')'} d="M0 0Q42-63 0-98A98 98 0 0 1 69.3-69.3Q77-12 0 0" fill={i%2?ivory:party[i/2]}/>)}
        <circle r="98" fill="none" stroke="#ad6b3a" strokeWidth="2"/>
        <circle r="19" fill={ivory} stroke="#b8553a" strokeWidth="4"/>
      </g>
    </Wing>
    <Wing right>
      <g fill="none" stroke="#215269" strokeWidth="6" strokeLinecap="round" className="sc-geese">
        <path d="M186 123q19-20 49 7q8-32 40-34M278 186q24-14 40 6q13-23 30-18M305 58q17-19 34 2q12-27 39-20"/>
      </g>
      <g className="sc-cut" transform="translate(278 341) rotate(14)">
        <path d="M0-114V353" stroke="#aa6d41" strokeWidth="19"/>
        <path d="M-4-114V353" stroke="#ffdf99" strokeWidth="8"/>
        {seq(6).map(i=><path key={i} d={'M0-92L'+(-216+i*72)+' 0q36 51 72 0Z'} fill={i%2?ivory:'#eb5b3d'} stroke="#ac4735" strokeWidth="2"/>)}
        <circle cy="-97" r="14" fill="#e59934"/>
      </g>
      <path className="sc-cut" d="M270 628L215 560 261 582 310 530 297 597 377 625 295 644 271 698Z" fill="#ed7045" stroke="#bc4f33" strokeWidth="3"/>
      <path d="M270 628L310 530 261 582M270 628L377 625 295 644" fill="#ffb866"/>
    </Wing>
  </>
}
