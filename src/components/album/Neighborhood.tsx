import { Horizon, ivory, place, seq, Wing } from './SceneParts'

export function House({night = false}: {night?:boolean}) {
  return <g className="sc-cut">
    <path d="M-112 0V-157L0-268 112-157V0" fill={night?'#eeaf72':'#ffe2a8'} stroke="#854030" strokeWidth="3"/>
    <path d="M-112-127L0-226 112-127V-157L0-268-112-157Z" fill="#a8563a"/>
    <path d="M55-196V-271H88V-177" fill="#ad5a36"/><path d="M47-271H96" stroke="#713829" strokeWidth="14"/>
    {[0,1,2].map(i=><circle key={i} className="sc-smoke" style={{animationDelay:-i*1.4+'s'}} cx="73" cy="-292" r="18" fill={ivory}/>)}
    <path d="M-138-150L0-286 138-150 121-134 0-250-119-134Z" fill={night?'#284143':'#b4402a'} stroke="#71392d" strokeWidth="4"/>
    <path d="M-139-152L0-288 138-152" stroke="#f89951" strokeWidth="7" fill="none"/>
    <circle cy="-173" r="27" stroke="#db8651" strokeWidth="8" fill="#ffcf64"/>
    <path d="M-27-173H27M0-200V-146" stroke="#a46435" strokeWidth="4"/>
    <path d="M-25 0V-75A25 25 0 0 1 25-75V0" fill="#32615c" stroke="#663923" strokeWidth="5"/>
    <circle r="4" cx="-13" cy="-41" fill="#ffc667"/>
    {[-71,71].map(x=><g key={x} transform={place(x,-80)}>
      <rect className="sc-lit" style={{animationDelay:x>0?'-3s':'0s'}} x="-23" y="-34" width="46" height="68" fill="#ffdf7e" stroke="#a1552b" strokeWidth="6"/>
      <path d="M0-32V32M-24-1H24" stroke="#a1552b" strokeWidth="4"/>
      <path d="M-31 38H31" stroke="#864429" strokeWidth="8"/>
    </g>)}
  </g>
}

export function AppleTree() {
  return <g className="sc-cut">
    <path d="M-8 0L-4-224 13 0" fill="#61392a"/>
    <g className="sc-tree">
      <path d="M0-80C-141-67-92-311-27-337C62-394 165-79 0-80" fill="#305941" stroke="#384c31" strokeWidth="3"/>
      <path d="M0-80C-138-67-92-311-27-337Q-13-349 1-347" fill="#91a442"/>
      <path d="M0-80L-52-251-8-161 0-343 7-208 71-254 7-184 9-128 55-162Z" fill="#57774b"/>
      {seq(10).map(i=><circle key={i} cx={i*83%109-57} cy={-143-i*59%149} r="9" fill={i%2?'#ec6938':'#ffc051'}/>)}
    </g>
  </g>
}

export function Neighborhood() {
  return <>
    <div className="sc-amber-sun"/>
    <Horizon>
      <g className="sc-geese" stroke="#784631" strokeWidth="5" fill="none">
        <path d="M510 66q23-4 33 21q4-21 30-26M594 47q14-2 23 16q4-16 20-18M670 71q18-2 24 17q12-14 21-11"/>
      </g>
      <path d="M-10 433Q227 221 563 419Q1258 120 1620 427V950H-10" fill="#b56d51"/>
      {seq(15).map(i=><g key={i} transform={place(i*112,466+i*39%92)}>
        <path d="M-61 0V-118H58V0Z" fill={i%2?'#cb8b52':'#e0ae60'}/>
        <path d="M-70-118L0-182 69-118Z" fill={i%2?'#843d37':'#5e4c3c'}/>
        <path d="M-35-97v45M23-97v45" stroke="#ffe09a" strokeWidth="23"/>
      </g>)}
      <path d="M-10 455Q124 370 404 480T1620 352V960H-10" fill="#76824a" stroke="#cb984e" strokeWidth="7"/>
      <path d="M-10 602Q352 388 796 628T1620 463V960H-10" fill="#a9a449" stroke="#566345" strokeWidth="6"/>
      <path d="M-10 610Q542 833 959 659T1620 566V960H-10" fill="#486447"/>
      <path d="M526 978Q998 754 822 661Q1187 800 880 978" fill="#ebac61"/>
    </Horizon>
    {[false,true].map(right=><Wing key={String(right)} right={right}>
      <g transform={place(right?379:21,385,1.23)}><AppleTree/></g>
      <g transform={place(right?195:260,411,1.04)}><AppleTree/></g>
      <g transform={place(right?267:116,right?487:469,right?1.14:.97)}><House night={right}/></g>
      <path d="M-10 482Q94 414 434 506V710H-10" fill="#486447"/>
      <g transform={place(-33,589,1,right?-4:3)} className="sc-cut" fill="#e6b373">
        <path d="M0-30H470M0 51H470" stroke="#c28156" strokeWidth="24"/>
        {seq(10).map(i=><g key={i} transform={place(i*58,0)}>
          <path d="M-23 97V-61L0-89 23-61V96" stroke="#905236" strokeWidth="3"/>
          <path d="M-21 97V-60L0-86 9-67V95" fill="#fce1a4"/>
          <path d="M0-30v6M0 51v6" stroke="#885137" strokeWidth="6"/>
        </g>)}
      </g>
      {seq(12).map(i=><g key={i} transform={place(i*39,701-i*53%56,.8)}>
        <circle r="55" fill={i%2?'#678449':'#456437'}/><circle cy="-37" r="14" fill={i%3?'#ffc144':'#ee7543'}/>
      </g>)}
    </Wing>)}
  </>
}
