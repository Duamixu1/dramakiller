// Objects are drawn in a common 200 × 160 space. No room data lives here.
;(() => {
  'use strict'
  const ink='#473e32', red='#b1412c', green='#215955', gold='#d3a252', pale='#fff1c8'
  const path=(d,fill='none',s=ink,w=1.65,attr='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'" '+attr+'/>'
  const line=(d,s=ink,w=1.55,attr='')=>path(d,'none',s,w,attr)
  const dot=(x,y,r,f=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
  const g=(t,content,cls='')=>'<g transform="'+t+'" class="'+cls+'">'+content+'</g>'
  const label=(x,y,str,size=18,color=ink)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="700" font-family="Songti SC,STSong,serif">'+str+'</text>'
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const printed=()=>document.documentElement.classList.contains('print-edition')
  const pine='#113d37', stamp='#c43d16', pulp='#f6e6bf', jade='#55967e', indigo='#275888'
  const block=(d,f=pine)=>path(d,f,'none')
  const cuts=(x,y,n,dx,dy,angle,f=pulp)=>repeat(n,i=>
    g('translate('+(x+dx*i)+' '+(y+dy*i)+') rotate('+(angle+Math.sin(17*i)*9)+')',
      block('M0 0L'+(2+i%3)+' 1L-1 '+(6+5*i%9)+'Z',f)))
  // Keep the outline of the single sliding loop from the tide print.
  function cord(){
    return line('M4 77Q48 72 102 97Q146 108 191 88',stamp,16)+
      cuts(14,69,5,10,1,-24,pine)+cuts(148,92,4,11,-3,-28,pine)+
      g('translate(96 95) scale(.69)',
        line('M-34 2C-74 -1 -109 -95 -62 -92C-26 -96 -17 -17 -12 8M2 2C65 -3 63 -56 94 -51M-6 5Q31 20 75 46',pine,40)+
        line('M-34 2C-74 -1 -109 -95 -62 -92C-26 -96 -17 -17 -12 8M2 2C65 -3 63 -56 94 -51M-6 5Q31 20 75 46',stamp,31)+
        block('M84 -66L117 -69L99 -55L129 -49L93 -36L73 -41M59 49L92 78L85 59L111 69L81 38L65 34',stamp)+
        path('M-40 -18Q-12 -34 25 -24L31 27L-25 41Q-49 19 -40 -18Z',stamp,pine,5)+
        block('M-84 -77L-58 -86L-72 -88ZM-91 -62L-60 -72L-78 -70ZM-81 -40L-48 -56L-63 -52ZM-71 -24L-43 -46L-57 -41ZM-38 -40L-6 -31L-21 -42ZM-43 -59L-10 -52L-29 -63ZM-48 -75L-23 -73L-42 -84ZM-21 20L19 5L-5 6ZM-27 7L23 -11L-10 -4ZM38 -27L45 -1L47 -17ZM54 -38L63 -11L63 -27ZM66 -56L78 -29L73 -46ZM39 10L32 33L42 23ZM58 18L48 48L61 27ZM74 28L65 58L76 42Z')+
        block('M-19 -23L-9 34L-22 11ZM0 -22L9 24L0 14ZM-28 -18L-33 -6L-27 22ZM38 -12L51 -14L57 -30L48 -28ZM57 31L65 53L66 32ZM-63 -96Q-83 -99 -80 -72Q-70 -91 -63 -96M-73 -49L-65 -52L-57 -34ZM-50 -81L-39 -66L-34 -52Z',pulp))
  }
  function blade(right,back){
    const tone=right?stamp:jade
    return g(right?'translate(200) scale(-1 1)':'',
      block('M100 111L65 100L75 99Q34 89 27 66L42 73Q16 56 10 12Q52 9 72 36L72 25Q90 37 95 74L100 69Z')+
      block('M18 20Q70 56 95 98L66 90L69 86Q40 76 29 54L39 59Z',tone)+
      block('M13 12Q55 34 97 98L64 65L48 59L61 59Z',pulp)+
      cuts(39,24,6,9,8,-12)+cuts(31,53,5,10,8,-75)+
      block('M100 82L70 81L62 151L100 152Z')+
      block('M100 86L75 87L68 146L100 147Z',back?tone:pulp))+
      g('translate(100 84) scale(1.22)',back?line(pearCut(right),pulp,3):pearHalf(right))
  }
  const layers=(d,c,w)=>c.map((color,i)=>line(d,color,w[i])).join('')
  const rope=d=>layers(d,['#652b26','#ad3820','#ec6744'],[11,8,4])+line(d,'#ffd196',1.6,'stroke-dasharray="1 6"')
  const brass=d=>layers(d,[ink,'#ad7134','#ffdc89'],[11,8,3])
  const paper=(d,b='#f1d89c')=>path(d,b)+line(d,'#9b6237',.9,'stroke-dasharray="6 2 3"')
  const ticket=back=>paper('M15 44L22 42L181 44L184 68Q169 77 184 86L183 116L133 115L127 118L78 115L70 118L15 115L14 85Q27 76 15 68Z')+
    path('M24 52H175L168 67Q163 78 175 88L174 104H24V88Q35 76 24 65Z',back?'#ead5a7':'#fdf0cb',green)+
    line('M28 56H171M27 100H170M66 58V98',green,1)+
    (back?
      label(47,86,'七',22)+line('M78 69h72m-72 9h71m-71 9h54','#b99658',2)+line('M120 44l-7 28 10 44','#fff7da',3):
      printed()?label(46,86,'冬七',17,green)+
        block('M81 78L111 63L124 72L139 60L162 78L142 73L134 81L118 71L103 80L105 74Z',jade)+
        line('M80 86h11m19 0h48M131 91h17',green,2):
      label(45,84,'冬七',16,green)+label(118,85,'冬 渡',23,green))+
    path('M76 115L63 104L88 105L98 85L106 104L129 108L116 115L78 115Z',red,'#82352c',1)+
    line('M33 109H56M142 110H165',red,1.8)
  function key(back){
    return g('rotate(27 104 83)',
      rope('M54 80Q22 59 24 85Q25 99 43 104')+
      brass('M75 76H173V93H163V82H154V90H145V76')+
      brass('M69 53C45 41 27 82 49 99C79 125 103 64 69 53Z')+
      path('M46 83Q68 82 61 57Q83 77 60 84L58 100Z','#5f856c')+
      line('M90 68v16m5-16v16m45-14v12',ink,3)+
      line('M90 69v12m5-12v12m45-10v9',gold,1)+
      g('rotate(-39 124 75)',paper('M87 25L149 26L156 31V64L90 63Z','#f8e2ad')+label(123,51,back?'三更交':'二更领',16,red)+
        dot(96,34,3)+line('M95 32Q78 24 74 63',red,3)))
  }
  function lamp(back){
    const scene=path('M18 100L62 67L81 77L102 49L179 99L174 122H20Z','#4b7765',green)+
      path('M10 99H186L177 112L149 121L129 139H56L32 119Z','#90b8a1',green)+
      line('M32 108H90M77 117h32M115 107h30m-23 10h22m-84 7h18m10 8h18',pale,2.2)
    if(back)return g('rotate(6 100 80)',scene+
      path('M49 70H149V116H48Z','#ab7147')+path('M47 68L60 52H154L146 70Z','#705438')+
      path('M59 62L73 23H129L125 63Z',pale,red,3)+line('M40 69H151M44 79H151',ink,2)+
      path('M94 76H106V93L102 96H94Z',gold)+dot(100,84,2))
    return scene+g('translate(12 0)',line('M115 54Q109 -10 73 33L68 45M30 28L147 17','#553921',4)+
      path('M55 48C24 116 97 133 103 80Q101 63 91 48Z','#f09a44')+
      path('M71 47C49 84 71 119 84 98Q93 79 79 47Z',pale,'#b27529',1)+
      line('M52 56H94M45 75H102M48 90H101M74 109v16M54 50H93M60 102h26','#98402c',3)+
      path('M45 48L60 36H85L100 48Z','#3a635d')+
      line('M74 115l-3 20m4-23 5 20',red,3)+dot(75,113,5,gold))
  }
  function page(back){
    return g('rotate(-7 100 80)',paper('M43 19L155 16L161 132L142 145H42L40 101Z','#fff1cb')+
      line('M55 132V32H144V130Z',red,2.8)+line('M60 128V37H140V128Z',red,.9)+
      repeat(4,i=>dot(back?146:53,46+i*23,3,'#704133'))+
      path('M136 145L139 125L160 132Z','#debb7b')+
      (back?line('M146 46C143 19 178 41 163 69S188 89 174 111M146 49C141 26 172 39 159 68S179 103 166 118',red,2):
       line('M53 46C48 36 15 38 28 64S12 81 12 106M53 49C48 40 21 42 32 62S16 88 18 99',red,2)))
  }
  const knot=()=>printed()?cord():rope('M16 82Q42 61 94 85C118 97 159 48 173 75C186 104 143 121 102 97S67 21 41 47S52 95 79 87Q141 68 182 106')+
    rope('M79 63Q69 88 84 110M98 66Q88 97 100 103M75 96Q100 75 114 93')+
    path('M172 103L177 95L188 101L185 112Z',gold)+line('M176 99L182 103','#ffe9a7',2)
  const pearCut=right=>right?'M0 34L22 29':'M-22 39L0 34'
  function pearHalf(right){
    const pear=right?'M0 10C9 11 7 21 16 31Q24 50 0 49':'M0 49Q-27 49 -16 31C-7 18 -11 10 0 10'
    return path(pear,'#fbd977','#7d452c',2)+
      line(pearCut(right),'#764131',2.1)+
      (right?line('M0 11Q2 3 9 2','#764131',2):path('M0 11Q-9 -1 -15 6Q-11 12 0 11Z',green))
  }
  function leaf(right,back){
    if(printed())return blade(right,back)
    const mirror=right?'translate(200 0) scale(-1 1)':''
    return g(mirror,path('M99 91C84 37 66 12 9 13C29 68 31 109 87 103L100 117Z',right?'#be6a31':'#2c7665')+
      path('M12 15C43 34 59 72 94 98C38 95 35 70 12 15Z',right?'#d89c44':'#73a06c','none')+
      line('M18 19Q59 64 100 103',pale,2)+
      repeat(7,i=>line('M'+(35+i*8)+' '+(39+i*8)+'q-3 -12 -9 -19m9 19q-9 0 -13 -4','#ffdc8e',.9))+
      path('M100 93L80 94L73 143L100 146Z',back?'#9f6432':'#d3a25a','#65462b',1.4)+
      line('M80 99L75 139M82 101L78 134','#f7cd75',1.5))+
      g('translate(100 92)',back?line(right?'M0 34l24 -5':'M-10 36L0 34','#693321',3):pearHalf(right))
  }
  function felt(back){
    return g('rotate(-16 100 80)',path('M34 34L157 40L172 124L44 122Z','#2c4b48')+
      repeat(6,i=>path('M34 '+(34-i*2)+'L155 '+(37-i*2)+'L169 '+(118-i*2)+'L40 '+(117-i*2)+'Z',i===5?'#51887b':'#2d5955','#213c36',1.2))+
      line('M44 32L149 37L157 98L46 96Z','#ebc17a',2,'stroke-dasharray="2 5"')+
      path('M50 57Q96 34 151 61L147 95Q104 71 57 92Z','#cadbd4')+
      line('M59 61Q107 43 143 65M61 68L75 60M65 75L86 59M121 79L140 62','#fff4cd',2)+
      dot(66,73,4,'#886d44')+dot(137,73,4,'#886d44')+
      (back?line('M70 52L101 89M93 50L108 71M87 80L113 58','#67867f',2):label(102,75,'左耳',20,green)))
  }
  const pieces=[ticket,key,lamp,page,b=>g(b?'translate(200 0) scale(-1 1)':'rotate(-7 100 80)',knot()),
    b=>g('translate(45 0)',leaf(false,b)),b=>g('translate(-45 0)',leaf(true,b)),felt]

  const sides=[
    ['冬七 · 上半颗歪星','旧折痕穿过墨线'],
    ['值签 · 二更领','同一把钥匙，三更交'],
    ['二更将尽，灯还亮着','灯下，一张纸被抽出'],
    ['红边纸上空无一字','背面垂着两股红线'],
    ['指腹宽的绳耳','绳尾少绕了一圈'],
    ['叶柄刻着左半只梨','刀痕从断口穿了出去'],
    ['叶柄刻着右半只梨','断口有一道斜斜的刻痕'],
    ['银片上刻着「左耳」','毡角藏着缝补过的旧线']
  ]
  const reveal=[
    ['核验冬七','冬渡担保 · 两半歪星接上了'],
    ['掀开值签','三更封蜡压住了蓝单线'],
    ['等潮退去','桥下，也有一只单手可解的结'],
    ['合上舌叶','连横过梨身的刀痕都合上了']
  ]
  // The original leaf returns to the red binding. The replacement stays pinned
  // while the stub slides down to meet it. Both share the torn star at y=115.
  function winterTicket(){
    const book=block('M-54 19L39 14L46 138L30 146L-52 147Z')+
      block('M-47 23L35 17L44 137L32 143L-47 143Z',jade)+
      repeat(4,j=>line('M-54 '+(43+j*23)+'h11m-11 5h11',stamp,2))
    const blank=g('',paper('M-44 22L40 19L43 129L31 138L-44 139Z')+
      line('M-29 32L32 30L33 127L-29 129Z',stamp,1.9)+
      line('M-24 37L27 35L28 122L-24 124Z',stamp,.85)+
      block('M30 138L29 126L43 129Z',jade)+
      repeat(4,j=>dot(-37,45+j*23,3.4,pine))+
      line('M-37 44Q-41 42 -45 43M-37 48L-45 48',stamp,2)+
      g('',repeat(3,j=>line('M-37 '+(67+j*23)+'l-8 -1m8 5h-8',stamp,2)),'rl-catches'),'rl-blank')
    const page=paper('M0 116L70 118L78 115L127 118L133 115L183 116L185 175L175 185L1 184Z')+
      repeat(3,j=>dot(9,127+j*23,3.2,pine))+
      line('M9 173Q5 150 9 150L9 127Q3 120 -5 128L-10 134',indigo,3.4,'class="rl-single" pathLength="1" stroke-dasharray="1"')+
      path('M76 115L116 115L118 137L96 126L71 137Z',red,'#82352c',1)+
      label(73,155,'冬渡担保',19,green)+g('',label(73,178,'',20,pine),'rl-holder')+
      repeat(7,j=>line('M'+(142+j*2)+' 169q-14 -35 2 -35t7 32',red,1))+
      block('M175 184L174 173L185 175Z',jade)+
      g('',path('M21 137L126 135L128 181L22 182Z',pine,pine,2)+
        label(74,165,'春祭见证',19,pulp)+block('M21 137L38 137L21 151Z',jade),'rl-pasted')
    return book+blank+g('translate(61 -31)',page+g('',ticket(false),'rl-move-left')+
      g('',block('M76 112L113 111L115 118L98 116L78 118Z',stamp),'rl-join'))
  }
  function compareArt(i){
    const left=part=>g('',part,'rl-move-left')
    const right=part=>g('',part,'rl-move-right')
    const detail=(cls,part)=>printed()?g('',part,'rl-'+cls):''
    if(i===0)return winterTicket()
    if(i===1)return g('translate(-42 -2)',paper('M16 30H270V134H16Z')+label(83,73,'二更　砾生',17)+label(81,108,'三更　交匣',17)+
      line('M25 82H144M154 41V120','#bc804c',2)+
      repeat(3,j=>dot(177,44+j*37,6,pine)+dot(219,44+j*37,5,pine))+
      line('M174 35Q172 59 174 81T174 130M181 35Q179 59 181 81T181 130',stamp,3.5)+
      line('M219 35Q222 58 219 81T219 130',indigo,5)+
      dot(220,79,25,'#853629')+dot(220,78,22,'#d66841')+label(220,85,'封',21,pale)+
      line('M211 54L215 51L218 54L222 50L226 52',pulp,2)+
      right(detail('witness',paper('M11 24L147 26L260 22L275 29V140L9 138Z')+
        line('M25 34L260 32L262 131L21 128Z',red,2.5)+
        g('translate(25 34) scale(.68)',lamp(false)))+
        g('translate(108 12) scale(.85)',paper('M43 22H161V136H43Z','#f7da97')+
        g('translate(13 3) scale(.87)',g('',key(false),'rl-pendant')))+
        detail('pull',line('M239 46Q277 91 295 60T352 49',stamp,4)+dot(239,46,5,stamp)+dot(239,46,2,pulp))))
    if(i===2)return g('translate(-46 0)',
      path('M-10 136L10 65L64 24L89 31L106 58Q178 68 235 41L265 26L304 77V133Z','#50796a',green)+
      path('M60 137L97 92Q127 66 235 86L248 140Z','#c9b782')+
      line('M74 130L113 102M171 93l17 29M195 103l16 29','#926f51')+
      repeat(12,j=>line('M'+(80+11*j)+' 34v43','#855d3c',2))+
      rope('M55 21Q145 52 237 21')+rope('M55 57Q145 82 237 53')+
      g('translate(58 27)scale(.92)',g('',knot(),'rl-wet-knot'))+
      detail('drops',[ [94,109],[131,116],[196,111] ].map(([x,y])=>
        g('translate('+x+' '+y+')',block('M0 0Q-9 13 1 13Q8 11 0 0',jade),'rl-drop')).join(''))+
      g('',path('M-30 74Q7 66 41 76T113 75T190 75T270 72T340 73V172H-30Z','#318085',green)+
        g('',repeat(4,j=>line('M-5 '+(81+16*j)+'q18 -5 35 0t35 0t35 0m46 0q12 4 41 0t45 0t52 0','#bee4d5',2)),'rl-swash'),'rl-water'))
    return left(leaf(false,false))+right(leaf(true,false))+
      detail('nick',g('translate(100 84) scale(1.22)',line('M-22 39L22 29',pine,3,'pathLength="1" stroke-dasharray="1"')))
  }
  // Map the existing copperplate drawing onto three inks and unprinted paper.
  const tones=new Map([
    [pine,[ink,green,'#652b26','#82352c','#553921','#704133','#3a635d','#705438','#213c36','#2d5955','#2c4b48','#7d452c','#764131','#98402c','#b27529','#693321','#65462b','#855d3c','#853629','#886d44']],
    [jade,['#ab7147','#b99658','#9b6237','#ad7134','#4b7765','#90b8a1','#5f856c','#51887b','#67867f','#356ba3','#50796a','#318085','#bc804c','#926f51','#debb7b']],
    [stamp,[red,gold,'#ec6744','#ad3820','#f09a44','#fbd977','#d66841','#b63d29']],
    [pulp,[pale,'#f1d89c','#f8e2ad','#fdf0cb','#ffd196','#ead5a7','#fff7da','#ffdc89','#fff1cb','#cadbd4','#fff4cd','#ebc17a','#f7da97','#bee4d5','#c9b782']]
  ].flatMap(([tone,colors])=>colors.map(c=>[c,tone])))
  function art(content,view='-60 0 320 160',fine=false){
    if(printed()){
      content=content.replace(/#[0-9a-f]{6}/g,c=>tones.get(c)||c)
        .replace(/stroke-width="([\d.]+)"/g,(_,n)=>'stroke-width="'+(n<2.6?Number(n)*1.5:n)+'"')
      // Keep the grain off the fine counters of the receipts' lettering.
      const texture=fine?'<defs><filter id="rl-fine"><feTurbulence type="fractalNoise" baseFrequency=".14" numOctaves="3" result="grain" seed="18"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.15" xChannelSelector="R" yChannelSelector="G"/></filter></defs>':''
      return '<svg class="rl-art rl-print'+(fine?' rl-fine':'')+'" aria-hidden="true" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="bevel" stroke-linecap="square">'+texture+content+'</svg>'
    }
    return '<svg class="rl-art" aria-hidden="true" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">'+content+'</svg>'
  }
  function plate(i,compare){
    const text=compare?reveal[i]:sides[i]
    const front=compare?compareArt(i):pieces[i](false)
    const back=compare?'':art(pieces[i](true))
    const a=compare?text[0]:'翻面',b=compare?'复原':'翻回'
    return '<button type="button" class="rl-plate" data-rl="'+(compare?'compare':'inspect')+'" data-rl-i="'+i+'" aria-pressed="false" title="'+a+'">'+
      '<span class="rl-images">'+art(front,undefined,compare&&i<2)+back+'</span>'+
      '<span class="rl-caption"><span class="rl-off">'+(compare?'':text[0])+'</span><span class="rl-on">'+text[1]+'</span>'+
      '<span class="rl-action"><i data-lucide="rotate-cw"></i><span class="rl-off">'+a+'</span><span class="rl-on">'+b+'</span></span></span></button>'
  }
  let chime
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-rl]')
    if(!el)return
    const open=el.getAttribute('aria-pressed')==='false'
    el.setAttribute('aria-pressed',String(open))
    el.title=el.querySelector(open?'.rl-action .rl-on':'.rl-action .rl-off').textContent
    window.coast?.cue?.('paper')
    if(el.dataset.rl==='compare'){
      clearTimeout(chime)
      const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const delay=printed()&&!still?[1450,740,1250,815][el.dataset.rlI]:0
      if(open)chime=setTimeout(()=>{
        if(el.isConnected&&el.closest('dialog[open]')&&el.getAttribute('aria-pressed')==='true')window.coast?.cue?.('match')
      },delay)
    }
  })
  window.relics={
    inscribe(panel,i,result){
      if(i!==0)return
      const holder=panel.querySelector('.rl-holder text')
      const name=result.match(/领票人?[「：\s]*([\u4e00-\u9fff]{2,3})/)?.[1]
      if(holder&&name)holder.textContent='领票 '+name
    },
    icon:i=>pieces[i]?'<span class="rl-icon">'+art(pieces[i](false),'0 0 200 160')+'</span>':'',
    inspect:i=>pieces[i]?plate(i,false):'',
    compare:i=>reveal[i]?plate(i,true):''
  }
})()
