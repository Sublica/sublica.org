import { daySkies, palettes, nightPalettes } from './weather.js'
import { stops } from '../projects.js'
export function paint(canvas, { night, season, wet }) {
  const box = canvas.getBoundingClientRect()
  canvas.height = 218
  const W = (canvas.width = Math.floor(Math.max(192, Math.min(568, box.width / (box.height / 218)))))
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  let seed = 201710
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)),
    col = (day, dark) => (night ? dark : day)
  const tint = (night ? nightPalettes : palettes)[season]
  const rect = (x, y, w, h, f) => {
    c.fillStyle = tint[f] || f
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  const dot = (x, y, f) => rect(x, y, 1, 1, f)
  const oval = (x, y, w, h, f) => {
    for (let j = -h; j <= h; j++) {
      const dx = Math.floor(w * Math.sqrt(1 - (j * j) / h / h))
      rect(x - dx, y + j, 2 * dx + 1, 1, f)
    }
  }
  const line = (x, y, r, s, f) => {
    let m = Math.max(1, Math.abs(x - r), Math.abs(y - s))
    for (let k = 0; k <= m; k++) dot(x + ((r - x) * k) / m, y + ((s - y) * k) / m, f)
  }
  const sky = col(
    daySkies[season] || [
      '#81c7ca',
      '#93d5ce',
      '#a3dfcf',
      '#b7e8d2',
      '#c9eed3',
      '#def3d3',
      '#eff8d1',
      '#ffface',
    ],
    ['#0b1928', '#102639', '#123246', '#173d51', '#225062', '#336078', '#51768a', '#7d9096'],
  )

  // Build a single ramp in horizontal pixel rows. The crescent exposes the actual sky behind it.
  const rgb = (value) => [1, 3, 5].map((n) => parseInt(value.slice(n, n + 2), 16))
  const blend = (a, b, t) => a.map((k, i) => Math.round(k + (b[i] - k) * t))
  const inkRGB = (a) => 'rgb(' + a.join(',') + ')'
  const ramp = sky.map(rgb)
  // On a narrow screen the camera can move the moon directly behind the wordmark.
  const tall = box.width > canvas.closest('.world').clientWidth * 1.16
  const sx = Math.round(W * (W < 290 ? 0.818 : 0.803))
  const sy = tall ? 22 : night ? 55 : 61
  const r = tall ? 8 : W < 290 ? 11 : 14
  const light = rgb(night ? '#a6dfbf' : '#fff697')
  const beam = col('#fffbd1', '#fbffce'),
    edge = col('#fff7dc', '#436578')
  for (let y = 0; y < 145; y++) {
    const at = Math.min(6.999, y / 19),
      row = Math.floor(at)
    const base = blend(ramp[row], ramp[row + 1], at - row)
    rect(0, y, W, 1, inkRGB(base))
    if (Math.abs(y - sy) > r * 3.2) continue
    for (let x = sx - r * 3; x <= sx + r * 3; x++) {
      const dist = Math.hypot(x - sx, y - sy)
      const cut = night && Math.hypot(x - sx + r * 0.44, y - sy + r * 0.28) <= r
      if (dist <= r && !cut) dot(x, y, beam)
      else if (dist < r * 3) {
        const a = Math.floor(11 * Math.pow(1 - dist / (3 * r), 2)) / 11
        dot(x, y, inkRGB(blend(base, light, a * (night ? 0.32 : 0.91))))
      }
    }
  }
  const starRng = seed
  if (night) {
    for (let i = 0; i < W / 3.4; i++) {
      const x = int(0, W),
        y = int(2, 99)
      if (
        (y < 75 && Math.abs(x - W * 0.5) < W * 0.265) ||
        (y < 20 && x > W * 0.84) ||
        Math.hypot(x - sx, y - sy) < r * 1.65
      )
        continue
      const color = rnd() < 0.74 ? '#72939a' : '#fdf9c6'
      dot(x, y, color)
      if (i % 21 === 0) {
        rect(x - 1, y, 3, 1, color)
        rect(x, y - 1, 1, 3, color)
        dot(x, y, '#fffedc')
      }
    }
  }
  seed = starRng
  if (wet)
    for (let i = 0; i < 3; i++)
      oval(sx + 10 * i - 9, sy + 7 + i * 2, 16 - i * 2, 4 + i * 2, col('#f0f6df', '#29465a'))
  function cloud(x, y, w) {
    const ht = col('#fff9dc', '#335769'),
      sh = col('#e3f2d8', '#2b5063')
    rect(x - w, y, w * 2, 2, sh)
    for (let j = 0; j < 8; j++) {
      let r = int(2, 8),
        a = x + int(-w * 0.68, w * 0.68)
      oval(a, y - 1, r + 3, r, sh)
      oval(a - 1, y - 3, r + 2, Math.max(1, r - 1), ht)
    }
    rect(x - w - 7, y - 1, w * 1.85, 1, ht)
    rect(x - w - 2, y + 3, w * 0.63, 1, sh)
  }
  cloud(0.04 * W, 56, Math.round(W * 0.09))
  cloud(W * 0.94, 79, Math.round(W * 0.089))
  cloud(W * 0.025, 86, 30)
  for (let i = 0; i < 12; i++) {
    let x = int(0, W),
      y = int(48, 102)
    if (Math.abs(x - W / 2) > W * 0.28 && Math.abs(x - sx) > r * 1.2) rect(x, y, int(4, 20), 1, edge)
  }
  const pine = (x, y, n, f, glow) => {
    rect(x - 1, y - n, 2, n, f)
    for (let i = 1; i < n - 2; i++) {
      let w = Math.floor(i * 0.22 * (0.72 + (i % 5) * 0.09) + rnd() * 0.7)
      rect(x - w, y - n + i, 2 * w + 1, 1, f)
      if (glow && i > 3 && rnd() < 0.56) rect(x + (x > W / 2 ? -w : w - 1), y - n + i, 2, 1, glow)
    }
  }
  const ridge = (base, a, k, hue, shine, tree) => {
    let n = 0
    for (let x = 0; x < W; x++) {
      let s = x / W,
        sl = Math.abs(s - 0.5) * 2
      n = 0.89 * n + 1.4 * (rnd() - 0.5)
      let y = Math.round(
        base -
          sl * sl * a +
          Math.sin(s * 15 + k) * 6 +
          Math.cos(s * 27 + k * 4) * 4 +
          Math.sin(s * 55) * 1.8 +
          n,
      )
      rect(x, y, 1, 200, hue)
      rect(x, y, 1, 1 + int(0, 3), shine)
      if (tree > 0 && rnd() < 0.65) pine(x, y + 4, int(4, tree), hue)
    }
  }
  ridge(126, 40, 7, col('#9aceb3', '#365770'), col('#b3dab8', '#41627a'), 0)
  ridge(138, 48, 3, col('#71b9a2', '#244962'), col('#82c2a5', '#2d5161'), 8)
  ridge(150, 41, 0, col('#3c9484', '#153648'), col('#529d81', '#1f4555'), 12)
  ridge(166, 51, 5, col('#246b62', '#102b37'), col('#28776a', '#14313d'), 20)
  const deep = col('#113c35', '#091920'),
    dark = col('#133b33', '#0a1924'),
    moss = col('#336646', '#124440'),
    grass = col('#71a943', '#357457'),
    sun = col('#c7ee69', '#a4dd6c')
  const water = col(
    ['#63b9a1', '#4da48f', '#348475', '#20675f', '#125046', '#0a332f'],
    ['#1e4c58', '#143e51', '#113242', '#0b2635', '#091e2a', '#06171e'],
  )
  for (let i = 0; i < water.length; i++) rect(0, 165 + i * 9, W, 9, water[i])
  for (let i = 0; i < W * 1.1; i++) {
    let x = int(0, W),
      y = int(165, 215),
      s = Math.floor((y - 165) / 9)
    rect(
      x,
      y,
      int(1, 10),
      1,
      Math.abs(x - sx) < int(3, 20) ? col('#ebed96', '#87bdaa') : water[Math.max(0, s - 1)],
    )
  }
  for (let i = 0; i < 7; i++) {
    let x = int(0, 5) * 4 + W * 0.22,
      y = int(67, 84)
    if (i > 3) {
      x += W * 0.465
      y += 6
    }
    if (night) continue
    line(x - 2, y - 1, x, y + 1, moss)
    line(x, y + 1, x + 2, y - 1, moss)
  }
  const centers = stops.map((a) => Math.round((W * a) / 100))
  const loc = [centers[0] - (centers[1] - centers[0]), ...centers, centers[3] + centers[3] - centers[2]]
  const stone = col('#47755a', '#194048'),
    stone2 = col('#6b9370', '#215060')
  for (let i = 0; i < loc.length - 1; i++) {
    const a = loc[i],
      b = loc[i + 1],
      r = (b - a) / 2 - 5
    for (let x = a; x < b; x++) {
      let t = (x - (a + b) / 2) / r,
        d = Math.abs(t) >= 1 ? 25 : Math.round(21 * (1 - Math.sqrt(1 - t * t)))
      let y = 157 + d
      rect(x, 148, 1, y - 148, dark)
      rect(x, 148, 1, y - 151, stone)
      rect(x, y - 5, 1, 2, stone2)
      if (x % 6 === 1) rect(x, y - 5, 1, 2, moss)
      if (rnd() < 0.3) rect(x, 151, 1, 3, deep)
    }
  }
  for (let x = 0; x < W; x += 6) {
    rect(x, 141, 1, 6, dark)
    rect(x + 1, 141, 1, 1, stone2)
  }
  rect(0, 142, W, 1, moss)
  rect(0, 146, W, 11, dark)
  rect(0, 146, W, 2, grass)
  rect(0, 146, W, 1, sun)
  rect(0, 149, W, 2, stone2)
  for (let x = 0; x < W; x += 3) {
    if (rnd() < 0.78) rect(x, 148, int(1, 4), int(1, 3), moss)
    if (rnd() < 0.18) {
      let h = int(3, 12)
      rect(x, 148, 1, h, moss)
      rect(x, 148, 1, int(2, 5), grass)
      dot(x - 1, 147 + h, grass)
    }
    if (rnd() < 0.48) rect(x, 145, 2, 1, grass)
  }
  const wall = col('#e9ddb0', '#536779'),
    lit = col('#fff7d0', '#7c8d96'),
    shade = col('#beaf7f', '#2e4854'),
    gold = col('#ffc751', '#ffc36d'),
    ink = col('#153833', '#071b27')
  const roof = (x, y, w, h, a, b) => {
    for (let j = 0; j < h; j++) {
      let u = Math.ceil((w * (j + 1)) / h)
      rect(x - u, y + j, 2 * u + 1, 1, ink)
      rect(x - u + 2, y + j, Math.max(1, 2 * u - 3), 1, b)
      rect(x - u + 2, y + j, Math.max(1, u), 1, a)
      if (j % 3 === 0) rect(x - u + 1, y + j, 1, 1, gold)
    }
    rect(x - w - 1, y + h, 2 * w + 3, 2, ink)
    rect(x - w, y + h, 2 * w, 1, b)
  }
  const pane = (x, y, w = 3, h = 4) => {
    rect(x, y, w, h, ink)
    rect(x + 1, y + 1, w - 2, h - 1, night ? '#ffda78' : '#539894')
  }
  centers.forEach((x, i) => {
    rect(x - 7, 151, 15, 26, deep)
    rect(x - 6, 151, 11, 25, stone)
    rect(x - 4, 151, 1, 23, stone2)
    for (let k = 0; k < 7; k++) rect(x - 6 + int(0, 5), 154 + 3 * k, int(2, 5), 1, moss)
    rect(x - 8, 174, 17, 5, dark)
    rect(x - 7, 174, 15, 1, stone2)
    for (let k = 0; k < 12; k++)
      rect(x - int(2, 13), int(179, 192), int(2, 12), 1, k % 3 ? dark : stone2)
    const h = [14, 18, 12, 23][i],
      w = [10, 8, 12, 7][i],
      y = 146 - h
    const c1 = ['#54ae80', '#f39c45', '#60b6b2', '#e66f40'][i],
      c2 = ['#28785e', '#b95a35', '#2f727c', '#973e30'][i]
    rect(x - w, y, w * 2 + 1, h, ink)
    rect(x - w + 1, y + 1, w * 2 - 1, h - 2, wall)
    rect(x - w + 1, y + 1, 3, h - 2, lit)
    rect(x + w - 5, y + 1, 5, h - 2, shade)
    if (i === 0) {
      oval(x, y, 10, 10, ink)
      oval(x, y, 9, 9, c2)
      oval(x - 2, y - 1, 7, 8, c1)
      rect(x - 7, y - 5, 2, 4, sun)
      rect(x - 1, y - 9, 2, 9, c2)
      rect(x - 11, y - 1, 23, 2, ink)
      rect(x - 8, y + 3, 17, 4, ink)
      for (let k = -7; k < 8; k += 3) rect(x + k, y + 4, 2, 2, night ? gold : c1)
      rect(x - 1, y - 14, 2, 4, ink)
      rect(x - 2, y - 15, 4, 3, gold)
    } else if (i === 1) {
      roof(x, y - 10, 10, 10, c1, c2)
      oval(x, y + 6, 4, 4, ink)
      oval(x, y + 6, 3, 3, lit)
      rect(x, y + 4, 1, 3, ink)
      rect(x, y + 6, 2, 1, ink)
      rect(x - 9, y + 11, 19, 2, ink)
    } else if (i === 2) {
      for (const dx of [-8, 8]) {
        rect(x + dx - 3, y - 7, 7, 12, ink)
        rect(x + dx - 2, y - 7, 5, 12, wall)
        roof(x + dx, y - 13, 5, 6, c1, c2)
        pane(x + dx - 1, y - 5, 3, 5)
      }
      rect(x - 6, y - 1, 13, 3, ink)
      rect(x - 6, y, 13, 1, gold)
    } else {
      rect(x - 8, y - 6, 17, 8, ink)
      rect(x - 6, y - 5, 13, 6, night ? gold : lit)
      for (let dx = -4; dx <= 4; dx += 4) rect(x + dx, y - 5, 1, 6, ink)
      roof(x, y - 14, 9, 8, c1, c2)
      rect(x - 9, y + 1, 19, 2, ink)
      rect(x - 6, y + 7, 13, 4, c1)
    }
    if (season === 3) {
      const snow = col('#f6ffff', '#c2e0f6')
      if (i === 0) {
        rect(x - 4, y - 10, 9, 2, snow)
        rect(x - 7, y - 8, 4, 2, snow)
      }
      if (i === 2) {
        for (const dx of [-8, 8]) rect(x + dx - 2, y - 12, 5, 2, snow)
      } else if (i !== 0) {
        const peak = y - (i === 1 ? 10 : 14)
        for (let j = 0; j < 4; j++) rect(x - j, peak + j, 2 * j + 1, 1, snow)
      }
    }
    const height = [14, 12, 16, 16][i]
    if (i !== 0) {
      const k = i === 2 ? x + 8 : x
      rect(k, y - height - 4, 1, 7, ink)
      rect(k + 1, y - height - 4, 6, 3, c1)
      rect(k + 7, y - height - 3, 2, 2, c2)
    }
    pane(x - 2, 139, 6, 7)
    if (i === 0 || i === 2) {
      pane(x - 7, 140, 3, 4)
      pane(x + 6, 140, 3, 4)
    }
    for (const dx of [-1, 1]) {
      let j = x + dx * (w + 1)
      oval(j, 144, 4, 2, moss)
      rect(j - 1, 141, 3, 1, grass)
      dot(j, 142, sun)
    }
  })

  for (let side = 0; side < 2; side++) {
    const X = (u) => (side ? W - 1 - u : u)
    if (season === 0 || season === 2) {
      const leaves =
        season === 0
          ? col(
              ['#cc7187', '#ed99a2', '#ffc1be', '#ffe0c8'],
              ['#633d5b', '#844964', '#b55f7a', '#f3afaf'],
            )
          : col(
              ['#993922', '#d75a23', '#fa8b29', '#ffd555'],
              ['#54202a', '#893a27', '#bc5536', '#fb9650'],
            )
      for (let j = 0; j < 35; j++) {
        let u = int(0, Math.floor(W * 0.108)),
          x = X(u),
          y = 104 + Math.floor(u * 0.7) + int(-6, 33)
        let r = int(3, 7)
        oval(x, y, r + 2, r, leaves[0])
        oval(x, y - 3, r + 1, r, leaves[1])
        oval(x - 1, y - 5, r, r - 1, leaves[2])
        rect(x - 2, y - r - 4, 3, 1, leaves[3])
      }
    }

    const flip = (x) => (side ? W - 1 - x : x)
    const fringe = Math.floor(W * 0.125)
    for (let j = 0; j < fringe; j++) {
      let a = j / fringe,
        y = 128 + Math.floor(54 * a) + int(-2, 2)
      rect(flip(j), y, 1, 224 - y, deep)
      if (rnd() < 0.32) pine(flip(j), y + 4, Math.round(8 + 26 * (1 - a) + rnd() * 15), deep, moss)
    }
    for (let j = 0; j < W * 0.41; j++) {
      const s = j / W,
        y = Math.round(177 + 134 * s + Math.sin(j * 0.17) * 3 + int(-2, 1))
      rect(flip(j), y, 1, 218 - y < 0 ? 1 : 218 - y, col('#0a211c', '#051118'))
      if (s < 0.24) {
        rect(flip(j), y - 4, 1, int(3, 9), moss)
        rect(flip(j), y - 4, 1, int(1, 4), grass)
        if (rnd() < 0.17) rect(flip(j), y - 6, 2, 2, rnd() < 0.55 ? gold : sun)
      }
    }
  }
}
