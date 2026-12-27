import { sprite, palette } from './pixels.js'
import { gear } from './gear.js'
import { skins } from '../projects.js'

// Use only the 16-unit central tile. The eyes are drawn separately so they can blink.
const cubes = skins.map((uri) => {
  const svg = new DOMParser().parseFromString(atob(uri.split(',')[1]), 'image/svg+xml')
  const root = svg.documentElement
  root.setAttribute('viewBox', '40 48 16 16')
  root.querySelector('.sublica-eyes').remove()
  return 'data:image/svg+xml;base64,' + btoa(new XMLSerializer().serializeToString(root))
})

// The rounded forms share one body. Leaves and mail hang from independent pivots.
export const forms = { cube: '方糖', sprout: '嫩芽', courier: '带道具' }
const outline = [
  '...##############...',
  '.##llllllllllllll##.',
  '.#llggggggggggggll#.',
  '#llgwwwgggggggggggm#',
  '#lggwgggggggggggggm#',
  '#lggggggggggggggggm#',
  '#gggggggggggggggggm#',
  '#gggggggggggggggggm#',
  '#gggggggggggggggggm#',
  '#ggggggggggggggggms#',
  '#gggggggggggggggmms#',
  '#ggggggggggggggmmss#',
  '#mggggggggggggmmsss#',
  '#mmgggggggggmmmssss#',
  '.#smmmmmmmmmmsssss#.',
  '.##ssssssssssssss##.',
  '...##############...',
]
const leaves = [
  '............#####.',
  '...........#llll#.',
  '.#####....#lwlgm#.',
  '.#lllg#..#llggm#..',
  '..#lggg##ggms##...',
  '...##gms#sm##.....',
  '.....###gs#.......',
  '........#s#.......',
  '........#s#.......',
]
const bud = sprite(leaves)
// Paint the same four motifs found on the stamps, adjusted for the 20×17 outline.
// Each texture can only change the fill. The four corners and the straight
// sides must stay identical on the sprout and the courier in every season.
function texture(changes, colors = {}) {
  const rows = outline.map((row, y) =>
    Array.from(row, (pixel, x) => {
      if (pixel === '.' || pixel === '#') return pixel
      return changes[y]?.[x] ?? pixel
    }).join(''),
  )
  return sprite(rows, { ...palette, ...colors })
}
const roundSkins = [
  sprite(outline),
  texture({
    1: { 5: 'w' },
    2: { 4: 'l', 5: 'w', 6: 'l' },
    3: { 3: 'l', 4: 'w', 5: 'w', 6: 'w', 7: 'l', 11: 'l' },
    4: { 4: 'l', 5: 'w', 6: 'l' },
    5: { 5: 'w' },
  }),
  texture(
    {
      2: { 3: 'l', 4: 'l', 5: 'l', 8: 'l', 9: 'l', 10: 'l', 11: 'l', 14: 'l', 15: 'l' },
      3: { 4: 'l', 5: 'g', 6: 'g', 10: 'l' },
      4: { 4: 'g' },
      10: { 3: 'm', 14: 'm' },
      11: { 3: 'm', 4: 'm', 13: 'm', 14: 'm' },
      12: { 2: 'm', 3: 's', 4: 'm', 8: 'm', 9: 'm', 12: 'm', 13: 'm', 14: 's' },
      13: { 3: 'm', 4: 'm', 5: 'm', 7: 'm', 8: 'm', 9: 's', 10: 'm', 11: 'm', 12: 's' },
    },
    { l: 'd3ed6c', g: '97d657', m: '5eb754', s: '28824f' },
  ),
  texture(
    {
      2: { 8: 'l', 9: 'l' },
      3: { 6: 'g', 13: 'l' },
      4: { 4: 'g' },
      5: { 3: 'w', 14: 'l' },
      9: { 3: 'l', 9: 'm' },
      11: { 13: 'm', 14: 'm' },
      12: { 7: 'm', 13: 'm', 15: 's' },
      13: { 6: 'm', 10: 'm', 14: 's' },
    },
    { g: '88e581', l: 'dcffaf', m: '54c583', s: '279a71' },
  ),
]
export const tile = (form, skin) => (form === 'cube' ? cubes[skin] : roundSkins[skin])

export function candy(form, skin, item = 'mail', interactive = false) {
  const actor = interactive
    ? '<button class="actor" aria-label="小青糖的角色面板" aria-haspopup="dialog"></button>'
    : ''
  const storage = interactive
    ? '<button class="open-gear" aria-label="打开储物箱" aria-haspopup="dialog"></button>'
    : ''
  return (
    '<span class="cube" data-gear="' +
    item +
    '" data-form="' +
    form +
    '">' +
    '<img class="face" alt="" src="' +
    tile(form, skin) +
    '"><i></i><img class="leaves" alt="" src="' +
    bud +
    '">' +
    '<span class="back"><span class="pouch"><img class="item" alt="" src="' +
    gear[item].icon +
    '"></span>' +
    storage +
    '</span>' +
    actor +
    '</span>'
  )
}
