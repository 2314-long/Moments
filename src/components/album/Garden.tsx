import { Horizon, place, Scatter, seq, Sprig, Wing, type Point } from './SceneParts'

export function Blossom({ x, y, size, light }: Point & {size:number; light:boolean}) {
  return <g transform={place(x,y,size,x%72)}>
    {seq(5).map(i=><g key={i} transform={'rotate('+i*72+')'}>
      <path d="M0 2C-55-31-28-66 0-47C31-64 45-28 0 2" fill={light?'#f09a96':'#b84054'} stroke="#ac4853"/>
      <path d="M0 0C-53-29-29-68 0-47Z" fill={light?'#ffe4d3':'#f6787b'}/>
      <path d="M0 0L-7-23 1-10 7-28 3 0Z" fill="#ffebad"/>
    </g>)}
    <circle r="9" fill="#ffa435" stroke="#fff2b2" strokeWidth="3"/>
  </g>
}

export function Garden() {
  return <>
    <Horizon>
      <path d="M-10 400Q80 110 294 306Q441 261 596 386Q883 172 1112 302Q1344 68 1637 314V939H-10" fill="#eeb1ab"/>
      <path className="sc-cut" d="M-10 500Q205 245 434 484Q743 296 990 447Q1371 214 1611 383V953H-10" fill="#c87989"/>
      <path d="M0 505H1600V959H0Z" fill="#f5b799" stroke="#ffe2b5" strokeWidth="6"/>
      <path d="M-5 541Q270 623 819 583T1608 539V959H-5" fill="#db8a8d"/>
      <path d="M-15 604Q326 592 657 686T1605 627V959H-15" fill="#b9677c"/>
      {seq(30).map(i=><path key={i} d={'M'+(i*377%1600)+' '+(533+i*117%400)+'q28-4 75 0q-66 6-75 0'} fill="#ffdda9" opacity=".62"/>)}
    </Horizon>
    <div className="sc-love-sun"/>
    {[false,true].map(right=><Wing right={right} key={String(right)}>
      <g transform={right?'translate(400) scale(-1 1)':undefined}>
        <g className="sc-branch sc-cut">
          <path d="M-21-211Q70-91 310-67L257-43Q142-33 46-89L132 65Q-8-20-21-96Z" fill="#733c48"/>
          <path d="M-20-144Q57-28 103 143M15-130Q153-50 181 42M160-71Q282-11 321-9" stroke="#733c48" strokeWidth="12" fill="none"/>
          {[[40,-133,1.52],[130,-96,1.3],[226,-96,1.05],[313,-66,.91],[270,-20,.58],[191,8,.74],[59,-3,1.18],[11,84,.84],[110,111,.7],[74,146,.44]].map(([x,y,s],i)=>
            <Blossom key={x} x={x} y={y} size={s} light={!!(i%3)}/>)}
        </g>
        {[[98,228,.83],[160,173,.42],[55,321,.49]].map(([x,y,s])=>
          <g key={x} transform={place(x,y+(right?45:0),s)}>
            <g className="sc-heart sc-cut" style={{animationDelay:-s*4+'s'}}>
              <path fill="#b33c50" d="M0 48C-115-21-27-82 0-37C27-82 115-21 0 48Z"/>
              <path fill="#f56470" d="M0 48C-115-21-27-82 0-37Z"/>
              <path fill="#ffae9f" d="M-46-8Q-59-32-30-46Q-46-22-46-8"/>
            </g>
          </g>)}
        <g className="sc-cut">
          <Sprig x={-22} y={696} angle={17} size={1.13}/><Sprig x={26} y={730} angle={61} size={1.24}/>
          <Sprig x={205} y={745} angle={41} size={.89}/>
          {[[38,492,1.12],[112,573,.76],[38,648,1.66],[192,628,1.29],[288,694,.88],[359,671,.52],[144,701,.67]].map(([x,y,s],i)=>
            <Blossom key={y} x={x} y={y} size={s} light={!!(i%2)}/>)}
        </g>
      </g>
    </Wing>)}
    <Scatter petals/>
  </>
}
