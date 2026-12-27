import { sprite, palette } from './pixels.js'
const satchel = [
  '....###########.',
  '.####fffffffff#.',
  '.#ro#fBfffffBf#.',
  '..#b#ffBfffBff#.',
  '...##fffrrrfff#.',
  '...##fffrrrfff##',
  '..#Byyyyyyyyyyo#',
  '..#Byoooooooooo#',
  '..#Borrrrrrrrrd#',
  '..#BdBBByyyBBBb#',
  '..#BrrrByfyBrrb#',
  '..#BdddBBBBBddb#',
  '...############.',
]
// The first few columns of an item sit behind the candy. Keep the identifying
// details on the outside edge so they remain legible when the character turns.
const colors = {
  ...palette,
  c: '81f6ff',
  u: '41bfd2',
  v: '217995',
  n: '21435b',
  p: 'a5a6ff',
  q: '6559a8',
  a: 'ffd049',
  k: 'cc7918',
  e: 'ffec87',
  t: '476161',
  i: '83a99e',
}
const brassKey = [
  '........#####...',
  '.......#weeaa#..',
  '......#weaaakk#.',
  '..#####wa###ak#.',
  '.#rooy#ea#.#ak#.',
  '..#rro#ea###ak#.',
  '......#kaaaaak#.',
  '.......##yak##..',
  '........#ea#....',
  '........#ea###..',
  '........#eaaak#.',
  '........#ea###..',
  '........#ea###..',
  '........#yaaak#.',
  '........######..',
]
const glass = [
  '.........#####..',
  '.......##wwccc##',
  '......#wuuuuuvv#',
  '.....#wcwcccuuv#',
  '.....#cuwwcuuuv#',
  '.....#cuwcuuuuv#',
  '.....#cuuuuuvvv#',
  '......#vuuuvnv#.',
  '.......##vvv##..',
  '......#yy###....',
  '.....#ooy#......',
  '....#oob#.......',
  '..##oob#........',
  '..#oob#.........',
]
const radio = [
  '.............##.',
  '.............#i#',
  '.............#t#',
  '......###....#t#',
  '.....#aaa#...#t#',
  '...#############',
  '...#npcpppppppq#',
  '...#nq######qqq#',
  '...#nq#ccll#qaq#',
  '...#nq######qqq#',
  '...#nqqqqqqqqqq#',
  '...#nq####qqqdq#',
  '...#nqqqqqqqqrq#',
  '...#nq####qqqqq#',
  '...#nnnnnnnnnnn#',
  '....###########.',
]
const lantern = [
  '.......#####....',
  '......#iittt#...',
  '.....#i#...#t#..',
  '.....#t#...#t#..',
  '.....##ooooo##..',
  '....#oyyyyyyyo#.',
  '....###########.',
  '....#tyaeeeayt#.',
  '....#taewwweat#.',
  '....#taewwweat#.',
  '....#tyaeweyit#.',
  '....#tyyaaayyt#.',
  '....###########.',
  '....#orrrrrrrd#.',
  '.....#########..',
]

function prop(name, rows, attachment = 0) {
  // The inventory shows just the prop, without the concealed part of its strap.
  const icon = sprite(rows, colors)
  return {
    name,
    icon,
    swatch: attachment
      ? sprite(
          rows.map((row) => row.slice(attachment)),
          colors,
        )
      : icon,
  }
}
export const gear = {
  mail: prop('邮包', satchel, 3),
  key: prop('铜钥匙', brassKey, 6),
  lens: prop('放大镜', glass, 2),
  radio: prop('电台', radio, 3),
  lantern: prop('提灯', lantern, 4),
}

// Keep the outer pivot and its facing intact when swapping the pixel drawing.
export function equip(cube, item) {
  if (cube.dataset.gear === item) return
  const icon = cube.querySelector('.item')
  cube.dataset.gear = item
  icon.src = gear[item].icon
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && cube.dataset.form === 'courier') {
    icon.getAnimations().forEach((a) => a.cancel())
    icon.animate(
      [
        { opacity: 0.45, transform: 'translate(-22%,6%) scale(.8)' },
        { opacity: 1, transform: 'translate(2%,-8%) scale(1.03)', offset: 0.63 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 230, easing: 'ease-out' },
    )
  }
}
