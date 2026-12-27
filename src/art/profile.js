import { sprite, palette } from './pixels.js'

const shades = {
  ...palette,
  '#': '102424',
  d: 'b45437',
  r: 'ff5c59',
  p: 'ffb185',
  t: '4c998a',
  a: '8ae6bc',
  Y: 'f6ce72',
  f: 'fff6ce',
  B: '955338',
  h: '256763',
  u: 'b7bbff',
}
const icon = (rows) => sprite(rows.trim().split(/\s+/), shades)

// Tiny pieces of the same world as the traveler, drawn on integer grids.
export const insignia = {
  sprout: icon(`
 ............llll
 ..........llgggl
 .llllll..lggggm.
 .lgggggm.lggmm..
 ..mggggm.gmm....
 ...mmmmm.g......
 .......gg.......
 .......sg.......
 .......sg.......
 `),
  armor: icon(`
 ......YY......
 ....YYffYY....
 .YYYffffffYYY.
 .YffaaggttffY.
 .YfaafggtthfY.
 .YfaaffgtthfY.
 .YfaaffgtthfY.
 .YfaagggtthfY.
 ..YffgggthfY..
 ..BYfgggthYB..
 ...BYffhhYB...
 ....BYffYB....
 .....BYYB.....
 ......BB......
 `),
  chest: icon(`
 ................
 ..YYYYYYYYYYYY..
 .YooYooooooYooY.
 .YYYfYYYYYYfYYY.
 .oBdYoooddoYdBo.
 .oBdYddddddYdBo.
 .###YYffffYY###.
 .YooYYfBBfYYooY.
 .YddYYfBBfYYddY.
 .YBdYBYYYYBYdBY.
 .YBdYBBBBBBYBBY.
 .YYYYYYYYYYYYYY.
 ..BB........BB..
 `),
  album: icon(`
 .YYYYYYYYYYYYY..
 YffBBBBBBBBBBB#.
 YfYrrddddddddd#.
 YfYrrrdddddddd#.
 YfYrrfffffffdd#.
 YfYrrfYfffYfdd#.
 YfYrrffYYYffdd#.
 YfYrrfffffffdd#.
 YfYrrddddddddd#.
 YfYrrddddddddd#.
 YffYYYYYYYYYYY#.
 YffffffffffffY#.
 .YYYYYYYYYYYYY..
 `),
  weather: icon(`
 .......Y........
 ...Y...Y...Y....
 ....Y.ooo.Y.....
 .....YfffY......
 .YY.oYfffYo.YY..
 ....oYffYYo.....
 .....YYYffff....
 ...Y..offwwff...
 ..Y..ffwwwwwwft.
 ....fwwwwwwwwwwt
 ....taaaaaaaaaat
 .....tttttttttt.
 `),
  help: icon(`
 ...aaaa..aaaa...
 ..affffffffaaa..
 .affstfffffffaa.
 .afttttffffrffa.
 .affstfffuffffa.
 afffffffffgfffa.
 afffttttttttfffa
 aaftt......ttfaa
 att..........tta
 `),
  tick: icon(`
 ..........##
 .........###
 ........###.
 ##.....###..
 ###...###...
 .###.###....
 ..#####.....
 ...###......
 ....#.......
 `),
  heart: icon(`
 ..###...###..
 .#rrr#.#rrr#.
 #rpfrr#rrrrr#
 #rprrrrrrrrr#
 #rrrrrrrrrrd#
 .#rrrrrrrrd#.
 ..#rrrrrrd#..
 ...#rrrrd#...
 ....#rrd#....
 .....#d#.....
 ......#......
 `),
}
const eyes = {
  happy: ['.##.', '#..#', '#..#'],
  heart: ['rr.rr', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  star: ['..#..', '.###.', '##f##', '.###.', '..#..'],
  wink: ['....', '....', '####', '....', '....'],
  curious: ['.##.', '#ff#', '#f##', '####', '.##.'],
  calm: ['....', '#..#', '.##.'],
  normal: ['.##.', '.##.', '.##.', '.##.', '.##.'],
}
function expression(left, right = left) {
  const grid = Array.from({ length: 17 }, () => Array(20).fill('.'))
  for (const [index, eye] of [left, right].entries()) {
    const row = eyes[eye],
      offset = 6 + index * 7 - Math.floor(row[0].length / 2)
    row.forEach((r, y) =>
      Array.from(r).forEach((pixel, x) => {
        grid[y + Math.round(8 - row.length / 2)][x + offset] = pixel
      }),
    )
  }
  for (const x of [3, 14]) grid[11].fill('p', x, x + 3)
  return sprite(
    grid.map((r) => r.join('')),
    shades,
  )
}
export const expressions = {
  happy: expression('happy'),
  heart: expression('heart'),
  star: expression('star'),
  wink: expression('normal', 'wink'),
  curious: expression('curious', 'normal'),
  calm: expression('calm'),
}

export function paintPortrait(canvas, sky) {
  const { night, season, wet } = sky
  const c = canvas.getContext('2d')
  const w = (canvas.width = 148),
    h = (canvas.height = 138)
  const rect = (x, y, dx, dy, color) => {
    c.fillStyle = color
    c.fillRect(Math.floor(x), Math.floor(y), dx, dy)
  }
  let seed = 116
  const random = (n) => Math.floor(n * ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296))
  const tone = night
    ? ['#102234', '#234866', '#58778c', '#476384', '#235067', '#183847', '#112937']
    : [
        ['#8bccc8', '#d5e6cc', '#fff6c3', '#8eb69b', '#448b7d', '#245c59', '#193f42'],
        ['#65b9c3', '#a9dfcf', '#fcf0ac', '#80b79a', '#328577', '#216558', '#133d39'],
        ['#8fc2c2', '#ecbb90', '#ffe5a2', '#c7774a', '#8c4937', '#523934', '#323034'],
        ['#719dc5', '#c0dae8', '#fbfaf1', '#89adc9', '#48697d', '#254957', '#133340'],
      ][season]
  const skyGradient = c.createLinearGradient(0, 0, 0, 96)
  skyGradient.addColorStop(0, tone[0])
  skyGradient.addColorStop(0.6, tone[1])
  skyGradient.addColorStop(1, tone[2])
  rect(0, 0, w, h, skyGradient)
  function disk(x, y, r, f) {
    for (let t = -r; t <= r; t++) {
      const span = Math.floor(Math.sqrt(r * r - t * t))
      rect(x - span * aspect, y + t, Math.ceil((span * 2 + 1) * aspect), 1, f)
    }
  }
  if (night) {
    for (let s = 0; s < 40; s++) {
      const x = random(w),
        y = random(65)
      rect(x, y, 1, 1, '#c6e4d5')
      if (s % 11 === 0) {
        rect(x - 1, y, 3, 1, '#fff3ba')
        rect(x, y - 1, 1, 3, '#fff3ba')
      }
    }
  }
  const x = night ? 24 : 121
  const aspect = ((w / h) * canvas.clientHeight) / Math.max(1, canvas.clientWidth)
  for (let k = 22; k > 10; k -= 4) disk(x, 24, k, '#fff4ae0e')
  for (let a = -Math.ceil(10 * aspect); a <= 10 * aspect; a++)
    for (let b = -10; b <= 10; b++)
      if (Math.hypot(a / aspect, b) <= 10 && (!night || Math.hypot(a / aspect + 4, b + 3) > 9))
        rect(x + a, 24 + b, 1, 1, '#fff5be')
  for (let j = 0; j < 7; j++) {
    const x = random(148) - 14,
      y = 27 + random(36)
    const tint = night ? '#7897a344' : '#faffdc99'
    rect(x, y, random(26) + 11, 1, tint)
    rect(x + 5, y - 1, random(18) + 5, 1, tint)
  }
  function pine(x, y, height, col) {
    rect(x, y - height, 1, height, col)
    for (let t = 2; t < height - 2; t++) {
      const r = Math.floor(t / (4 + Math.cos(t * 1.1)))
      rect(x - r, y - height + t, r * 2 + 1, 1, col)
    }
  }
  for (let layer = 0; layer < 4; layer++) {
    for (let j = 0; j < w; j++) {
      const y =
        82 +
        layer * 10 -
        Math.round(
          Math.abs(74 - j) * 0.34 + 6 * Math.cos(j / 14 + layer) + 3 * Math.sin(j / 6) + random(2),
        )
      rect(j, y, 1, h - y, tone[3 + layer])
      if (layer > 0 && random(4) === 0) pine(j, y + 3, layer * 5 + random(13), tone[3 + layer])
    }
  }
  for (const [x, y, t] of [
    [6, 114, 74],
    [16, 115, 46],
    [139, 114, 68],
    [147, 105, 80],
    [124, 108, 31],
  ]) {
    pine(x, y, t, tone[6])
  }
  const turf =
    season === 3
      ? ['#e9fffa', '#9bc8d0', '#4a7687']
      : season === 2
        ? ['#ffc551', '#ba6829', '#90452b']
        : ['#b9db69', '#64a354', '#3a744e']
  for (let i = 0; i < w; i++) {
    const y = 107 - Math.round((i - 74) ** 2 / 780) + random(3)
    rect(i, y, 1, h - y, '#122b2a')
    rect(i, y, 1, 2, turf[0])
    rect(i, y + 2, 1, 2 + random(6), turf[1])
    rect(i, y + 6, 1, random(9), turf[2])
    if (random(3) === 0) rect(i, y - random(4), 1, 4, turf[1])
    if ((i < 31 || i > 116) && random(6) === 0) {
      rect(i, y - 7, 1, 7, turf[1])
      rect(i - 1, y - 7, 3, 2, random(2) ? '#ff9459' : '#ffea90')
    }
  }
  for (let i = 0; i < 72; i++) rect(random(w), 117 + random(21), 1 + random(5), 1 + random(3), '#193c35')
  if (wet) for (let i = 0; i < 28; i++) rect(random(w), random(95), 1, season === 3 ? 1 : 4, '#d6edf787')
}
