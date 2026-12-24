import { Horizon, place, Wing } from './SceneParts'

export function Crane() {
  return <g className="sc-crane">
    <path d="M-43 1L-136 7M-41 4L-142 16" stroke="#2f4043" strokeWidth="4"/>
    <path d="M-84 10Q-16-18 17-11C61-3 79-26 107-20L112-13Q83-17 54 4Q-3 28-84 10" fill="#fff9e6" stroke="#485253" strokeWidth="1.8"/>
    <path d="M105-20L157-14 105-12Z" fill="#243a42"/>
    <path d="M83-19Q97-33 109-19" fill="#c74e37"/>
    <g className="sc-flap">
      <path d="M22-3Q-45-81-138-84Q-103-34-29 6Z" fill="#fffae7" stroke="#716456" strokeWidth="2"/>
      <path d="M-138-84Q-93-79-48-51L-86-53-56-31-118-54-97-47Z" fill="#2b3b3c"/>
      <path d="M-29 6L-107-49 22-3" fill="#d2ccba"/>
    </g>
  </g>
}

export function InkLandscape() {
  return <>
    <div className="sc-vermilion"/>
    <Horizon>
      <g className="sc-ranges sc-cut">
        <path d="M-10 430C329 105 304 530 747 375S1409 129 1620 245V970H-10" fill="#cccebf"/>
        <path d="M-10 349Q161 210 347 418T858 435T1618 317V970H-10" fill="#9eadab"/>
        <path d="M-10 355Q98 376 192 475T699 536T1610 416V966H-10" fill="#809598"/>
        <path d="M-10 463Q555 766 1107 458Q1409 302 1610 351V966H-10" fill="#eae5d3"/>
        <path d="M-10 486C245 367 375 892 867 612S1442 526 1610 472V961H-10" fill="#52777a"/>
        <path d="M-10 550Q260 696 564 701T1214 648Q1469 526 1610 568V962H-10" fill="#294951"/>
        <path d="M-10 786Q265 630 620 800T1166 784T1610 711V960H-10" fill="#162f38" stroke="#d4ab68" strokeWidth="3"/>
      </g>
      <path className="sc-mist" d="M-200 475Q126 440 425 475Q17 513-200 475M994 387Q1398 350 1800 389Q1300 416 994 387" fill="#fbf3dd" opacity=".68"/>
    </Horizon>
    <Wing>
      {[[124,25,.47,-9],[63,116,.32,-3],[201,131,.26,-7]].map(([x,y,s,r])=>
        <g key={x} transform={place(x,y,s,r)}><Crane/></g>)}
    </Wing>
    <Wing right>
      <path className="sc-mist" d="M106 421Q273 414 462 423Q306 426 106 421M223 441Q308 436 435 440Q369 445 223 441" fill="#e6cd98"/>
    </Wing>
  </>
}
