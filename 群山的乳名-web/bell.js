// The same pool and bell stay in register in both prints. Only the cloth,
// ties and clapper move. Each SVG is self-contained and uses no fragment IDs.
;(()=>{
  const ink='#113d37', jade='#55967e', paper='#f6e6bf', rust='#c43d16'
  const p=(d,color=ink)=>'<path fill="'+color+'" d="'+d+'"/>'
  const l=(d,color=ink,w=2,extra='')=>'<path fill="none" stroke="'+color+'" stroke-width="'+w+'" d="'+d+'" '+extra+'/>'
  const g=(name,body,style='')=>'<g class="pb-'+name+'" style="'+style+'">'+body+'</g>'
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const flower=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+
    [12,78,154,218,285].map(a=>'<path fill="'+paper+'" transform="rotate('+a+')" d="M0 0Q-9 -4 -6 -11L-2 -14L0 -10L4 -14Q12 -8 0 0"/>').join('')+
    '<circle r="3.7" fill="'+rust+'"/></g>'
  const reeds=p('M4 173L70 155L89 163L116 137L157 149L124 180L47 180Z M405 175L432 145L477 157L511 141L553 161L535 174Z')+
    p('M67 167Q18 145 18 118Q56 127 68 162Q65 127 90 105Q94 141 67 167M94 165Q107 123 134 118Q135 145 94 165M467 164Q449 130 455 108Q482 118 467 164M491 149Q482 108 517 87Q520 123 491 149M507 146Q536 116 551 126Q541 148 507 146',jade)+
    l('M35 135L69 168L82 126M102 157L123 132M460 128L465 159M506 109L491 156M521 140L532 133',paper,2)+
    flower(75,164,.84)+flower(489,157,.95)+flower(514,162,.45)
  const pool=p('M11 179L150 171L446 168L550 179L468 183L521 190L406 193L467 200L307 206L211 205L65 198L148 192L28 190L89 184Z',jade)+
    p('M20 188L105 185L78 191ZM405 186L521 184L490 189ZM161 193L209 191L180 197ZM353 198L447 192L391 199Z',paper)
  const ear=p('M257 47C219 -10 325 -13 301 43L289 43Q306 10 275 15Q253 18 274 41Z')+
    l('M250 29Q246 11 272 8M286 8Q306 13 301 24',paper,3)+
    p('M282 17Q253 40 212 14L198 17Q217 32 259 32L207 39L211 49L284 24Z',rust)
  const bowl=p('M126 144L153 124Q186 114 194 83Q210 29 270 31Q345 26 368 79L384 112L431 143Q405 169 277 178Q149 167 126 144Z')+
    p('M165 126Q196 111 202 82Q222 37 265 42L250 51L271 48Q229 58 210 108L223 105L200 116Z M334 58Q358 70 364 107L387 126L356 114Z',jade)+
    p('M194 107Q213 52 253 49Q223 57 208 102ZM307 46L342 62L326 48Z',paper)+
    p('M224 86L230 72L228 84ZM232 82L238 69L235 82ZM326 80L322 68L329 81ZM335 81L330 69L339 84Z',paper)+
    p('M169 118Q259 75 387 108L400 121Q257 85 156 129ZM180 103Q266 64 374 97L377 101Q254 72 172 111Z',rust)+
    p('M135 143Q274 92 421 143Q286 200 135 143Z',paper)+
    p('M150 144Q263 107 409 143Q274 182 150 144Z')+
    p('M165 144Q270 119 394 143L366 146L381 141Q265 131 165 144Z',jade)+
    l('M183 157Q254 181 378 157',jade,2)+flower(277,98,1.13)
  const engraving=g('inscription','<text x="280" y="80" text-anchor="middle" font-size="36" font-family="var(--brush, serif)" fill="'+paper+'">小半</text>')
  const clapper=g('tongue',p('M269 124L292 124L288 156Q310 169 296 188L278 194Q249 185 264 162L273 157Z')+
    p('M274 131L284 132L281 155L277 155Z M265 177Q264 166 274 165L269 177L275 186Z',paper)+
    l('M281 186L293 177',jade,3))
  const felt=repeat(15,i=>{
    const x=186-i*4-(i%3), y=54+i*9, end=561-x+i%4
    const start='M'+x+' '+y
    const row=start+'Q272 '+(y-12+i*1.3)+' '+end+' '+(y+2)
    const color=i%5===3?ink:jade
    return g('strip',p(row+'l7 13Q281 '+(y+3+i*1.25)+' '+(x-8)+' '+(y+15)+'Z',color)+
      l(row,ink,1.6)+l('M'+(x+4)+' '+(y+5)+'Q273 '+(y-6+i*1.3)+' '+(end-4)+' '+(y+7),i%3===0||color===ink?paper:ink,2,'stroke-dasharray="'+(4+i%5)+' '+(4+i%4)+'"')+
      p('M'+(end-8)+' '+(y+1)+'l6 4l-12 3Z',i%4===1?rust:paper),
      '--pb-delay:'+(220+(14-i)*39)+'ms;transform-origin:'+x+'px '+y+'px')
  })
  const ties=g('wrap',l('M171 98Q306 139 404 134M162 118Q270 86 399 124',rust,6)+
      l('M171 96Q254 124 342 128',paper,1.3))+
    g('knot',p('M204 106Q170 64 148 96Q133 128 202 114L198 104Q145 110 158 97Q167 85 204 115ZM210 104Q246 69 260 92Q266 122 206 116L208 110Q253 109 251 95Q244 84 216 116Z',rust)+
      p('M195 103L214 99L220 118L203 124L191 113Z',ink)+p('M201 106L212 104L214 115L205 119L198 113Z',rust)+
      l('M201 108L210 114',paper))+
    g('end-left',p('M204 109Q167 145 111 136L117 149Q151 159 209 115Z',rust))+
    g('end-right',p('M206 113Q237 136 203 181L214 191Q246 140 211 109Z',rust))
  const pulse=repeat(3,i=>g('ripple',
    l('M108 176Q2 188 126 204Q178 211 245 211M306 211Q529 209 514 189Q511 180 452 176',ink,2.5)+
    l('M134 201Q180 207 204 206M380 204L455 198',paper,2),
    '--pb-i:'+i))
  const style=`<style>
    svg.bell-scene[data-pb]{display:block;width:100%;height:auto;max-width:660px;max-height:225px}
    [data-pb] .pb-ripple{transform-origin:280px 182px;opacity:0}
    [data-pb=bound] .pb-ripple:first-child{opacity:.6}
    [data-pb=open] .pb-cover{opacity:0}
    [data-pb] .pb-tongue{transform-origin:280px 124px}
    [data-pb] .pb-knot,[data-pb] .pb-end-left,[data-pb] .pb-end-right{transform-origin:204px 112px}
    @media(prefers-reduced-motion:no-preference){
      [data-pb=bound] .pb-ripple{animation:pb-heart 3.75s ease-out calc(var(--pb-i) * .3s - 1s) infinite}
      [data-pb=open] .pb-ripple{animation:pb-waves 1.55s ease-out calc(var(--pb-i) * .31s + 1.03s) both}
      [data-pb=open] .pb-tongue{animation:pb-chime 1.65s ease-in-out .8s both}
      [data-pb=open] .pb-inscription{animation:pb-uncover .28s .86s ease-out backwards}
      @keyframes pb-uncover{from{opacity:0}}
      [data-pb=open] .pb-cover{opacity:1}
      [data-pb=open] .pb-strip{animation:pb-peel .64s cubic-bezier(.38,.06,.68,1) var(--pb-delay) both}
      [data-pb=open] .pb-knot{animation:pb-unwind .47s ease-in both}
      [data-pb=open] .pb-end-left{animation:pb-slacken .55s ease-in both}
      [data-pb=open] .pb-end-right{animation:pb-unfasten .6s ease-in both}
      [data-pb=open] .pb-wrap{animation:pb-loose .68s ease-in both}
      @keyframes pb-heart{0%{opacity:0;transform:scale(.41,.15)}13%{opacity:.48}54%,100%{opacity:0;transform:scale(.97,.92)}}
      @keyframes pb-waves{0%{opacity:0;transform:scale(.15,.12)}18%{opacity:.9}100%{opacity:0;transform:scale(1.09,1.21)}}
      @keyframes pb-chime{0%,100%{transform:none}18%{transform:rotate(-19deg)}42%{transform:rotate(13deg)}65%{transform:rotate(-6deg)}86%{transform:rotate(3deg)}}
      @keyframes pb-peel{0%{transform:none}48%{transform:translate(-22px,-38px) rotate(-7deg) scale(.92,1.18);opacity:1}100%{transform:translate(-155px,-126px) rotate(-19deg) scale(.61,.4);opacity:0}}
      @keyframes pb-unwind{0%{transform:none}45%{transform:rotate(-15deg) scale(1.2,.65)}100%{transform:translate(-54px,-35px) rotate(-51deg) scale(.44);opacity:0}}
      @keyframes pb-slacken{0%{transform:none}100%{transform:translate(-127px,54px) rotate(-30deg);opacity:0}}
      @keyframes pb-unfasten{0%{transform:none}100%{transform:translate(157px,26px) rotate(-74deg);opacity:0}}
      @keyframes pb-loose{0%,30%{transform:none}100%{transform:translate(157px,126px) rotate(-6deg);opacity:0}}
    }
  </style>`
  window.printBell=lifted=>'<svg xmlns="http://www.w3.org/2000/svg" class="bell-scene" role="img" aria-label="'+(lifted?'银铃露出刻字「小半」':'十五层毡覆盖着耳铃')+'" viewBox="0 0 560 218" data-pb="'+(lifted?'open':'bound')+'">'+style+reeds+pool+g('ripples',pulse)+ear+bowl+(lifted?engraving:'')+clapper+g('cover',felt+ties)+'</svg>'
})()
