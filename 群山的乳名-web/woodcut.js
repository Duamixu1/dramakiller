// Inks shared by the six little paper players.
const woodcut=(()=>{
const ink='#113d37',red='#c43d16',jade='#55967e',paper='#f6e6bf'
const p=(d,fill=ink)=>'<path d="'+d+'" fill="'+fill+'"/>'
const l=(d,stroke=ink,w=2)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="none"/>'
const dot=(x,y,r,f=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
const group=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
const cuts=(x,y,n,dx,dy,angle,paint=paper)=>Array.from({length:n},(_,i)=>group('translate('+(x+dx*i)+' '+(y+dy*i)+') rotate('+(angle+Math.sin(13*i)*11)+')',p('M0 0L'+(1.3+i%3)+' 1L-2 '+(7+i*7%11)+'Z',paint))).join('')
const flower=(x,y,r)=>group('translate('+x+' '+y+') scale('+r+')',[0,76,145,211,280].map(a=>group('rotate('+a+')',p('M0 0Q-10 -8 -3 -15Q6 -19 5 -9L2 -1Z',paper))).join('')+dot(0,0,3,red))
const sprig=l('M1 0Q-2 -28 8 -43M-1 -25L-11 -36')+p('M1 -8Q-26 -16 -19 -29Q-7 -28 1 -8M4 -31Q4 -47 22 -48Q22 -35 4 -31M0 -14Q7 -33 22 -24Q18 -15 0 -14',jade)
// Hinge marks are given in the 228 x 275 print's own coordinates.
const hinge=(part,x,y,angle,s,dx=0,dy=0)=>'<g class="wc-'+part+'" style="transform-origin:'+x+'px '+y+'px;--wc-turn:'+angle+'deg;--wc-x:'+dx+'px;--wc-y:'+dy+'px">'+s+'</g>'
const eyes=(x,y,s,dx,dy)=>hinge('eyes',x,y,0,s,dx,dy)
const lip=(x,y,d,f=ink)=>'<g opacity="0" class="wc-lip" style="transform-origin:'+x+'px '+y+'px">'+p(d,f)+'</g>'
const heads=[
 // A mountain of a coat. One roof is still on his shoulder.
 p('M5 263L16 174Q31 138 86 130L122 121Q197 150 216 231L220 258Q112 278 5 263')+
 p('M42 146L36 115L62 106L66 140',paper)+p('M32 121L50 94L71 112Z',red)+p('M51 140L47 124L54 122L57 139Z')+
 hinge('face',109,127,-5,p('M130 143L90 130L81 81L101 59L159 56L168 82L188 101L168 106L164 127L140 125Z',paper)+
 p('M75 132L59 102L66 101L54 78L66 79Q60 54 91 41L82 28L116 36L130 26L132 37L155 34L153 43L173 44L167 58L181 72L149 70L145 60L134 79L119 75L111 103L102 95L99 119Z')+
 group('translate(98 50) rotate(-20) scale(.94)',sprig)+cuts(71,68,8,6,-3,-18)+
 dot(141,99,8,red)+eyes(155,89,dot(155,89,3.4),2,-2)+l('M140 82L156 78M165 113L151 115M169 83L188 101L167 106M124 98Q122 83 113 92Q110 104 124 106')+
 lip(158,114,'M151 115L165 113L162 119L156 118Z'))+
 p('M78 114Q121 135 156 124L171 153L139 147L192 188L162 195L103 148L71 135Z',red)+cuts(87,121,8,8,2,-22)+
 cuts(29,168,9,7,-2,-3)+cuts(33,201,9,5,-3,14,jade)+cuts(135,221,8,8,-1,24)+
 hinge('prop',69,238,10,p('M53 238L87 189L90 157L106 124L110 139L127 131L121 141L135 138L123 149L136 149L115 169L106 206L83 247Z',paper)+
 l('M83 185L110 195M86 177L111 189M95 185Q63 201 75 183Q81 178 95 185Q80 164 74 169Q69 181 94 185L63 221',red,5)+l('M99 153L114 143M103 158L119 151'),0,-9),
 // Grandmother's collar is nearly as tall as she is.
 p('M14 239Q9 174 56 141L118 113L197 159L219 253Q102 270 14 262',red)+
 hinge('face',107,121,-4,p('M97 145Q108 100 51 123L48 97L30 97L54 74L70 53L123 53L139 107Z',paper)+
 p('M80 57Q87 15 118 27Q164 12 166 62Q192 50 196 84Q207 125 145 146L110 125L108 93L100 83Z','#838688')+
 p('M49 73Q83 37 118 89L109 118Q146 87 176 60Q122 28 84 42Z',jade)+
 l('M55 74L31 97L46 99L56 123L76 118M58 67L73 69M80 103L73 111L63 111M113 85L211 28',ink,3)+dot(210,28,6,red)+
 dot(46,85,13,ink)+dot(46,85,10,paper)+dot(75,85,17,ink)+dot(75,85,14,paper)+eyes(56,83,dot(41,83,3)+dot(70,83,3),7,2)+l('M87 83L111 76',ink,3)+
 cuts(116,43,5,7,-1,-37)+cuts(153,99,5,5,-2,-12)+lip(70,111,'M63 111L75 109L71 116L65 115Z'))+
 p('M7 234L29 147L8 109Q43 144 89 124L132 97L144 119L203 103L184 174L117 211L85 199Z')+
 l('M21 131Q76 166 133 112L105 167L184 125',paper,3)+flower(68,165,.85)+flower(119,176,.47)+flower(172,146,.5)+
 p('M22 262L56 185L96 178Q155 219 182 253Z',red)+cuts(58,204,7,8,2,4)+
 hinge('prop',174,204,6,p('M168 227L155 179L123 191L114 202L119 182L97 190L122 170L157 156L201 210Z',paper)+
 hinge('bell',130,185,14,p('M89 222Q110 214 112 199Q128 164 146 196L160 218L171 222Z')+dot(130,225,8)+l('M110 212L154 212',paper,3)),-5,-4)+cuts(178,189,5,5,10,42),
 // An ear like a folded sail.
 p('M70 158Q16 139 9 74Q65 72 95 118Q68 37 117 6Q155 69 112 151Z',jade)+
 l('M86 151L15 83L52 89M102 128L117 23L92 74M112 73L135 51',paper,3)+
 p('M79 166L111 116L146 126L159 159L206 236L124 217L99 265L37 243Z')+
 hinge('face',119,139,4,p('M83 132L80 71L148 71L202 115L178 115L175 140L133 137L121 163Z',paper)+
 p('M150 92L181 51Q133 56 117 69Q77 49 47 109L85 96L27 135L68 130L40 173L94 150L77 170L121 144L128 87Z')+
 hinge('prop',117,102,11,p('M127 112Q73 118 23 54Q96 70 119 88Z',red)+l('M53 72L111 101L91 88',paper,2))+
 l('M167 87L202 115L177 115M158 92L131 86M156 125L167 128M178 117L175 140L149 139',ink,2.8)+
 eyes(151,102,dot(151,102,3.6),3,0)+cuts(132,111,5,3,1,20,red)+flower(103,72,.62)+lip(162,126,'M155 125L167 127L166 133L160 131Z'))+
 p('M106 165L188 152Q186 235 110 251L80 197Z',jade)+cuts(116,178,9,6,4,21)+
 p('M40 233L70 259L109 230L79 150L96 127L82 136L83 112L75 125L68 107L65 130L53 115L60 141L51 158L72 218Z',paper)+l('M76 143L68 158L78 183M66 146L61 154')+
 p('M142 177Q187 147 216 178Q173 200 142 177Z',red)+l('M149 177Q181 171 207 177',paper,2),
 // Boatman, with a broken comb of scales and a coil of rope
 p('M8 240Q21 178 45 168L32 118L86 87L170 77L173 124Q225 176 217 254L62 267Z')+
 hinge('face',122,158,-5,p('M138 62L142 150L95 176L44 105L53 72Z',jade)+
 p('M48 93L16 76L41 57L50 34L131 27L157 46L167 77Z')+
 p('M28 80L35 65L147 49L161 66Z',red)+cuts(57,44,6,11,-2,-6,paper)+
 hinge('prop',140,113,13,p('M126 107L210 70L202 94L168 105L188 105L149 131Z',jade)+l('M142 111L192 86M149 117L173 108',paper,3))+
 p('M45 105L17 122L59 125L42 138L29 172L53 168L73 188L87 182L118 209L138 134L132 104L115 122L84 112L58 126Z')+
 p('M45 99L20 124L60 121Z',jade)+l('M46 104L69 106M84 93L65 87M58 143L85 150',paper,3)+
 eyes(60,105,dot(60,105,4),-3,2)+cuts(47,86,4,9,-2,-50)+cuts(54,153,7,10,2,-9,jade)+lip(71,147,'M58 143L85 150L76 154L62 151Z',paper))+
 l('M9 246Q35 135 116 239M31 257Q41 183 101 255M51 271Q48 217 78 261',red,12)+
 cuts(139,184,6,7,-4,-28)+cuts(170,220,4,6,-8,-12)+
 l('M28 201L35 214M50 189L54 209M72 192L67 205M90 202L79 210M105 215L95 220',paper,2),
 // The sister wears a whole village.
 p('M9 245L35 145Q14 38 126 45Q174 45 183 129L216 248L164 257L61 250Z')+
 hinge('face',95,159,5,p('M51 115L91 77L117 100L139 89L146 141L116 162L101 180L67 142L36 136Z',paper)+
 l('M57 115L77 113M91 116L113 113M75 144L82 146L96 141M75 122L69 134L78 132',ink,3)+
 eyes(82,123,dot(103,123,3)+dot(61,122,3),-2,-2)+dot(120,132,8,red)+lip(83,144,'M75 144L82 146L96 141L90 149L81 150Z'))+
 cuts(142,62,5,6,7,-32)+cuts(160,124,4,5,4,-19)+
 p('M42 258Q63 156 112 153Q164 153 198 250Z',jade)+
 p('M86 227L73 195L104 184L110 216M120 216L111 186L133 182L151 212',paper)+p('M61 201L84 172L112 190L95 195L98 223L92 226L88 195ZM99 191L116 163L143 181Z',red)+
 hinge('prop',125,90,-6,group('translate(114 63) rotate(-35)',sprig)+group('translate(153 68) rotate(19)',sprig)+
 flower(63,67,.9)+flower(120,55,.82)+flower(149,83,.6))+flower(172,165,.95)+
 l('M8 244Q52 216 92 231T220 231M20 260Q49 234 89 243T210 246',paper,6),
 // Child and a listening shell
 hinge('face',99,177,-7,p('M52 196L33 115Q33 65 91 63Q160 45 171 118L166 174Z')+dot(57,74,32)+dot(139,61,37)+
 p('M79 185L62 135L79 137L95 99L109 125L122 90L158 109L163 128L176 138L161 148L155 167L132 184L133 200Z',jade)+
 p('M95 147L11 118L28 157L84 171',jade)+l('M66 151L25 131M63 159L38 149',paper,3)+
 dot(122,134,8,paper)+dot(156,126,5,paper)+eyes(140,128,dot(126,132,4)+dot(158,125,3),-2,2)+l('M135 160L143 161L150 157')+
 lip(142,160,'M135 160L143 161L150 157L147 165L139 165Z')+cuts(70,92,5,13,-4,55))+
 p('M49 260L58 183L144 169L191 245Z',red)+cuts(68,199,5,7,2,4)+
 hinge('prop',117,234,-16,p('M108 244Q173 123 210 173Q223 238 108 244Z',paper)+
 l('M123 233Q210 222 199 182Q190 166 167 189T172 210Q190 208 185 194L178 200M162 214L128 229',ink,4),-26,-15)
]
// Pauses are part of the acting. Each gesture has a small number of held poses.
const movement=`<style>
@media (prefers-reduced-motion:no-preference){
 .maskprint[data-wc] .wc-face{animation:wc-nod var(--wc-pace) steps(2,end) 1}
 .maskprint[data-wc] .wc-prop{animation:wc-nod var(--wc-pace) steps(3,end) .14s 1}
 .maskprint[data-wc] .wc-eyes{animation:wc-look var(--wc-pace) steps(1,end) 1}
 .maskprint[data-wc] .wc-bell{animation:wc-bell .72s steps(3,end) .34s 1}
 .maskprint[data-wc=talk] .wc-lip{animation:wc-tell 1.65s steps(1,end) 2}
 .maskprint[data-wc=listen] .wc-face{animation-delay:.23s}
 .maskprint[data-wc=reveal] .wc-face{animation-delay:.12s}
 .maskprint[data-wc=reveal].wc-sister .wc-eyes{animation:wc-awake 2.5s steps(2,end) 1}
 @keyframes wc-tell{0%,20%,38%,64%,90%,100%{opacity:0}6%,26%,53%,77%{opacity:1}}
 @keyframes wc-nod{0%,100%{transform:none}18%,69%{transform:translate(var(--wc-x),var(--wc-y)) rotate(var(--wc-turn))}}
 @keyframes wc-look{0%,84%,100%{transform:none}6%,73%{transform:translate(var(--wc-x),var(--wc-y))}74%{transform:scaleY(.17)}}
 @keyframes wc-bell{0%,100%{transform:none}20%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}}
 @keyframes wc-awake{0%,27%{transform:scale(1.8,.22)}49%,100%{transform:none}}
}
</style>`
return (i,mood='still')=>{
 const active=['talk','listen','reveal'].includes(mood)
 const pace=mood==='listen'?3.1:mood==='talk'?1.85:2.35
 const attrs=active?' data-wc="'+mood+'" style="--wc-pace:'+pace+'s"':''
 return '<svg xmlns="http://www.w3.org/2000/svg" class="maskprint'+(i===4?' wc-sister':'')+'"'+attrs+' viewBox="0 0 228 275" aria-hidden="true">'+(active?movement:'')+heads[i]+'</svg>'
}
})()
