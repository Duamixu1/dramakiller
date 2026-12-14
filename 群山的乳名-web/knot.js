;(()=>{
  const red='#be3a15',paper='#f6e6bf',ink='#113d37',jade='#55967e'
  const shape=(d,fill=red)=>'<path d="'+d+'" fill="'+fill+'"/>'
  const stroke=(d,color,width,attr='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+attr+'/>'
  const cord=d=>stroke(d,red,8)+stroke(d,paper,1.45,'stroke-dasharray="5 8 9 12 4 11" stroke-dashoffset="3"')
  const twine=shape('M8 34L95 32L168 36L178 43L99 41L6 40Z')+
    shape('M8 34L4 37L8 39M412 38L419 40L412 44M249 39L345 36L413 38L414 44L333 46L246 45Z')+
    stroke('M14 37L111 36L168 39M256 42L410 40',paper,1.4,'stroke-dasharray="9 6 3 13"')
  const loop=cord('M164 39Q188 39 210 32Q248 15 248 30C250 51 219 53 202 39Q177 21 171 33Q161 51 186 51Q208 50 225 42L256 41')+
    stroke('M201 32L222 48M199 50L218 30',ink,11)+
    cord('M201 32L222 48M199 50L218 30')+
    shape('M199 43Q179 67 150 60L145 66Q180 76 207 45M214 47Q230 64 259 66L264 57Q236 60 222 42')+
    stroke('M168 65L175 64L195 53M221 49L238 59',paper,1.6)
  const flower='<g class="pk-bloom">'+
    shape('M217 20Q231 -2 255 8Q246 25 217 20M216 18Q193 -2 180 10Q193 26 216 18Z',jade)+
    stroke('M194 12L213 19L239 11M212 18L211 29',ink,2)+
    [7,79,155,225,299].map(a=>'<path transform="rotate('+a+' 212 22)" fill="'+paper+'" stroke="'+ink+'" stroke-width="1.5" d="M212 23Q197 13 207 5L212 7L216 4Q226 12 212 23Z"/>').join('')+
    shape('M208 19L214 17L217 23L212 27L207 24Z')+'</g>'
  const loose='<g class="pk-left">'+cord('M7 37Q84 23 126 41Q154 51 169 32C187 10 195 37 180 42Q167 47 165 35Q160 55 193 59')+
    stroke('M184 58L202 59M188 59L199 65',red,2.6)+'</g><g class="pk-right">'+
    cord('M414 39Q344 51 281 32Q250 23 240 42C227 64 217 38 236 31Q247 28 246 42Q243 15 213 19')+
    stroke('M217 18L201 17M216 18L204 13',red,2.4)+'</g>'
  const frayed='<g class="pk-away">'+cord('M7 37Q65 25 112 50C128 58 154 63 168 46')+
    stroke('M165 49Q180 45 185 32M164 48L189 49M163 47Q168 58 180 59M163 47L166 32',red,2.6)+'</g>'+
    '<g class="pk-back">'+cord('M413 39Q334 56 293 30Q273 15 239 32')+
    stroke('M247 28L221 29M242 31L225 40M245 29Q235 38 240 49M244 29L230 18',red,2.6)+'</g>'
  const style=`<style>
    svg.promise-knot{display:block;width:100%;max-width:420px;height:auto;margin-inline:auto}
    @media(prefers-reduced-motion:no-preference){
      .promise-knot .pk-left,.promise-knot .pk-away{transform-origin:6px 37px}
      .promise-knot .pk-right,.promise-knot .pk-back{transform-origin:413px 39px}
      .promise-knot .pk-left,.promise-knot .pk-right{animation:pk-wait 2.1s steps(4,end) 1}
      .promise-knot .pk-tie{transform-origin:210px 40px;animation:pk-pull .64s ease-out both}
      .promise-knot .pk-bloom{transform-origin:212px 33px;animation:pk-open .78s ease-out both}
      .promise-knot .pk-away{animation:pk-slip .68s ease-out both}
      .promise-knot .pk-back{animation:pk-slip .63s ease-in-out both}
      @keyframes pk-wait{0%,100%{transform:none}45%,65%{transform:rotate(-1.5deg)}}
      @keyframes pk-pull{0%{transform:scale(.84,1.21)}61%{transform:scale(1.08,.93)}100%{transform:none}}
      @keyframes pk-open{0%{transform:rotate(-20deg) scale(.23)}70%{transform:rotate(5deg) scale(1.04)}100%{transform:none}}
      @keyframes pk-slip{0%{transform:scaleX(1.15) rotate(-4deg)}66%{transform:scaleX(.95) rotate(1.6deg)}100%{transform:none}}
    }
  </style>`
  const marks=new Map([
    ['pending',['红绳两头尚松',loose]],
    ['bound',['红绳已系紧',twine+'<g class="pk-tie">'+loop+'</g>']],
    ['kept',['如约，绳结上开了一朵梨花',twine+loop+flower]],
    ['broken',['红绳松脱，两头散开',frayed]]
  ])
  window.promiseKnot=status=>{
    const [label,drawing]=marks.get(status)||marks.get('pending')
    return '<svg xmlns="http://www.w3.org/2000/svg" class="promise-knot" role="img" aria-label="'+label+'" viewBox="0 0 420 78">'+style+drawing+'</svg>'
  }
})()
