// A single Web Audio graph per table. No samples, timers or audio work before a gesture.
;(() => {
  const preference = 'lishan.sound'
  let enabled = true
  try { enabled = localStorage.getItem(preference) !== 'off' } catch {}
  let ctx, master, sea, strings, cues, noise, phraseTimer
  let scene = null, ducked = false, phrase = 0, chant, surfLevel = null
  const oneShots = new Set()
  const last = new Map()
  const audible = () => enabled && !document.hidden
  const ramp = (param, value, time) => param.setTargetAtTime(value, ctx.currentTime, time)

  function gain(to, volume) {
    const node = ctx.createGain()
    node.gain.value = volume
    node.connect(to)
    return node
  }

  function filter(to, type, hz, q = .65) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = hz
    node.Q.value = q
    node.connect(to)
    return node
  }

  function position(to, pan) {
    const node = ctx.createStereoPanner()
    node.pan.value = pan
    node.connect(to)
    return node
  }

  function breathe(param, period, depth) {
    const wave = ctx.createOscillator()
    wave.frequency.value = 1 / period
    wave.connect(gain(param, depth))
    wave.start()
  }

  // White noise from different points in one loop for undertow, two breakers and wind.
  function surf(pan, low, high, volume, period, offset) {
    const wash = gain(position(sea, pan), volume)
    const color = filter(wash, 'lowpass', high)
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    source.connect(filter(color, 'highpass', low))
    breathe(color.frequency, period * .89, high * .27)
    breathe(wash.gain, period, volume * .55)
    breathe(wash.gain, period * 2.41, volume * .29)
    source.start(0, offset)
  }

  function build() {
    ctx = new AudioContext()
    master = gain(ctx.destination, 0)
    sea = gain(master, 1)
    strings = gain(master, 1)
    cues = gain(master, 1)
    // Two quiet early reflections, softened by the sea air.
    const reverb = ctx.createBiquadFilter()
    reverb.type = 'lowpass'
    reverb.frequency.value = 1800
    cues.connect(reverb)
    for (const [delay, pan] of [[.104, -.52], [.211, .45]]) {
      const tap = ctx.createDelay()
      tap.delayTime.value = delay
      tap.connect(position(gain(master, .095), pan))
      reverb.connect(tap)
    }
    noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    surf(0, 90, 420, .21, 9.3, .8)
    surf(-.48, 380, 1850, .09, 7.45, 1.2)
    surf(.42, 480, 2600, .065, 8.74, 3.7)
    surf(.06, 800, 1200, .046, 16.2, 5.1)
    setMix()
  }

  function setMix() {
    if (!ctx) return
    const quiet = scene === 2 || scene === 3
    ramp(sea.gain, surfLevel ?? (quiet ? .56 : .95), .8)
    ramp(strings.gain, quiet ? .15 : scene === 1 ? .55 : 1, .6)
    ramp(master.gain, !audible() ? 0 : ducked ? .035 : .61, ducked ? .024 : .13)
  }

  function envelope(to, t, volume, attack, length) {
    const v = gain(to, 0)
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(volume, t + attack)
    v.gain.exponentialRampToValueAtTime(.00001, t + length)
    return v
  }

  function track(node) {
    oneShots.add(node)
    node.onended = () => oneShots.delete(node)
  }

  function partial(to, hz, t, volume, attack, length) {
    const wave = ctx.createOscillator()
    track(wave)
    wave.frequency.value = hz
    wave.connect(envelope(to, t, volume, attack, length))
    wave.start(t)
    wave.stop(t + length)
  }

  function bell(to, hz, t, pan, strength) {
    const voice = position(to, pan)
    // A slightly split fundamental and the uneven partials of cast metal.
    partial(voice, hz, t, strength, .009, 2.1)
    partial(voice, hz * 1.004, t, strength * .33, .008, 1.7)
    partial(voice, hz * 2.71, t, strength * .17, .005, .78)
    partial(voice, hz * 4.17, t, strength * .055, .003, .36)
  }

  function rustle(t, pan, hz, length) {
    const paper = ctx.createBufferSource()
    track(paper)
    paper.buffer = noise
    const tone = filter(envelope(position(cues, pan), t, .16, length * .22, length), 'bandpass', hz)
    tone.frequency.exponentialRampToValueAtTime(hz * .46, t + length)
    paper.connect(tone)
    paper.start(t, Math.random() * 4, length)
  }

  function playPhrase() {
    if (!audible()) return
    // Leave room between short bowed figures for the players' voices.
    const figures = [[196, 293.66, 440], [220, 329.63, 392], [164.81, 247, 369.99], [146.83, 220, 329.63]]
    const notes = figures[phrase++ % figures.length]
    if (!ducked && scene !== 2 && scene !== 3) {
      notes.forEach((hz, i) => {
        const voice = position(strings, (i - 1) * .28)
        const t = ctx.currentTime + i * 1.45
        const level = .043 - i * .006
        partial(voice, hz, t, level, 1.4, 10)
        partial(voice, hz * .997, t, level * .54, 1.8, 10)
        partial(voice, hz * 2, t, level * .24, 1.2, 8)
        partial(voice, hz * 3, t, level * .09, 1, 6)
      })
    }
    phraseTimer = setTimeout(playPhrase, 12500 + Math.random() * 5200)
  }

  function sync() {
    if (!ctx) return
    setMix()
    if (!audible()) {
      clearTimeout(phraseTimer)
      phraseTimer = null
      for (const node of oneShots) node.stop()
      oneShots.clear()
      last.clear()
      chant = null
      ctx.suspend().catch(() => {})
    } else {
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (!phraseTimer) playPhrase()
    }
  }

  function unlock() {
    if (!audible() || !window.AudioContext) return
    try {
      if (!ctx) build()
      sync()
    } catch { enabled = false }
  }

  function cue(name,pan=0) {
    if (!ctx || !audible() || ducked) return
    const t = ctx.currentTime
    if (t - (last.get(name) ?? -1) < .12) return
    last.set(name, t)
    const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    switch (name) {
      case 'boardStep':case 'stoneStep':{
        const wet=name==='stoneStep',side=position(cues,pan)
        const note=(wet?82:119)+(Math.random()-.5)*9
        partial(side,note,t,.095,.008,.155)
        partial(side,note*(wet?3.14:1.74),t+.014,.031,.004,.124)
        rustle(t+.018,pan,wet?1620:760,wet?.205:.118)
        if(wet)partial(position(cues,-pan),note*2,t+.145,.023,.015,.328)
        break
      }
      case 'bough':
        rustle(t,pan,3750,.72)
        rustle(t+.28,pan*.47,2680,.64)
        break
      case 'drip':
        for(let i=0;i<3;i++){
          const at=t+i*.219,side=position(cues,pan*(i%2?-1:1))
          partial(side,620+pan*100,at,.067/(1+i*2),.004,.14)
          partial(side,940+pan*110,at+.032,.044/(1+i*2),.007,.25)
        }
        break
      case 'inkRub':
        rustle(t+.31,.14,885,.24)
        rustle(t+.51,.22,1450,.34)
        break
      case 'brass':case 'lamp':case 'stub':case 'sheet':case 'wood':{
        const side=position(cues,Math.max(-.88,Math.min(.88,pan)))
        const key=name==='brass',paper=name==='stub'||name==='sheet'
        partial(side,key?172:127,t,.091,.004,.145)
        partial(side,273,t+.018,.041,.003,.09)
        if(paper){
          rustle(t,pan,name==='stub'?2620:1490,.24)
          rustle(t+.14,pan,1140,.19)
        }else if(key){
          for(const f of [1283,2071,3106])partial(side,f,t,.022,.002,.44)
          partial(side,1310,t+.114,.017,.003,.23)
        }else if(name==='lamp'){
          partial(side,588,t+.05,.047,.004,.35)
          partial(side,484,t+.154,.02,.004,.23)
        }
        break
      }
      case 'pulse':
        partial(cues, 82, t+.12, .14, .015, .19)
        partial(cues, 63, t+.36, .12, .026, .24)
        break
      case 'stampTwice':
        for (const [i, delay] of [.46, 1.19].entries()) {
          const at = t + delay
          partial(cues, 97, at, .17, .003, .14)
          partial(cues, 181, at, .084, .002, .075)
          rustle(at, i ? .3 : -.3, 862, .144)
        }
        break
      case 'give':
        rustle(t, -.44, 680, .54)
        partial(cues, 116, t+.63, .11, .005, .18)
        break
      case 'turn':
        rustle(t+.08, .31, 1150, .56)
        rustle(t+.49, -.26, 2100, .47)
        partial(cues, 96, t+1.1, .11, .008, .16)
        break
      case 'tide':
        rustle(t, -.4, 320, 2.3)
        rustle(t+.46, .42, 510, 2.12)
        partial(cues, 69, t+.68, .12, .08, .59)
        partial(cues, 60, t+.94, .09, .05, .52)
        break
      case 'unlock':
        partial(cues, 227, t+.25, .084, .01, .13)
        bell(cues, 892, t+.34, -.22, .033)
        rustle(t+.58, .17, 1190, .55)
        break
      case 'rub':
        rustle(t + .49, .28, 1120, .23)
        rustle(t + .68, .18, 1730, .28)
        break
      case 'paper':
        rustle(t, -.16, 2800, .23)
        rustle(t + .072, .13, 1800, .18)
        break
      case 'uncover':
        rustle(t, -.11, 1370, .48)
        rustle(t + .14, .14, 760, .49)
        bell(cues, 659.25, t + (still ? 0 : 1.02), .04, .05)
        break
      case 'pear':
        rustle(t, -.09, 1540, .23)
        rustle(t + (still ? .1 : 1.34), .17, 3850, .12)
        break
      case 'match':
        bell(cues, 493.88, t, -.2, .075)
        bell(cues, 587.33, t + .15, .22, .085)
        break
      case 'chant':
        chant = gain(cues, 1)
        bell(chant, 293.66, t, -.12, .12)
        bell(chant, 440, t + 1.85, -.08, .076)
        bell(chant, 392, t + 3.55, .04, .068)
        break
      case 'cut':
        if (chant) ramp(chant.gain, 0, .02)
        rustle(t, -.15, 930, .17)
        break
      case 'answer':
        bell(cues, 329.63, t, .42, .095)
        bell(cues, 493.88, t + .21, .46, .056)
        break
      case 'wake':
        for (const [i, hz] of [293.66, 440, 587.33, 659.25].entries()) {
          bell(cues, hz, t + i * .36, i * .21 - .32, .08)
        }
        break
      case 'choose':
        bell(cues, 392, t, 0, .07)
        break
    }
  }

  document.addEventListener('visibilitychange', sync)
  window.coast = {
    get enabled() { return enabled },
    toggle() {
      enabled = !enabled
      try { localStorage.setItem(preference, enabled ? 'on' : 'off') } catch {}
      if (enabled) unlock()
      else sync()
      return enabled
    },
    unlock,
    distance(level) {
      if(surfLevel===level)return
      if(level===null){surfLevel=null;setMix();return}
      if(surfLevel!==null&&Math.abs(surfLevel-level)<.012)return
      surfLevel=level
      if(ctx)ramp(sea.gain,level,.3)
    },
    stage(n) {
      if (scene === n) return
      scene = n
      setMix()
    },
    cue,
    duck(value) {
      ducked = !!value
      setMix()
    }
  }
})()
