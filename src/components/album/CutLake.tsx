/** 封面拱窗内的套色纸雕。自选相片只加窗框，保留原有画面。 */
export function CutLake() {
  return <svg viewBox="0 0 270 230" className="cut-lake" preserveAspectRatio="xMidYMid slice">
    <path fill="#accaca" d="M0 0H270V230H0Z"/>
    <g className="inlay">
      <circle cx="150" cy="61" r="29" fill="#f6b849" stroke="#ffde84" strokeWidth="2.5"/>
      <path d="M20 72Q25 60 43 63Q61 39 79 59Q94 58 102 72M162 57Q167 47 183 47Q198 25 220 45Q234 44 241 57" fill="#fff0cd"/>
    </g>
    <g className="inlay">
      <path d="M-10 133L68 64 102 87 132 77 183 42 276 124V211H-10" fill="#617e80" stroke="#446b69" strokeWidth="1.8"/>
      <path d="M14 123L68 64 79 127ZM69 136L183 42 162 97 138 134Z" fill="#849e8f"/>
      <path d="M45 85L68 64 101 87 79 80 73 87 65 75ZM118 91L182 41 231 87 196 69 200 84 178 62 166 82 164 70 141 94 147 77Z" fill="#f9eed6"/>
    </g>
    <g className="inlay">
      <path d="M-8 87Q39 83 95 131Q112 139 177 106Q248 68 285 78V229H-5" fill="#3d7067" stroke="#92aa7f" strokeWidth="3"/>
      <path d="M0 115Q51 104 100 143H170Q229 106 280 100V230H0Z" fill="#7b954e"/>
      <path d="M-6 146Q148 138 279 145V230H-6Z" fill="#62a8a0" stroke="#f1cc7b" strokeWidth="3"/>
      <path d="M0 157Q134 157 157 177Q95 185 0 180M270 144L174 163 270 188M0 216Q130 198 270 207V234H0" fill="#327975"/>
      <path d="M101 153H157M133 161H169M144 185H197M93 192H157M134 198H164" stroke="#f3dca0" strokeWidth="3"/>
    </g>
    <g className="inlay">
      <path d="M0 139L92 181 111 214 180 208 273 150V241H0Z" fill="#174e48"/>
      {[[19,206,1.42],[52,214,1.1],[88,225,.72],[194,219,.53],[214,218,.92],[254,221,1.34]].map(([x,y,s],i)=><g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-3 0v-23h6V0Z" fill="#bd8a47"/>
        <path d="M0-112L-24-66H-14L-34-38H-21L-41-11H40L23-38H31L15-66H23Z" fill={i%2?'#285048':'#256256'} stroke="#153d38" strokeWidth="1.5"/>
        <path d="M0-111L-24-66H-14L-34-38H-21L-41-11H0Z" fill={i%2?'#65884c':'#71a17b'}/>
      </g>)}
      <path d="M0 209L72 192 137 212 249 191 270 205V240H0Z" fill="#1c4744"/>
      <path d="M159 174L173 153 177 174Z" fill="#fff2da"/>
      <path d="M152 176H183L177 182H160Z" fill="#b64632"/>
    </g>
  </svg>
}
