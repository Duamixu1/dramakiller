;(() => {
  const ink = '#153a34', jade = '#638e7b', vermilion = '#d44420', paper = '#f6e4c3'
  const mark = (d, color = ink) => '<path fill="' + color + '" d="' + d + '"/>'
  const place = (x, y, scale, angle, drawing) =>
    '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' + drawing + '</g>'
  const joint = (name, drawing) => '<g class="tide-' + name + '">' + drawing + '</g>'
  const motion = `<style>
    @media (prefers-reduced-motion:no-preference){
      .last-tide .tide-fleet{transform-origin:280px 155px;animation:ls-heave 6.3s ease-in-out infinite}
      .last-tide .tide-flag{transform-origin:5px -61px;animation:ls-flag 1.9s ease-in-out infinite}
      .last-tide .tide-tender .tide-flag{animation-delay:-.65s}
      .last-tide .tide-tender{transform-origin:517px 162px;animation:ls-roll 3.3s ease-in-out infinite}
      .last-tide .tide-line{transform-origin:470px 155px;animation:ls-tension 3.3s ease-in-out infinite}
      .last-tide .tide-wash{animation:ls-wash 5.2s ease-in-out infinite alternate}
      .last-tide .tide-wash:nth-child(even){animation-duration:3.6s;animation-delay:-2.5s}
      .last-tide .tide-ripple{animation:ls-ripple 7s ease-in-out infinite alternate}
      .last-tide .tide-flock{animation:ls-glide 14s ease-in-out infinite alternate}
      .last-tide .tide-gull{transform-origin:16px 7px;animation:ls-wings 3.8s ease-in-out infinite}
      .last-tide .tide-flock>g:nth-child(2) .tide-gull{animation-delay:-1.6s}
      .last-tide .tide-flock>g:nth-child(3) .tide-gull{animation-delay:-.4s}
      .last-tide .tide-arrival{animation:ls-arrive 3.6s cubic-bezier(.2,.63,.32,1) both}
      .last-tide .tide-unwind{transform-origin:470px 155px;animation:ls-unwind 3.6s cubic-bezier(.2,.63,.32,1) both}
      .last-tide .tide-unwind path{animation:ls-slack 3.6s cubic-bezier(.2,.63,.32,1) both}
      @keyframes ls-heave{0%,100%{transform:translateY(2px) rotate(-.75deg)}48%{transform:translateY(-3px) rotate(.72deg)}}
      @keyframes ls-flag{0%,100%{transform:skewY(7deg) scaleX(.9)}43%{transform:skewY(-6deg)}68%{transform:skewY(2deg) scaleX(.95)}}
      @keyframes ls-roll{0%,100%{transform:translateY(2px) rotate(-2.1deg)}50%{transform:translateY(-2px) rotate(1.65deg)}}
      @keyframes ls-tension{0%,100%{transform:skewY(2.4deg)}50%{transform:skewY(-2.4deg)}}
      @keyframes ls-wash{from{transform:translate(-8px,2px)}to{transform:translate(7px,-3px)}}
      @keyframes ls-ripple{from{transform:translateX(15px)}to{transform:translateX(-14px)}}
      @keyframes ls-glide{from{transform:translate(-15px,3px)}to{transform:translate(30px,-6px)}}
      @keyframes ls-wings{0%,26%,53%,100%{transform:scaleY(1)}13%,39%{transform:scaleY(.28)}}
      @keyframes ls-arrive{from{transform:translateX(188px)}to{transform:translateX(0)}}
      @keyframes ls-unwind{from{transform:scaleX(5)}to{transform:scaleX(1)}}
      @keyframes ls-slack{from{d:path("M470 155Q493 161 517 162")}to{d:path("M470 155Q493 180 517 162")}}
    }
  </style>`

  const gull = joint('gull', mark('M0 2Q10 -1 16 6Q23 -1 33 0Q21 3 17 11Q9 3 0 2'))
  const shell = mark('M-80 -7Q-51 4 -9 0Q51 -2 82 -16L72 4 51 26 -37 35 -65 24Z') +
    mark('M-75 -4Q0 14 77 -11L57 17Q4 36 -58 23Z', vermilion) +
    mark('M-68 4Q-31 12 18 6Q-24 16 -68 4M24 6L65 -3Q55 4 24 6M-49 17Q-4 22 45 13Q14 24 -49 17', paper)
  const flag = mark('M0 0L3 -69 6 -71 4 0ZM4 -48Q11 -18 29 2H26Q11 -14 4 -48') +
    joint('flag', mark('M4 -68Q16 -72 28 -67L45 -68Q31 -59 21 -62L6 -57 18 -57 32 -55 5 -50Z', vermilion))
  const flower = mark('M0 -3C-3 -13 8 -10 5 -3C15 -6 12 5 5 3C10 12 -2 13 0 5C-7 12 -13 3 -5 1C-14 -5 -3 -10 0 -3', paper) +
    mark('M-1 -2L3 -1 2 2 -2 2Z')
  const pear = mark('M0 -10Q-4 -9 -4 -4C-18 13 13 14 6 0Q3 -3 2 -9Z', paper)
  const tree = mark('M-45 -53Q-66 -59 -58 -78Q-66 -89 -51 -94Q-44 -119 -25 -110Q-11 -130 5 -118Q25 -129 34 -111Q60 -116 57 -94Q70 -88 63 -75Q73 -59 54 -56Q55 -41 39 -43Q25 -31 14 -48Q-8 -35 -17 -49Q-43 -31 -45 -53', jade) +
    mark('M-48 1Q-12 -3 -10 -22L-13 -51 -24 -68 -47 -75 -26 -74 -38 -89 -18 -72 -7 -62 -6 -90 1 -100 0 -72 14 -88 19 -102 19 -87 33 -94 15 -78 3 -60 5 -49Q21 -70 39 -72L49 -84 44 -71 52 -67Q28 -69 13 -47Q2 -28 9 -12L37 -4 29 3Z') +
    mark('M-6 -30L-2 -16 -14 -5 -7 -16Z', paper) +
    place(-24, -93, 1, 0, flower) + place(5, -108, .79, 0, flower) + place(40, -97, .94, 0, flower) +
    place(-40, -63, .95, -10, pear) + place(34, -56, 1, 9, pear)
  const roots = mark('M91 146Q148 131 190 134Q266 106 333 134Q402 124 481 151L454 165 361 159 273 172 175 152 110 161Z') +
    mark('M107 146Q163 134 207 142Q164 138 107 146M208 140Q238 127 283 129L252 134Q265 145 327 146Q275 150 239 135ZM340 138Q400 133 447 145Q391 138 340 138M175 146Q234 166 310 156Q236 171 175 146M318 152Q378 142 449 155L362 151Z', paper)
  const house = mark('M-31 0L-30 -52 -1 -71 31 -54 30 1Z') +
    mark('M-26 -3L-27 -47 -4 -64 25 -49 26 -3Z', paper) +
    mark('M-40 -41L-11 -74 12 -72 12 -83 20 -85 21 -68 40 -44 13 -46Z', vermilion) +
    mark('M-21 -38H-8V-25H-21ZM8 -39H20V-26H8ZM-7 0L-6 -19 6 -20 7 1Z') +
    mark('M-16 -39H-14V-24H-16ZM12 -40H14V-24H12ZM-22 -33H20V-31H-22Z', paper)
  const street = place(217, 128, 1.02, -6, house) + place(344, 132, .9, -2, house) +
    place(145, 146, .74, -7, house) + place(200, 142, .7, 4, house) +
    place(280, 137, 1.42, 3, house) + place(368, 142, .91, -3, house) + place(429, 150, .65, 7, house) +
    mark('M92 148L257 132 382 137 487 148 473 160 104 164Z') +
    mark('M113 150L265 138 331 143 263 141ZM340 145L455 149 438 151ZM215 152L284 146 375 151 293 150Z', paper)
  const school = place(570, 167, .87, -1, shell) + place(622, 165, .75, 2, flag) +
    mark('M518 172L516 119H523L524 143H543V170H537V149H524L525 171ZM547 136L591 134L590 143H586L587 168H581L579 144H557V169H551L550 144H547ZM595 167V143H610L611 117H618L617 167H610L609 149H601V167Z') +
    mark('M554 128L579 127 578 134 554 135ZM595 140L612 139 610 145 594 146Z', vermilion)
  const crest = mark('M0 35Q42 39 71 12Q95 -10 118 6Q106 3 106 13Q104 7 96 10Q127 26 152 25Q166 25 199 11L200 58H0Z') +
    mark('M0 42Q43 47 88 9Q56 51 0 47M65 40Q90 19 91 15Q111 47 171 30Q122 55 94 31L91 24Z', jade) +
    mark('M0 32Q36 34 68 10Q46 34 0 37M115 17Q143 31 187 11Q157 34 120 23M24 53Q68 49 86 21Q75 49 24 53M106 38Q150 57 187 32L157 49 132 48Z', paper)
  let sequence = 0
  window.lastTide = (orchard, boat) => {
    const entering = !window.document?.querySelector('article .last-tide')
    const cut = 'last-tide-' + ++sequence
    const alt = '春潮中的船队载着' + (orchard ? '连根托起的梨园' : '连成一片的老街') + (boat ? '，右侧还有一船课桌椅' : '')
    const cargo = orchard ? place(172, 142, .81, -12, tree) + place(265, 130, 1, 1, tree) +
      place(347, 142, .71, 9, tree) + place(427, 148, .53, 13, tree) + roots : street
    // The 47-unit towline extends by 188 units as the school boat comes into view.
    const tow = joint('line','<path d="M470 155Q493 180 517 162" fill="none" stroke="' + ink + '" stroke-width="2.5" vector-effect="non-scaling-stroke"/>')
    const convoy = joint('fleet',place(97, 155, .85, -7, flag) + cargo +
      place(149, 153, .96, 4, shell) + place(283, 160, 1.08, -1, shell) + place(428, 154, 1, 2, shell) +
      (boat ? joint(entering ? 'arrival' : 'arrived',joint('tender',school)) +
        joint(entering ? 'unwind' : 'moored',tow) : ''))
    return '<svg xmlns="http://www.w3.org/2000/svg" class="last-tide" role="img" aria-label="' + alt +
      '" viewBox="0 0 680 235" style="width:100%;height:auto;display:block;overflow:hidden">' + motion +
      '<defs><filter id="' + cut + '" x="-4%" y="-6%" width="108%" height="112%"><feTurbulence baseFrequency=".24 .33" numOctaves="3" seed="30" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
      '<g filter="url(#' + cut + ')">' +
      mark('M533 16C561 14 581 37 577 62Q576 83 559 89L523 91Q488 81 494 46Q501 17 533 16', vermilion) +
      mark('M463 74L533 69 573 72 541 74ZM510 80L640 78 579 83 496 85Z', paper) +
      joint('flock',place(50, 42, 1.08, -9, gull) + place(89, 26, .7, -9, gull) + place(34, 63, .6, -5, gull)) +
      mark('M-8 110Q33 102 67 122L120 140H0ZM458 133Q500 117 524 127Q569 103 586 112Q630 72 656 90L692 76V150L461 142Z', jade) +
      mark('M-4 143L195 151 464 145 657 140 683 137V243H-4Z', jade) +
      joint('ripple',mark('M0 150L110 147 67 152ZM418 145L662 139 543 146ZM485 159L604 151 588 156ZM17 175L181 167 123 176ZM370 184L650 161 550 176ZM454 196L631 184 511 197Z', paper)) +
      convoy + joint('wash',place(-90, 146, 1.3, 2, crest)) + joint('wash',place(94, 183, 1.03, 2, crest)) +
      joint('wash',place(271, 178, 1.27, 2, crest)) + joint('wash',place(485, 191, 1.07, -3, crest)) +
      joint('wash',place(605, 165, 1.15, 6, crest)) + '</g></svg>'
  }
})()
