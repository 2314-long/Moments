import { Dial, Dust, Horizon, ivory, place, seq, Wing } from './SceneParts'

function Film() {
  return <g className="sc-cut">
    <path d="M-253-78H810V78H-253Z" fill="#2e211e" stroke="#160f10" strokeWidth="4"/>
    <g className="sc-film-feed">
      {[-66,66].map(y=><path key={y} d={'M-248 '+y+'H810'} stroke="#ebb76c" strokeWidth="12" strokeDasharray="12 9"/>)}
      {seq(7).map(i=><g key={i} transform={place(-248+147*i,0)}>
        <rect y="-51" width="135" height="102" fill={i%2?'#bb7143':'#d29851'} rx="4"/>
        <circle cx={i%2?91:48} cy="-20" r="19" fill="#f3bd6e"/>
        <path d={i%2?'M0 36L60-35 121 30 135 9V51H0Z':'M0-6L59 25 84 4 135 31V51H0Z'} fill="#694132"/>
        <path d="M0 35L66 38 135 23V51H0Z" fill="#462e25"/>
      </g>)}
    </g>
  </g>
}

export function Darkroom() {
  return <>
    <div className="sc-map"/>
    <Wing>
      <g transform="translate(31 199) rotate(-61)"><Film/></g>
      <g transform="translate(135 567) rotate(-18)" className="sc-cut">
        <rect x="-190" y="-134" width="374" height="254" rx="21" fill="#ac7245" stroke="#503428" strokeWidth="8"/>
        <path d="M-190-114Q-190-132-169-132H-106L-73-174H42L66-133H170Q184-130 184-112V-79H-190" fill="#e2b880"/>
        <rect x="-158" y="-155" width="46" height="20" fill="#513222"/>
        <path d="M-185-75H180V84H-185Z" fill="#463128"/>
        <rect x="-54" y="-157" width="73" height="21" fill="#674a36"/>
        <circle cx="132" cy="-105" r="15" fill={ivory}/>
        <g className="sc-cut">
          {[115,104,94,79,61].map((r,i)=><circle key={r} r={r} fill={i%2?'#af8150':'#251d1b'} stroke="#dfb477" strokeWidth="3"/>)}
          <circle r="49" fill="#2c4544"/>
          <path className="sc-glass" d="M-50 0Q-44-54 8-47L-11-7Z" fill="#c9cbab"/>
          <circle cx="-23" cy="-22" r="13" fill={ivory}/>
        </g>
      </g>
    </Wing>
    <Wing right>
      <path d="M88-270Q403-211 287 15" fill="none" stroke="#c99742" strokeWidth="17" strokeDasharray="12 4"/>
      <g transform="translate(287 17)">
        <g className="sc-watch">
          <circle r="22" fill="none" stroke="#efad47" strokeWidth="9"/>
          <rect x="-17" y="17" width="34" height="24" fill="#a86528" stroke="#f0b65a" strokeWidth="4"/>
          <g transform="translate(0 136) scale(1.67)"><Dial brass/></g>
        </g>
      </g>
      <g transform="translate(41 699) rotate(-34)"><Film/></g>
    </Wing>
    <Horizon><Dust n={70} color="#ffda88"/></Horizon>
  </>
}
