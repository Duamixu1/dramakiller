;(() => {
  let serial = 0
  const ink = '#153a34', green = '#638e7b', skin = '#edb442', pulp = '#ffedc7'
  const print = (d, color = ink) => '<path d="' + d + '" fill="' + color + '" stroke="' + (color === skin ? ink : 'none') + '"/>'
  const sheen =
    print('M228 81Q208 104 215 122Q215 106 231 82ZM231 75L237 61 235 70Z', pulp) +
    print('M220 91L218 99 215 98ZM222 131L230 137 229 132Z')
  const small = print('M248 43Q235 43 226 69C180 119 211 155 240 150Z', skin) + sheen
  const stem = print('M260 44Q256 28 273 14L278 17Q262 31 265 48Z') +
    print('M265 32C285 1 311 26 332 20Q298 60 265 32', green) +
    print('M264 32Q296 28 319 25L304 29 295 36 299 30 286 33 275 27 282 33Z')
  const edge = 'M248 43Q277 34 290 64L304 80'
  const base = 'C310 145 279 157 240 150Z'
  const full = edge + 'Q322 98 315 121' + base
  const bitten = edge + 'Q290 91 295 98Q279 106 295 115Q296 126 315 121' + base
  const hatch = print('M258 49L264 45 270 47ZM263 57L269 51 271 55ZM274 56L281 60 279 63ZM258 130L262 124 263 129ZM277 86L281 88 278 91ZM271 119L273 115 275 120ZM272 72L277 66 276 73Z', ink) +
    print('M254 143Q285 147 301 127Q286 137 254 143Z', pulp)
  const intact = print(edge + 'Q322 98 315 121C310 145 279 157 240 150C211 155 180 119 226 69Q235 43 248 43Z', skin)
  const notch = print('M305 80Q286 86 290 97Q274 105 289 119Q298 133 314 121Q299 123 297 114Q284 106 297 99Q293 91 305 80', pulp)
  const shadow = print('M101 150L170 148 155 151ZM342 146L421 149 388 152ZM138 158Q254 148 377 157L251 156 179 160ZM295 163L334 160 380 163Z', green)
  const motion = `<style>
    .print-pear .little-slice{transform-origin:237px 143px;transform:translateX(-46px) rotate(-24deg)}
    .print-pear .large-slice{transform-origin:268px 105px;transform:translate(54px,-13px) rotate(11deg)}
    .print-pear .before-bite{opacity:0}
    @media(prefers-reduced-motion:no-preference){
      .print-pear .little-slice{animation:pear-share .82s ease-out both}
      .print-pear .large-slice{animation:pear-lift 1.85s ease-in-out both}
      .print-pear .before-bite{animation:pear-gone 1.34s step-end both}
      .print-pear .after-bite{animation:pear-gone 1.34s step-start reverse both}
      @keyframes pear-share{from{transform:none}74%{transform:translateX(-47px) rotate(-29deg)}}
      @keyframes pear-lift{
        from{transform:none}
        34%,45%{transform:translate(28px,0) rotate(4deg)}
        71%{transform:translate(66px,-20px) rotate(17deg)}
        76%{transform:translate(62px,-16px) rotate(12deg)}
      }
      @keyframes pear-gone{from{opacity:1}to{opacity:0}}
    }
  </style>`
  window.printPear = bittenOnce => {
    const id = 'pear-cut-' + ++serial
    const whole = print(full, skin)
    const split = '<g class="little-slice">' + small + '</g><g class="large-slice">' + stem +
      '<g class="before-bite">' + whole + '</g><g class="after-bite">' + print(bitten, skin) + notch +
      '</g>' + hatch + print('M252 54L249 118 245 144 248 65Z', pulp) + '</g>'
    const label = bittenOnce ? '梨分成了大小两块，大的已被咬了一口' : '一只带青叶的梨'
    return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label +
      '" class="print-pear" viewBox="0 0 520 170" style="display:block;width:100%;height:auto">' +
      '<defs><filter id="' + id + '" x="-20%" y="-30%" width="140%" height="160%">' +
      '<feTurbulence baseFrequency=".29 .38" numOctaves="3" seed="17" result="grain"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="grain" scale="3.1" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' + motion + '<g filter="url(#' + id + ')">' + shadow +
      '<g stroke="' + ink + '" stroke-width="4" stroke-linejoin="round">' +
      (bittenOnce ? split : stem + intact + sheen + hatch) + '</g></g></svg>'
  }
})()
