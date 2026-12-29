import { palettes, nightPalettes } from './weather.js'

export function brush(canvas, { night, season }) {
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  const col = (day, dark) => (night ? dark : day)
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
  const deep = col('#113c35', '#091920'),
    dark = col('#133b33', '#0a1924'),
    moss = col('#336646', '#124440'),
    grass = col('#71a943', '#357457'),
    sun = col('#c7ee69', '#a4dd6c')
  const gold = col('#ffc751', '#ffc36d')
  return { c, night, season, col, rect, dot, oval, deep, dark, moss, grass, sun, gold }
}

// Use the same silhouettes, window lights and snow line on the bridge and the islands.
export function station(art, i, x, base) {
  const { col, night, season, rect, oval, dot, grass, sun, moss, gold } = art
  const wall = col('#e9ddb0', '#536779'),
    lit = col('#fff7d0', '#7c8d96'),
    shade = col('#beaf7f', '#2e4854'),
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
  const h = [14, 18, 12, 23][i],
    w = [10, 8, 12, 7][i],
    y = base - h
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
  pane(x - 2, base - 7, 6, 7)
  if (i === 0 || i === 2) {
    pane(x - 7, base - 6, 3, 4)
    pane(x + 6, base - 6, 3, 4)
  }
  for (const dx of [-1, 1]) {
    let j = x + dx * (w + 1)
    oval(j, base - 2, 4, 2, moss)
    rect(j - 1, base - 5, 3, 1, grass)
    dot(j, base - 4, sun)
  }
}
