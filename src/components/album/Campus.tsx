import { Dial, Dust, Horizon, ivory, place, seq, Sprig, Wing } from './SceneParts'

export function Campus() {
  return <>
    <Horizon>
      <Dust n={86} color="#ffdfa0"/>
      <path d="M-25 627Q557 455 1130 575T1650 501V960H-25" fill="#99645a"/>
      <g className="sc-cut">
        {seq(17).map(i=><g key={i} transform={place(i*100,502+i*67%105)}>
          <path d="M0 0H101V399H0Z" fill="#764455"/><path d="M-4 0L50-51 104 0Z" fill="#2a3b53"/>
          <path d="M22 29h14v39H22Zm44 0h14v39H66Z" fill="#f6b469"/>
        </g>)}
        <path d="M-10 685Q437 538 871 666T1610 562V966H-10" fill="#29495a"/>
        <path d="M-10 721Q511 847 1011 669T1610 697V966H-10" fill="#1c3249"/>
      </g>
      <path d="M340 32Q443 100 597 84T804 50Q896 34 885 90Q854 134 810 81Q769 30 1060 17" stroke="#fce2b0" strokeWidth="2.2" strokeDasharray="10 9" opacity=".72" fill="none"/>
    </Horizon>
    <svg className="sc-plane sc-cut" viewBox="0 0 160 95">
      <path d="M3 42L155 2 71 89 60 53Z" fill={ivory}/><path d="M60 53L155 2 71 89Z" fill="#ba8050"/>
      <path d="M70 60L155 2 112 89Z" fill="#ffd481"/>
    </svg>
    <Wing>
      <path d="M-20 350H418V556H-20" fill="#8c4334"/>
      <path d="M-16 353V293H432V353Z" fill="#293c55" stroke="#f9cf89" strokeWidth="4"/>
      <g className="sc-cut">
        <path d="M50 300V140H202V470H50" fill="#c97247"/>
        <path d="M164 145H201V463H164" fill="#893d35"/>
        <path d="M32 148L125 8L220 148Z" fill="#233b54" stroke="#f0b971" strokeWidth="4"/>
        <path d="M36 146L125 8L109 146Z" fill="#537084"/>
        <path d="M125 12V-56" stroke="#efc16e" strokeWidth="5"/>
        <path className="sc-flag" d="M128-57Q159-70 219-49L197-38 214-19Q165-38 128-22Z" fill="#e46842"/>
        <path d="M38 149H213M39 304H212M-10 358H400" stroke="#ffcf85" strokeWidth="13"/>
        <g transform="translate(125 224)"><Dial/></g>
        {seq(5).map(i=><g key={i} transform={place(i*83-13,404)}>
          <path d="M0 122V0a28 28 0 0 1 56 0V122Z" fill="#382d3c" stroke="#ce8d61" strokeWidth="7"/>
          <path d="M8 122V1a20 20 0 0 1 40 0V122Z" fill="#ffd58e"/>
          <path d="M28-19V122M6 34h46M6 74h46" stroke="#ad623f" strokeWidth="5"/>
        </g>)}
      </g>
      <path d="M-10 507Q80 468 195 548T417 513L605 720H-10" fill="#1c3249"/>
      <g className="sc-cut"><Sprig x={-30} y={748} angle={25} size={1.1} gold/><Sprig x={20} y={754} angle={63} size={1.22} gold/></g>
    </Wing>
    <Wing right>
      <path className="sc-cut" d="M321-41A72 72 0 1 0 382 77Q258 92 321-41" fill="#ffe9aa"/>
      {[[296,200,.86,-22],[357,379,.58,19],[111,452,1,12]].map(([x,y,s,r])=>
        <g key={x} transform={place(x,y,s,r)}>
          <g className="sc-cap sc-cut" style={{animationDelay:-x/81+'s'}}>
            <path d="M-56 0V43Q0 80 56 43V0" fill="#151f36" stroke="#e3b465" strokeWidth="3"/>
            <path d="M-97 0L0-40 97 0 0 37Z" fill="#2d3b58" stroke="#f7cf76" strokeWidth="3"/>
            <path d="M0 0L75 12V60" fill="none" stroke="#e6a947" strokeWidth="5"/>
            <path d="M74 47L62 81H88Z" fill="#ffbf55"/>
          </g>
        </g>)}
      <g className="sc-cut"><Sprig x={431} y={745} angle={-15} size={1} gold/><Sprig x={368} y={746} angle={-56} size={1.12} gold/></g>
    </Wing>
  </>
}
