// The seal belongs to the inner sheet. Only the cover turns.
;(()=>{
  const ink='#113d37',jade='#55967e',red='#c43d16',paper='#f6e6bf'
  const p=(d,f=ink)=>'<path fill="'+f+'" d="'+d+'"/>'
  const line=(d,c=ink,w=1.7)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'"/>'
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const flower=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+
    [12,84,139,215,283].map(a=>'<path transform="rotate('+a+')" fill="'+paper+'" d="M0 0Q-11 -3 -7 -13L-3 -16L-1 -12L4 -16Q12 -10 0 0"/>').join('')+
    '<path fill="'+red+'" d="M-4 1L-2 -4L4 -2L3 4L-2 3Z"/></g>'

  // The cut through the ridges is paper colour. A few dry skips break the ink.
  const stamp='<g transform="translate(326 87) rotate(-14)" class="sld-finger">'+
    repeat(9,i=>{
      const a=37-i*3.45,b=47-i*4.4
      return '<path fill="none" d="M2 '+b+'C'+(-a*.9)+' '+(b*.95)+' '+(-a)+' '+(b*.65)+' '+(-a)+' -4S'+(-a*.42)+' '+(-b-2)+' 3 '+(-b)+'S'+a+' '+(-b*.77)+' '+(a-1)+' -2S'+(a*.42)+' '+(b-.75)+' 3 '+b+'" stroke="'+red+'" stroke-width="'+(2.3+i%3*.23)+'" stroke-dasharray="'+(11+i)+' .8 28 1.3 '+(19-i)+' .6" stroke-dashoffset="'+(17*i)+'"/>'
    })+p('M-3 3Q-7 -9 2 -9L3 5L0 2L-1 -5Z',red)+
    p('M-38 -10Q-21 12 14 -15Q-13 25 -38 -10Z',paper)+
    p('M-32 16L-29 11L-31 18ZM-19 -41L-12 -42L-17 -40ZM21 -26L26 -23L21 -24ZM-1 31L7 30L1 33ZM12 19L14 21L8 22Z',paper)+'</g>'
  const sheet=p('M254 15L400 13L404 149L394 158L253 156Z')+
    p('M258 15L398 15L400 148L394 154L259 152Z',paper)+
    line('M259 149L400 150M394 16L397 146M259 146L396 147',jade,1.8)+
    p('M271 105l4 -1l1 4l-4 1Z')+line('M273 106Q276 115 273 127L269 128','#275888',2.1)+
    line('M278 26L383 25L384 140L278 139Z',ink,1.3)+
    line('M287 38L287 30L294 30M369 30L377 30L377 39M287 128L287 134L296 134M370 134L378 134L378 128',red)+
    stamp
  const cover=p('M252 12L403 10L405 149L254 150Z')+
    p('M277 18L394 16L396 144L275 142Z',jade)+
    p('M277 133L306 83L322 102L357 50L396 96L396 145L278 143Z')+
    p('M293 112L306 83L321 102L309 98L305 105L306 96ZM324 100L357 50L382 80L361 72L360 84L350 71Z',paper)+
    line('M284 134L297 124L314 128L344 117L359 121L390 111M290 138L333 134L346 128L372 131L389 126',jade,3)+
    p('M281 22L311 21L312 86L280 86Z',paper)+
    '<text x="296" fill="'+ink+'" text-anchor="middle" font-size="19" font-weight="700" font-family="Songti SC, serif">'+
    '<tspan x="296" y="42">春</tspan><tspan x="296" y="61">祭</tspan><tspan x="296" y="81">册</tspan></text>'+
    p('M335 46Q326 28 348 25Q367 25 359 43Q354 56 335 46',red)+
    lacedEdge()
  function lacedEdge(){
    return repeat(7,i=>p('M'+(339+i*7)+' 96l5 -9l-3 11Z',jade))
  }
  const verso=p('M252 12L403 10L405 149L254 150Z')+p('M271 16L399 15L401 145L271 144Z',paper)+
    line('M278 21L393 20L395 138L278 139Z',jade,1.25)+
    p('M307 136L324 94L309 65L330 46L323 27L390 26L392 102L363 90L340 122Z',jade)+
    p('M302 139Q370 106 354 37Q361 54 361 73L384 43L367 80L359 83L351 99L391 87L350 105L323 138Z')+
    p('M360 79Q366 52 342 49Q335 64 360 79M374 68Q386 57 382 35Q367 43 374 68M347 109Q342 92 314 98Q327 111 347 109M376 95Q383 81 393 87L395 104Z',jade)+
    flower(352,42,.9)+flower(333,99,.65)+flower(384,78,.69)
  const thread=repeat(5,i=>{
    const y=26+i*27
    return p('M255 '+y+'l4 -4l11 1l2 6l-9 4Z',ink)+line('M249 '+(y+1)+'l18 -2M249 '+(y+5)+'l18 -2',red,2.9)
  })+line('M262 24L264 132M267 24L268 131',red,2.8)+
    p('M264 126L241 150L248 152L264 136L274 156L278 151L268 126Z',red)
  const style=`<style>
    svg.spring-ledger[data-sld]{width:100%;height:auto;max-width:520px;display:block;margin-inline:auto;flex-shrink:1}
    [data-sld] .sld-front,[data-sld] .sld-back{transform-origin:262px 83px}
    [data-sld=closed] .sld-back,[data-sld=open] .sld-front{visibility:hidden}
    [data-sld=closed] .sld-book{transform:translateX(-64px)}
    [data-sld=open] .sld-back{transform:scaleX(-1)}
    @media (prefers-reduced-motion:no-preference){
      [data-sld=open] .sld-book{animation:sld-drift .94s cubic-bezier(.46,.06,.24,1) both}
      [data-sld=open] .sld-front{animation:sld-turn-over .94s linear both}
      [data-sld=open] .sld-back{animation:sld-settle .94s linear both}
      [data-sld=open] .sld-tie{animation:sld-tug .94s ease-out both}
      @keyframes sld-drift{0%,8%{transform:translateX(-64px)}82%{transform:translateX(2px)}100%{transform:none}}
      @keyframes sld-turn-over{
        0%{visibility:visible;transform:none}
        16%{transform:scaleX(.98) skewY(-2deg)}
        36%{transform:scaleX(.57) skewY(-4deg)}
        48%{transform:scaleX(.01) skewY(-3deg);visibility:visible}
        48.01%,100%{visibility:hidden;transform:scaleX(0)}
      }
      @keyframes sld-settle{
        0%,48%{visibility:hidden;transform:scaleX(0)}
        48.01%{visibility:visible;transform:scaleX(-.01) skewY(-3deg)}
        63%{transform:scaleX(-.78) skewY(-4deg)}
        74%{transform:scaleX(-1)}
        82%{transform:scaleX(-.97) skewY(-1.6deg)}
        91%,100%{visibility:visible;transform:scaleX(-1)}
      }
      @keyframes sld-tug{0%,100%{transform:none}43%{transform:translateY(-3px)}74%{transform:translateY(2px)}}
    }
  </style>`
  window.springLedger=open=>'<svg class="spring-ledger" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 170" role="img" aria-label="'+
    (open?'册页上已有一枚干透的朱印，指纹里缺了一弯月牙':'红双线装订的春祭册')+'" data-sld="'+(open?'open':'closed')+'">'+
    style+'<g class="sld-book">'+sheet+'<g class="sld-front">'+cover+'</g><g class="sld-back">'+verso+'</g><g class="sld-tie">'+thread+'</g></g></svg>'
})()
