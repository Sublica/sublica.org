// The two beacons sit at the ends of the waveform. Terrain is deterministic
// so retuning only changes the radio, never the scenery.
const width = 264,
  height = 120
export const west = 39,
  east = width - west,
  axis = 48
export function paintValley(canvas, connected, lights) {
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  let seed = 414
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const span = (a, b) => Math.floor(a + rnd() * (b - a + 1))
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const ink = '#0b1d28',
    deep = '#0a2022',
    lamp = '#ffd877'
  const ramp = c.createLinearGradient(0, 0, 0, height)
  for (const [f, col] of [
    [0, '#101c31'],
    [0.39, '#1d425b'],
    [0.61, '#966b80'],
    [0.71, '#ffb37c'],
    [0.9, '#584366'],
    [1, deep],
  ])
    ramp.addColorStop(f, col)
  rect(0, 0, width, height, ramp)
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    c.save()
    c.globalCompositeOperation = 'lighter'
    rect(x - r, y - r, r * 2, r * 2, g)
    c.restore()
  }
  glow(127, 88, 42, '#ffc66075')
  for (let i = 0; i < 100; i++) {
    const x = span(2, width - 3),
      y = span(2, 68)
    if ((y < 19 && (x < 80 || x > width - 30)) || (x > west && x < east && y >= 33 && y <= 63)) continue
    const color = i % 6 === 1 ? '#f7edb2' : '#a7d9e68f'
    rect(x, y, 1, 1, color)
    if (i % 15 === 0) {
      rect(x - 1, y, 3, 1, color)
      rect(x, y - 1, 1, 3, color)
    }
  }
  for (let j = 0; j < 16; j++) {
    const x = span(0, 243),
      y = span(64, 85)
    rect(x, y, span(4, 32), 1, '#ffcca849')
  }
  function tree(x, y, n, color) {
    rect(x, y - n, 1, n, color)
    for (let j = 1; j < n; j++) {
      const s = Math.floor(((j + 1) / 4) * (0.7 + (j % 4) * 0.15))
      rect(x - s, y - n + j, 2 * s + 1, 1, color)
    }
  }
  function hills(base, amplitude, frequency, phase, color, trees) {
    let roughness = 0
    for (let x = 0; x < width; x++) {
      roughness = 0.86 * roughness + rnd() * 1.7 - 0.85
      const dist = Math.abs(x / width - 0.5) * 2
      const y = Math.floor(
        base - dist * amplitude + 5 * Math.sin(x / frequency + phase) + 2 * Math.cos(x / 7) + roughness,
      )
      rect(x, y, 1, height - y, color)
      if (trees && rnd() < 0.5) tree(x, y + 2, span(4, trees), color)
    }
  }
  hills(93, 28, 14, 1, '#695477', 0)
  hills(99, 24, 11, 3, '#40436a', 6)
  hills(103, 20, 16, 1, '#223553', 9)
  rect(0, 98, width, 22, '#1c3853')
  for (let i = 0; i < 125; i++) {
    const x = span(60, 192)
    rect(x, span(98, 119), span(2, 9), 1, Math.abs(x - 130) < span(3, 15) ? '#ffac7995' : '#46718c77')
  }
  // Bridge, foot path and its reflections.
  for (let x = 56; x <= 208; x += 4) rect(x, 91, 1, 6, ink)
  rect(54, 92, 156, 1, ink)
  rect(53, 96, 158, 4, ink)
  rect(53, 96, 158, 1, '#d18562')
  for (let x = 60; x < 206; x += 36) {
    for (let j = 0; j < 18; j++) {
      let h = 9 - Math.round(Math.sqrt(1 - (1 - j / 18) ** 2) * 9)
      rect(x + j, 100, 1, h, ink)
      rect(x + 35 - j, 100, 1, h, ink)
    }
    rect(x - 2, 98, 4, 13, ink)
    rect(x - 4, 110, 8, 2, ink)
  }
  if (lights)
    for (let x = 72; x <= 193; x += 12) {
      glow(x, 91, 8, '#ffa43f95')
      rect(x - 1, 90, 2, 3, '#fff59c')
      rect(x, 102, 2, 1, '#ffa045')
      rect(x - 2, 107, 4, 1, '#ffda7b')
    }
  for (const flip of [false, true]) {
    c.save()
    if (flip) {
      c.translate(width, 0)
      c.scale(-1, 1)
    }
    for (let x = 0; x < 96; x++) {
      const y = 94 + Math.round(Math.max(0, x - 54) * 0.64) + span(-1, 1)
      rect(x, y, 1, Math.max(0, 120 - y), '#102b36')
      rect(x, y, 1, 2, '#306254')
      if (x < 20 || (x > 57 && x < 80)) tree(x, y + 2, span(5, x < 19 ? 25 : 14), '#132d42')
    }
    for (let i = 0; i < 45; i++) {
      let x = span(0, 69)
      rect(x, span(100, 117), 2, span(2, 7), '#193746')
    }
    for (let x = 0; x < 18; x += 3) tree(x, 100, span(20, 45), ink)
    c.restore()
  }
  function tower(x, lit, flipped) {
    const light = lit ? lamp : '#4f8d9d'
    rect(x - 10, 64, 21, 31, ink)
    rect(x - 9, 66, 18, 28, '#8b9987')
    rect(x - 9, 66, 5, 28, '#d2c89d')
    rect(x + 4, 66, 5, 28, '#515e65')
    for (let i = 0; i < 20; i++) rect(x + span(-8, 6), span(76, 92), 2, 1, '#22344160')
    rect(x - 12, 63, 25, 12, ink)
    rect(x - 10, 65, 21, 7, light)
    rect(x - 8, 66, 5, 5, lit ? '#fff4aa' : '#82b6b1')
    for (let dx = -8; dx < 11; dx += 5) rect(x + dx, 64, 1, 9, ink)
    for (let j = 0; j <= 10; j++) {
      const s = j + Math.floor(j / 3)
      rect(x - s, 54 + j, 2 * s + 1, 1, ink)
      if (j > 1) {
        rect(x - s + 2, 55 + j, 2 * s - 3, 1, '#1f6760')
        rect(x - s + 2, 55 + j, s, 1, '#48aa8d')
      }
      if (j % 3 === 0) rect(x - s + 1, 54 + j, 2, 1, '#9adba4')
    }
    rect(x - 14, 64, 29, 1, ink)
    rect(x - 13, 64, 26, 1, '#49ad8b')
    rect(x, axis, 1, 9, ink)
    rect(x - 1, 55, 3, 2, ink)
    rect(x - 13, 73, 27, 3, ink)
    rect(x - 12, 74, 25, 1, '#467281')
    rect(x - 3, 84, 7, 11, ink)
    rect(x - 2, 85, 5, 9, '#1a433a')
    rect(x - 1, 85, 3, 3, light)
    for (const d of [-6, 6]) {
      rect(x + d - 1, 78, 3, 5, ink)
      rect(x + d, 79, 1, 3, light)
    }
    for (let dx = -17; dx <= 17; dx += 4) if (Math.abs(dx) > 10) tree(x + dx, 96, span(6, 11), '#143c3b')
    if (lit) {
      glow(x, 68, 12, '#f595264c')
      glow(x, axis, 10, '#ffc98970')
    }
    const beacon = flipped ? '#99facc' : '#ffda83'
    rect(x - 2, axis - 2, 5, 5, ink)
    rect(x - 1, axis - 2, 3, 5, beacon)
    rect(x - 2, axis - 1, 5, 3, beacon)
    rect(x, axis, 1, 1, '#fff')
    if (connected) glow(x, axis, 13, '#b4fd7577')
  }
  tower(west, true, false)
  tower(east, connected, true)
  for (let x = 0; x < width; x++) {
    const y = Math.min(
      height,
      Math.floor(121 - Math.abs(x - 132) * 0.15 + 3 * Math.sin(x / 21) + rnd() * 2),
    )
    rect(x, y, 1, height - y, deep)
    if ((x < 44 || x > 220) && rnd() < 0.28) tree(x, y + 3, span(6, 18), deep)
  }
  rect(0, 118, width, 2, deep)
}

export function wavePath(channel) {
  const steps = 180
  const cycles = channel + 2
  const pt = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = Math.sin(Math.PI * t) ** 0.52
    const v = Math.sin(Math.PI * t * cycles)
    pt.push(
      (i ? 'L' : 'M') + (west + 1 + (east - west) * t).toFixed(1) + ' ' + (axis - 11 * a * v).toFixed(1),
    )
  }
  return pt.join(' ')
}
