;(()=>{
  const ink='#113d37',red='#b53811',jade='#55967e',paper='#fff1cf'
  const path=(d,fill=ink)=>'<path d="'+d+'" fill="'+fill+'"/>'
  const line=(d,c=ink,w=1.6)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
  const emblems=new Map([
    ['小满',path('M0 39L14 15L18 21L30 2L49 37L36 40Z')+
      path('M21 22L30 3L39 22L31 16L28 20L27 14Z',paper)+path('M8 35L14 25L13 33L25 27L20 35Z',jade)],
    ['槐婆婆',line('M18 12Q14 -1 24 2Q32 2 29 11',ink,3)+
      path('M2 34Q10 28 10 18Q13 6 24 8Q37 8 38 22L46 33Q26 41 2 34')+
      path('M6 33Q24 26 42 33Q28 37 6 33M13 25L17 13L22 12L18 15Z',paper)+
      path('M22 32L27 32L29 38L25 43L20 39Z',red)+line('M10 24Q21 19 39 23',red,3)],
    ['蓼蓼',path('M8 34Q4 9 42 4Q41 35 8 34Z',jade)+path('M4 40Q13 16 41 5L25 22L29 9Q13 16 4 40')+
      line('M1 42L34 12M17 27L19 17M24 21L33 21',ink,2.4)+line('M12 33L31 27',paper,1.5)],
    ['砾生',path('M24 1L22 32L2 29Q17 16 24 1M1 31L23 34L48 29L38 39L13 41Z')+
      path('M27 5Q41 15 44 26L26 30L37 24Z',red)+path('M11 27L19 16L16 26Z',paper)]
  ])
  const column=(x,label,name)=>'<g transform="translate('+x+' 0)">'+
    path('M1 18L34 17L35 85L2 86Z')+
    '<text x="18" y="44" text-anchor="middle" fill="'+paper+'" class="vs-label">'+label[0]+
    '<tspan x="18" y="71">'+label[1]+'</tspan></text>'+
    path('M49 79L201 77L192 80L81 81Z',jade)+
    (name?'<g transform="translate(50 29) rotate(-3 24 22)">'+emblems.get(name)+'</g>'+
    '<text x="151" y="63" text-anchor="middle" class="vs-name" fill="'+ink+'" transform="rotate(-2 151 50)">'+name+'</text>':'')+'</g>'
  const seal='<g transform="translate(260 53) rotate(-8)"><g class="vs-seal">'+
    path('M-26 -25L-14 -27L-11 -25L23 -26L26 -22L25 26L-18 25L-26 22Z',red)+
    line('M-8 -21L20 -21L21 -4M21 0L20 20L-7 21M-9 21L-21 20L-21 -21L-11 -21',paper,1.8)+
    '<text fill="'+paper+'" x="0" y="12" text-anchor="middle" class="vs-name">封</text>'+
    path('M-25 11L-20 9L-24 16ZM10 -25L13 -22L9 -23ZM3 21L9 19L4 24Z',paper)+'</g></g>'
  const style=`<style>
    svg.verdict-slip{display:block;width:100%;max-width:520px;height:auto;margin-inline:auto}
    .verdict-slip .vs-label{font:700 24px var(--serif,serif)}
    .verdict-slip .vs-name{font:700 32px var(--brush,var(--serif,serif))}
    @media(prefers-reduced-motion:no-preference){
      .verdict-slip .vs-seal{animation:vs-press .42s ease-in both}
      @keyframes vs-press{
        0%{opacity:0;transform:translateY(-13px) scale(1.38)}
        54%{opacity:1;transform:scale(.92)}
        72%{transform:scale(1.04)}
        100%{opacity:1;transform:none}
      }
    }
  </style>`
  window.verdictSlip=(first='',second='',sealed=false)=>{
    const a=emblems.has(first)?first:'', b=emblems.has(second)?second:''
    return '<svg class="verdict-slip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 104" role="img" aria-label="换页，'+(a||'未选')+'。代答，'+(b||'未选')+(sealed?'。已封存':'')+'">'+style+
      path('M3 4L178 5L191 3L261 6L516 3L514 39L517 49L513 55L516 100L342 98L330 101L8 99L3 96L6 67L2 48L6 41Z',paper)+
      line('M18 9L164 9L261 11L508 9L509 46M510 59L508 94L306 92L252 94L11 92L10 63M10 43L10 10L16 9',ink,2)+
      '<path d="M260 8L259 95" stroke="'+jade+'" stroke-width="2" stroke-dasharray="5 4"/>'+
      column(21,'换页',a)+column(292,'代答',b)+(sealed?seal:'')+'</svg>'
  }
})()
