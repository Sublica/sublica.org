import { skins, projects, skinNames } from '../projects.js'
import { stamp } from './stamp.js'

async function decode(url) {
  const pic = new Image()
  pic.src = url
  await pic.decode()
  return pic
}

// The landscape already uses a low resolution canvas. Preserve its pixel grid in print.
export async function postcard(i, scene) {
  const page = document.createElement('canvas')
  page.width = 1800
  page.height = 1120
  const ctx = page.getContext('2d')
  const paper = '#f8f2dc',
    ink = '#153929',
    red = '#b23f27',
    green = '#266440'
  ctx.scale(2, 2)
  ctx.imageSmoothingEnabled = false
  function rectangle(color, x, y, w, h) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function label(s, font, x, y, color = ink) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(s, x, y)
  }
  rectangle(paper, 0, 0, 900, 560)
  for (let x = -420; x < 920; x += 52) {
    ctx.fillStyle = (x + 420) % 104 ? green : red
    ctx.beginPath()
    ctx.moveTo(x, 560)
    ctx.lineTo(x + 29, 560)
    ctx.lineTo(x + 434, 0)
    ctx.lineTo(x + 405, 0)
    ctx.closePath()
    ctx.fill()
  }
  rectangle(paper, 14, 14, 872, 532)
  label('Sublica Post', 'bold 37px Georgia,serif', 47, 76)
  label('0' + (i + 1) + '  /  ' + projects[i].name, 'bold 19px monospace', 49, 107, red)
  const w = Math.min(scene.width, 246),
    x = (scene.width - w) / 2
  ctx.drawImage(scene, x, 0, w, scene.height, 48, 136, 395, 316)
  label('OPEN SOURCE    •    ' + projects[i].building, 'bold 16px monospace', 48, 496)
  rectangle('#b4ad91', 467, 55, 1, 446)
  label('PAR AVION', 'bold 18px monospace', 498, 74, red)
  const [sprite, seal] = await Promise.all([
    decode(skins[i]),
    decode(
      'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          stamp(i).replace(
            '<svg ',
            '<svg xmlns="http://www.w3.org/2000/svg" width="492" height="248" color="' + red + '" ',
          ),
        ),
    ),
  ])
  ctx.save()
  ctx.translate(693, 52)
  ctx.rotate(0.05)
  rectangle('#fffdf0', 0, 0, 151, 182)
  for (let side of [0, 1])
    for (let k = 7; k < 182; k += 15) {
      ctx.fillStyle = paper
      for (const [x, y] of [[side * 151, k], ...(k < 151 ? [[k, side * 182]] : [])]) {
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  rectangle(ink, 9, 9, 133, 164)
  ctx.drawImage(sprite, 12, 12, 126, 126)
  label('Sublica', 'bold 22px Georgia', 18, 158, '#e0f682')
  label('0' + (i + 1), 'bold 17px monospace', 111, 158, '#e0f682')
  ctx.restore()
  ctx.save()
  ctx.translate(507, 150)
  ctx.rotate(-0.15)
  ctx.globalCompositeOperation = 'multiply'
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(seal, 0, 0, 253, 128)
  ctx.restore()
  label('Dear world,', 'italic 45px Georgia,serif', 503, 333)
  rectangle('#a59c7f', 502, 347, 345, 1)
  label(
    ['这封信，交给你了。', '一个字，也值得认真核对。', '还好，我们读懂了彼此。', '你回来时，信还在。'][
      i
    ],
    '500 20px sans-serif',
    503,
    389,
  )
  rectangle('#a59c7f', 502, 407, 345, 1)
  label('SUBLICA   /   ' + skinNames[i], 'bold 15px monospace', 503, 495, red)
  for (let j = 0; j < 39; j++) rectangle(ink, 712 + j * 3.4, 469, ((j * 7) % 3) + 1, 25)
  return page.toDataURL('image/png')
}
