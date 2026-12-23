import { ivory, place, seq, Sprig, Wing } from './SceneParts'

export function CoffeeDesk() {
  return <>
    <div className="sc-notepaper"/>
    <Wing>
      <g className="sc-cut" transform="translate(106 116) rotate(-27)">
        <circle r="145" fill="#678e84" stroke="#385548" strokeWidth="4"/>
        <circle r="138" fill="#c6d7ae" stroke={ivory} strokeWidth="5"/>
        <circle r="111" fill="#82ad99" stroke="#426859" strokeWidth="2"/>
        <g className="sc-cut">
          <path d="M66-28Q178-40 157 3Q152 34 66 26" stroke="#f9dba5" strokeWidth="21" fill="none"/>
          <circle r="97" fill="#fae8bc" stroke="#854a25" strokeWidth="3"/>
          <circle r="84" fill="#995232" stroke="#de9b5d" strokeWidth="9"/>
          <circle r="76" fill="#6c391e"/>
          <path d="M-45-53C0-93 85-43 58 12C71-55 2-66-45-53" fill="#c0814a"/>
          <path d="M0 47C-115-22-28-74 0-32C25-74 108-23 0 47" fill={ivory}/>
          <path d="M-35-26Q-34 7 0 16Q32 6 33-23Q31 9 0 29Q-31 11-35-26" fill="#bd804e"/>
        </g>
        {[-36,0,36].map((x,i)=><path className="sc-steam" key={i} style={{animationDelay:-i*1.1+'s'}} d={'M'+x+'-17q-23-32 0-59t3-58'} stroke="#fff7d4" strokeWidth="11" fill="none" strokeLinecap="round"/>)}
      </g>
      {seq(7).map(i=><g key={i} transform={place(28+i*71%173,290+i*59%144,.95,i*67)} className="sc-cut">
        <ellipse rx="16" ry="24" fill="#744225" stroke="#50291b" strokeWidth="2"/>
        <path d="M0-22C-14-1 13-2 1 22" stroke="#e3ad6a" strokeWidth="4" fill="none"/>
      </g>)}
      <g className="sc-cut">
        <Sprig x={-11} y={763} size={1.1} angle={17}/><Sprig x={-8} y={740} size={1.35} angle={62}/>
      </g>
    </Wing>
    <Wing right>
      <g className="sc-cut" transform="translate(400 -242) rotate(180)">
        <g className="sc-tree"><Sprig x={22} y={0} angle={12} size={1.36}/><Sprig x={27} y={0} angle={56} size={1.27}/></g>
      </g>
      {[0,1].map(i=><g className="sc-cut" key={i} transform={place(275+i*73,145+i*50,1,13+i*6)}>
        <path d="M0 0L26 72V527H-26V72Z" fill="#ecc584" stroke="#83542b" strokeWidth="3"/>
        <path d="M0 0L10 30H-10Z" fill="#34271e"/>
        <path d="M-26 72L-9 78 10 70 26 74V461H-26Z" fill={i?'#be5933':'#2f6157'}/>
        <path d="M-19 77V460" stroke="#ffe2a2" opacity=".57" strokeWidth="9"/>
        <rect x="-26" y="452" width="52" height="46" fill="#ae7e43"/>
        <path d="M-26 460H26M-26 485H26" stroke={ivory} strokeWidth="5"/>
        <path d="M-26 500H26V535H-26Z" fill="#d98976"/>
      </g>)}
      <g transform="translate(314 625) rotate(-16)" className="sc-cut">
        <circle r="99" fill="#de9a44" stroke="#875027" strokeWidth="2"/>
        <circle r="77" stroke={ivory} fill="none" strokeDasharray="8 18" strokeWidth="25"/>
        <circle r="53" stroke="#ffe2a7" fill="#9a6942" strokeWidth="8"/>
        <circle cy="9" r="43" fill="#afbb91"/>
      </g>
    </Wing>
    <div className="sc-daylight"/>
  </>
}
