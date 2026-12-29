import { equip, gear } from './art/gear.js'
import { showReply } from './signal.js'
import './site.css'
import './directory.css'
import './rooms.css'
import { projects, stops, skins, org, arrow, link } from './projects.js'
import { state, count, save } from './progress.js'
import { climate, seasons } from './engine.js'
import { island, riverbank } from './art/islands.js'
import { word, title } from './art/word.js'
import { paint } from './art/landscape.js'
import { particles } from './art/weather.js'
import { createRooms } from './rooms.js'
import { walk } from './walk.js'
import { candy, tile } from './art/cube.js'
import { river } from './art/river.js'

const $ = (q) => document.querySelector(q)
const invitations = ['试着发布开船通知', '查查信有没有被改过', '让双塔接通信号', '给离线的朋友寄信']
const icon = (path) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">' +
  path +
  '</svg>'
const forward = icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')
const caseIcon = icon(
  '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 11l10 4 10-4m-10 2v4"/>',
)
const book = icon('<path d="M3 5q4-2 9 0 5-2 9 0v15q-4-2-9 0-5-2-9 0zM12 5v15"/>')
const mail = icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>')
const sun = icon(
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
)
const keyboard = icon(
  '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8"/>',
)
const click = icon(
  '<path d="M8 11V5a1.5 1.5 0 0 1 3 0v6-2a1.5 1.5 0 0 1 3 0v3-2a1.5 1.5 0 0 1 3 0v3-1a1.5 1.5 0 0 1 3 0v4c0 3-2 6-5 6h-3c-2 0-3-1-4-2l-4-5c-1-2 1-3 2-2l2 2zM5 8a5 5 0 1 1 9-4"/>',
)
const inns = projects
  .map(
    (p, i) =>
      `<button class="stop" style="left:${stops[i]}%;--height:${[14, 15, 14, 21][i]}%" data-stop="${i}" aria-label="走近${p.building}"><i></i></button>`,
  )
  .join('')
const rows = projects
  .map(
    (p, i) =>
      `<li>
        <div class="description"><h3>${title(p.name)}</h3><p>${p.about}</p></div>
        <div class="resources">
          ${link(i, true)}${link(i)}
          <button class="demo" data-lab="${i}">
            <span class="islet" aria-hidden="true">
              <canvas width="88" height="62"></canvas>
              ${candy(state.form, 0, p.gear)}
            </span>
            <span class="start">体验${p.building}<svg width="14" height="14" viewBox="0 0 7 7" aria-hidden="true"><path fill="currentColor" d="M1 0h2v1h1v1h1v1h1v1H5v1H4v1H3v1H1V6h1V5h1V4h1V3H3V2H2V1H1z"/></svg></span>
          </button>
        </div>
      </li>`,
  )
  .join('')
$('#site').innerHTML = `
<section class="world" tabindex="-1" id="ferry" aria-label="Sublica 渡口">
 <div class="stage">
   <canvas class="sky" aria-hidden="true"></canvas>
   ${river}
   <div class="reply-fx lanterns" aria-hidden="true"></div>
   <div class="ground" aria-hidden="true"></div>
   ${inns}
   <div class="player">
    <i class="shadow"></i>
    <span class="jumper">${candy(state.form, 0, state.equipment, true)}</span>
   </div>
 </div>
 <div class="reply-fx meteors" aria-hidden="true"></div>
 <div class="air" aria-hidden="true"></div>
 <h1>${word()}<span class="sr">智能体内核与通信协议的开源社区</span></h1>
 <button id="enter" class="invite" aria-hidden="true" tabindex="-1"><span></span>${forward}</button>
 <div class="hint" aria-hidden="true">${click}点桥面，跳过去</div>
 <button class="menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="打开菜单"><i></i><i></i></button>
 <nav class="menu" id="nav" aria-label="渡口菜单" hidden>
  <a href="#projects">${book}项目与文档</a>
  <button data-album>${mail}我的邮册<small></small></button>
  <button class="gear-btn">${caseIcon}储物箱<small></small></button>
  <button class="season-btn">${sun}场景与皮肤<small></small></button>
  <button class="how">${keyboard}怎么玩</button>
  <a class="github" target="_blank" rel="noopener" href="${org}">GitHub ${arrow}</a>
 </nav>
</section>
<div class="downstream">
<canvas class="banks" aria-hidden="true"></canvas>
<section class="directory" id="projects" aria-labelledby="projects-title">
 <header><h2 id="projects-title">${title('开源项目')}</h2><p>智能体内核、证明工具与通信协议</p></header>
 <ul>${rows}</ul>
</section>
<footer class="end"><a class="brand" href="#ferry"><img src="${skins[0]}" alt="">${title('Sublica')}</a><a href="#ferry">回到渡口</a><a href="${org}" target="_blank" rel="noopener">GitHub ${arrow}</a></footer>
</div>`

const world = $('.world'),
  player = $('.player'),
  skyLayer = $('.sky'),
  invite = $('.invite')
const stopsUI = Array.from(document.querySelectorAll('[data-stop]'))
function updateCarry() {
  const item = state.equipment
  equip(player.querySelector('.cube'), item)
  $('.gear-btn small').textContent = state.form !== 'courier' ? '未携带' : gear[item].name
  player.querySelector('.open-gear').setAttribute('aria-label', '打开储物箱，当前携带' + gear[item].name)
}
function atStation(i) {
  const item = projects[i].gear
  if (!state.autoEquip || state.form !== 'courier' || state.equipment === item) return
  state.equipment = item
  updateCarry()
  save()
}
const rooms = createRooms({
  atStation,
  refresh,
  visit,
  stop: () => walking.stop(),
  illuminate(key) {
    walking.dismiss()
    world.scrollIntoView({ block: 'start', behavior: 'instant' })
    showReply(world, key)
  },
})
let current = -1,
  sky,
  fading
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
function hideHint() {
  $('.hint').classList.add('gone')
}
setTimeout(hideHint, 6300)
function redraw(smooth = false) {
  if (smooth && !reduce.matches && skyLayer.width) {
    fading?.remove()
    const old = skyLayer.cloneNode()
    old.getContext('2d').drawImage(skyLayer, 0, 0)
    skyLayer.after(old)
    fading = old
    const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 450,
      easing: 'ease-in-out',
      fill: 'both',
    })
    fade.onfinish = () => {
      old.remove()
      if (fading === old) fading = null
    }
  }
  paint(skyLayer, sky)
  placePrompt()
}
function refresh() {
  const next = climate(state.weather)
  const changed = !sky || next.night !== sky.night || next.season !== sky.season || next.wet !== sky.wet
  const initial = !sky
  sky = next
  world.classList.toggle('night', sky.night)
  const type = tile(state.form, sky.skin)
  document.querySelectorAll('.player .cube, .islet .cube').forEach((cube) => {
    const face = cube.querySelector('.face')
    if (face.src !== type) face.src = type
    cube.dataset.form = state.form
  })
  updateCarry()
  $('[data-album] small').textContent = count() + ' / 4'
  $('.season-btn small').textContent = seasons[sky.season] + (sky.night ? '夜' : '日')
  if (changed) {
    document.querySelectorAll('.demo canvas').forEach((canvas, i) => island(canvas, i, sky))
    riverbank($('.banks'), sky)
    particles($('.air'), sky)
    redraw(!initial)
  }
}
function placePrompt() {
  if (current === -1) return
  const button = stopsUI[current].getBoundingClientRect()
  const x = button.left + button.width / 2
  const edge = invite.offsetWidth / 2 + 14
  const center = Math.max(edge, Math.min(world.clientWidth - edge, x))
  invite.style.left = center + 'px'
  invite.style.setProperty('--anchor', x - center + 'px')
  invite.style.bottom = [49, 51, 50, 56][current] + '%'
}
function approach(i) {
  current = i
  stopsUI.forEach((button, k) => {
    button.classList.toggle('near', i === k)
    button.setAttribute('aria-label', k === i ? invitations[k] : '走近' + projects[k].building)
  })
  invite.setAttribute('aria-hidden', String(i < 0))
  invite.tabIndex = i < 0 ? -1 : 0
  if (i < 0) return
  hideHint()
  invite.querySelector('span').textContent = invitations[i]
  placePrompt()
}
function enter(i) {
  if (i >= 0) rooms.laboratory(i)
}
function visit(i) {
  world.scrollIntoView({ block: 'start', behavior: 'instant' })
  walking.go(i, () => enter(i))
}
const walking = walk(world, player, {
  approach,
  enter,
  interact: hideHint,
  encounter: atStation,
  inspect: rooms.character,
})
$('.open-gear').onclick = () => rooms.equipment()
stopsUI.forEach((b, i) => {
  b.onclick = () => {
    if (current === i) enter(i)
    else walking.go(i)
  }
})
invite.onclick = () => enter(current)
document.querySelectorAll('[data-lab]').forEach((b, i) => (b.onclick = () => rooms.laboratory(i)))
const menu = $('.menu'),
  toggle = $('.menu-toggle')
document.querySelectorAll('a[href="#ferry"]').forEach((a) => (a.onclick = walking.home))
function setMenu(open, focus = false) {
  if (open) {
    walking.stop()
    hideHint()
  }
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单')
  menu.hidden = !open
  if (focus) toggle.focus({ preventScroll: true })
}
toggle.onclick = () => setMenu(menu.hidden)
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!menu.hidden && !e.target.closest('.menu,.menu-toggle')) setMenu(false)
  },
  true,
)
document.addEventListener('focusin', (e) => {
  if (!menu.hidden && !e.target.closest('.menu,.menu-toggle')) setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (!menu.hidden && e.key === 'Escape') {
    e.preventDefault()
    setMenu(false, true)
  }
})
menu.onclick = (e) => {
  const b = e.target.closest('button,a')
  if (!b) return
  setMenu(false, b.tagName === 'BUTTON')
  if (b.hasAttribute('data-album')) rooms.album()
  if (b.classList.contains('gear-btn')) rooms.equipment()
  if (b.classList.contains('season-btn')) rooms.weather()
  if (b.classList.contains('how')) rooms.help()
}
new ResizeObserver(() => redraw()).observe(world)
new ResizeObserver(() => riverbank($('.banks'), sky)).observe($('.downstream'))
function checkTime() {
  if (!document.hidden) refresh()
}
window.addEventListener('focus', checkTime)
document.addEventListener('visibilitychange', checkTime)
function nextChange() {
  const t = new Date(),
    next = new Date(t)
  const hour = t.getHours()
  next.setHours(hour < 6 ? 6 : hour < 18 ? 18 : 24, 0, 0, 0)
  setTimeout(
    () => {
      checkTime()
      nextChange()
    },
    next - t + 100,
  )
}
nextChange()
new IntersectionObserver(([entry]) =>
  world.classList.toggle('offscreen', !entry.isIntersecting),
).observe(world)
refresh()
