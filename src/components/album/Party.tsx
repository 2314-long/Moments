import { Horizon, ivory, party, place, Scatter, seq, Wing } from './SceneParts'

export function Gift({ tone }: {tone: number}) {
  return <g className="sc-cut">
    <path d="M-80 0H80V132H-80Z" fill={party[tone]}/>
    <path d="M53 0H80V132H53ZM-80 0H80V26L-80 18Z" fill="#5b1c2944"/>
    {seq(6).map(i=><circle key={i} cx={i%2?36:-42} cy={40+Math.floor(i/2)*36} r="6" fill={ivory}/>)}
    <path d="M-13 0H13V132H-13Z" fill={ivory}/>
    <g className="sc-gift-lid">
      <rect x="-88" y="-13" width="176" height="28" fill={party[tone]} stroke="#68262555" strokeWidth="3"/>
      <path d="M-13-12H13V16H-13Z" fill={ivory}/>
      <path d="M0-8C-108-28-30-107 0-8C36-102 103-28 0-8Z" stroke="#ffc251" fill="none" strokeWidth="14"/>
      <circle cy="-10" r="14" fill="#ffe09a"/>
    </g>
  </g>
}

export function Party() {
  return <>
    <Horizon>
      <g className="sc-string sc-cut">
        <path d="M-50 0Q400 207 800 14Q1200 207 1650 0" fill="none" stroke="#894b30" strokeWidth="4"/>
        {seq(20).map(i=>{
          const t = (i%10+.5)/10
          return <g key={i} transform={place(i*80+40, 13+377*t*(1-t), 1, (0.5-t)*50)}>
            <path d="M-32-4H32L0 76Z" fill={party[i%5]} stroke="#6e30283b" strokeWidth="2"/>
            <path d="M-32-4H0V76Z" fill="#fff0c244"/>
            <path d="M-23 11H23" stroke={ivory} strokeWidth="5" strokeDasharray="5 4"/>
          </g>
        })}
      </g>
      <path d="M-4 675H1606V960H-4Z" fill="#d76c61"/>
      {seq(17).map(i=><path key={i} d={'M'+(i*100-50)+' 671h100q-50 134-100 0'} fill="#fff0cd"/>)}
      <path d="M0 793H1600M0 889H1600" stroke="#ffdba4" strokeWidth="47" opacity=".45"/>
    </Horizon>
    {[false,true].map(right=><Wing key={String(right)} right={right}>
      {[[121,33,.89,-14],[54,204,.81,-10],[149,294,.72,14]].map(([x,y,s,r],i)=>
        <g key={x} transform={place(right?400-x:x,y+(right?35:0),s,right?-r:r)}>
          <g className="sc-balloon sc-cut" style={{animationDelay:-(i*1.3+(right?1:0))+'s'}}>
            <path d="M0 105Q42 189 0 281T34 520" stroke="#8f5d36" strokeWidth="3" fill="none"/>
            <path d="M0 101C-133 26-92-103 0-103C92-103 133 26 0 101L12 116H-12Z" fill={party[(i+(right?2:0))%5]}/>
            <path d="M0-103C-87-90-67 44 0 101C-130 32-94-101 0-103" fill="#fff6ce65"/>
            <path d="M0-103C86-85 60 54 0 101C134 25 90-103 0-103" fill="#691d3444"/>
            <path d="M-54-38Q-51-65-25-77" stroke={ivory} strokeWidth="12" strokeLinecap="round" fill="none"/>
            <path d="M-7 102H7" stroke="#734439" strokeWidth="6"/>
          </g>
        </g>)}
      <g transform={place(right?233:124,479,1.4,right?9:-8)}><Gift tone={right?4:0}/></g>
      <g transform={place(right?363:286,582,1.09,right?-7:6)}><Gift tone={right?3:2}/></g>
      <g transform={place(right?113:29,615,.81,5)}><Gift tone={1}/></g>
    </Wing>)}
    <Scatter/>
  </>
}
