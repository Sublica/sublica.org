import { brush, station } from './station.js'

// Keep the shore still on resize and when a new season changes the palette.
function dice(seed) {
  return (limit) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * limit)
  }
}

function pine(art, x, y, h) {
  const { rect, season, col, moss, night } = art
  const edge = season === 3 ? col('#e7faff', '#91b8d0') : col('#87b86d', '#498782')
  const middle = season === 3 ? col('#75a5ae', '#375d78') : col('#388369', '#205361')
  rect(x - 1, y - h, 2, h, '#26352d')
  for (let j = 0; j < h - 2; j++) {
    const r = Math.floor(j * 0.19 + (j % 6) * 0.45)
    const a = y - h + j
    rect(x - r, a, 2 * r + 1, 1, night ? '#0e3644' : moss)
    rect(x - r, a, r + 1, 1, middle)
    if (j % 6 < 3 || j < 4) rect(x - r, a, r + 1, 1, edge)
  }
}

function crown(art, x, y) {
  const { season, night, oval, rect } = art
  const tones = [
    ['#93465e', '#eb8594', '#ffcab5'],
    ['#196247', '#5da93d', '#bfdc53'],
    ['#933e2a', '#e4772a', '#ffd45b'],
    ['#386679', '#93bece', '#f1ffff'],
  ][season]
  rect(x - 1, y - 13, 3, 14, '#61452d')
  rect(x - 1, y - 9, 1, 9, '#cd9259')
  for (const [dx, dy, r] of [
    [-5, -12, 6],
    [5, -12, 5],
    [0, -17, 7],
    [-1, -11, 5],
  ]) {
    oval(x + dx, y + dy, r, r - 1, tones[0])
    oval(x + dx - 1, y + dy - 2, r - 1, r - 2, tones[1])
    rect(x + dx - 3, y + dy - r, 4, night ? 1 : 2, tones[2])
    rect(x + dx - 5, y + dy - r + 2, 2, 1, tones[2])
  }
}

export function island(canvas, i, climate) {
  const art = brush(canvas, climate)
  const { c, night, rect, dot, oval, col, sun, grass, moss, gold, season } = art
  const random = dice(307 + 113 * i)
  c.clearRect(0, 0, canvas.width, canvas.height)
  const x = [46, 40, 44, 48][i],
    y = 43
  const water = col('#267b69', '#215063')
  const ripple = col('#71c6a6', '#559694')
  const rock = col('#27413d', '#152f42')
  const rim = col('#5e8172', '#426173')
  oval(44, 51, 34, 3, water)
  oval(44, 50, 30, 3, col('#0a2625', '#061219'))
  for (let k = 0; k < 20; k++) {
    const a = 3 + random(74),
      b = 51 + random(9)
    rect(a, b, 2 + random(8), 1, water)
    if (k % 4 === 0) rect(a, b, 3, 1, ripple)
  }
  for (let k = 0; k < 4; k++) {
    rect(x + random(6) - 4, 52 + k * 2, random(4) + 2, 1, k === 0 ? gold : col('#b69c52', '#986f43'))
  }

  // Uneven stone ledges, a strip of grass and a few flowers at the waterline.
  for (let a = 13; a < 75; a += 4) {
    const slope = Math.abs(a - 44)
    const top = y - 2 + Math.max(0, Math.floor((slope - 18) / 3))
    const h = 49 - top + random(3)
    rect(a, top, 4, h, rock)
    rect(a, top, 3, h - 2, rim)
    rect(a, top, 4, 3, moss)
    rect(a, top, 4, 1, grass)
  }
  if (i === 0) {
    pine(art, 64, y, 24)
    crown(art, 24, y + 1)
  } else if (i === 1) {
    pine(art, 22, y, 19)
    crown(art, 61, y + 1)
  } else if (i === 2) {
    pine(art, 20, y + 1, 21)
    pine(art, 64, y + 1, 28)
    pine(art, 70, y + 2, 15)
  } else {
    pine(art, 26, y, 26)
    pine(art, 19, y + 1, 14)
    for (const a of [59, 66, 71]) {
      oval(a, 43, 5, 3, rock)
      rect(a - 3, 40, 6, 2, rim)
    }
  }
  station(art, i, x, y)
  for (let k = 0; k < 29; k++) {
    const a = 16 + random(55),
      b = y + 1 + random(3)
    rect(a, b, 3, 1 + random(2), moss)
    rect(a, b, 2, 1, random(3) ? grass : sun)
    if (Math.abs(a - x) > 12 && k % 3 === 0) {
      rect(a, b - 3, 1, 3, grass)
      rect(a, b - 4, 2, 2, k % 2 ? gold : '#fff3c0')
    }
  }
  rect(10, 51, 13, 1, ripple)
  rect(63, 51, 10, 1, ripple)
  if (night && i === 3) {
    // Warm lantern light clears the lighthouse roof and the trees.
    for (let j = 0; j < 31; j++) {
      const dy = Math.floor(j / 7)
      rect(x + 8 + j, y - 26 - dy, 1, dy * 2 + 1, j < 13 ? '#ffcb5c48' : '#ffcb5c24')
    }
  }
  if (climate.wet && season !== 3) {
    for (let k = 0; k < 8; k++) rect(6 + random(72), 50 + random(10), 2, 1, '#a3d9cf')
  }
}

// A few ripples and lily pads frame the list. Keep the channel behind the copy quiet.
export function riverbank(canvas, climate) {
  const width = canvas.clientWidth
  const scale = width < 650 ? 2 : 3
  const w = (canvas.width = Math.ceil(width / scale))
  const h = (canvas.height = Math.ceil(canvas.clientHeight / scale))
  const { rect, dot, oval, col, season, night } = brush(canvas, climate)
  const random = dice(710)
  const shallows = col('#144b41', '#103240')
  const ripple = col('#297565', '#236071')
  const edge = Math.max(6, Math.floor((w - Math.min(w * 0.88, 1040 / scale)) / 2))
  for (let k = 0; k < (w * h) / 320; k++) {
    const x = random(w),
      y = random(h)
    const outside = x < edge || x > w - edge || y < 16 || y > h - 22
    if (!outside && random(5)) continue
    rect(x, y, 2 + random(10), 1, outside ? shallows : col('#104039', '#0c2531'))
    if (outside && !random(4)) rect(x - 2, y + 2, 3 + random(6), 1, ripple)
  }
  const pads = (x, y, r) => {
    oval(x, y + 1, r, Math.floor(r * 0.42), col('#062b27', '#03161e'))
    oval(x, y, r, Math.floor(r * 0.42), col('#1c6651', '#15505a'))
    rect(x - r + 1, y - 1, r + 1, 1, col('#43865c', '#327070'))
    rect(x + 1, y, r, 1, shallows)
  }
  for (let side = 0; side < 2; side++) {
    const X = (a) => (side ? w - 1 - a : a)
    const bends = side ? [0.14, 0.35, 0.69, 0.83] : [0.08, 0.38, 0.57, 0.88]
    for (const [j, offset] of bends.entries()) {
      const x = X(Math.floor(Math.min(edge - 9, 48) * (j % 2 ? 0.97 : 0.62)))
      const y = Math.round(h * offset)
      if (edge > 17 && (j + side) % 3 !== 1) {
        pads(x, y, 6)
        pads(x + 7, y + 6, 4)
        pads(x - 8, y + 3, 3)
        if ((j + side) % 2 === 0) {
          const petal = season === 2 ? '#ffc859' : season === 3 ? '#c8eff2' : '#ffc6bd'
          rect(x - 2, y - 2, 5, 2, season === 2 ? '#e9873d' : season === 3 ? '#75a8ca' : '#cd6b83')
          rect(x - 3, y - 3, 2, 2, petal)
          rect(x + 2, y - 3, 2, 2, petal)
          rect(x - 1, y - 4, 3, 2, petal)
          dot(x, y - 2, '#ffcf60')
        }
      }
      if ((j + side) % 3 === 0) continue
      const limit = Math.min(40, Math.floor(edge * (j % 2 ? 0.54 : 0.85)))
      for (let k = 0; k < limit; k++) {
        const v = X(k),
          b = y + Math.floor(3 * Math.sin(k * 0.38 + j) + (j % 2 ? 0.45 : 0.81) * k) + 10
        const tall = random(4) + Math.floor(19 * (1 - k / limit))
        rect(v, b, 1, tall, col('#092623', '#04151c'))
        rect(v, b, 1, 1 + random(4), col('#11503e', '#11363c'))
        if (!random(4)) {
          rect(v, b - 3, 1, 6, col('#37845e', '#266060'))
          if (!random(2)) rect(v, b - 4, 1, 2, night ? '#e9b969' : '#cbd96b')
        }
      }
    }
  }
}
