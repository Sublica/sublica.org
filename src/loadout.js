import './loadout.css'
import { candy, tile } from './art/cube.js'
import { gear, equip } from './art/gear.js'
import { insignia, expressions, paintPortrait } from './art/profile.js'
import { state, save, count } from './progress.js'
import { climate } from './engine.js'
import { ui } from './language.js'

const itemKeys = Object.keys(gear)
const reactions = { mail: 'heart', key: 'star', lens: 'curious', radio: 'wink', lantern: 'happy' }
const art = (id) => `<img src="${insignia[id]}" draggable="false" alt="">`
function shortcut(id, action, label, extra = '') {
  return `<button type="button" data-${action} aria-label="${label}" data-hint="${label}">${art(id)}${extra}</button>`
}
export function loadoutMarkup() {
  const skin = climate(state.weather).skin
  const items = itemKeys
    .map(
      (key, i) => `
 <button class="slot" data-equip="${key}" aria-keyshortcuts="${i + 1}">
   <span class="slot-well"><kbd aria-hidden="true">${i + 1}</kbd><img class="swatch" alt="" draggable="false" src="${gear[key].swatch}">
    <span class="worn">${art('tick')}</span>
   </span><span class="item-name">${ui.items[key]}</span>
 </button>`,
    )
    .join('')
  const formPicker = Object.entries(ui.forms)
    .map(([key, name]) => `<button data-form-choice="${key}">${name}</button>`)
    .join('')
  const skinPicker = ui.skins
    .map(
      (name, i) =>
        `<button aria-label="${name}" data-hint="${name}" data-weather="skin" value="${i}"><img src="${tile('cube', i)}" alt=""></button>`,
    )
    .join('')
  return `
 <div class="fieldbook">
  <header class="sheet-head">
   <h2 id="room-title" tabindex="-1">${art('sprout')}${ui.name}</h2>
   <nav aria-label="${ui.shortcuts}">
    ${shortcut('album', 'stamps', ui.albumCount(count()), '<span>' + count() + '/4</span>')}
    ${shortcut('weather', 'style', ui.seasonsTitle)}
    ${shortcut('help', 'instructions', ui.help)}
   </nav>
  </header>
  <div class="upper">
   <button class="habitat" data-pet aria-label="${ui.pet}" title="${ui.pet}">
    <canvas class="habitat-view" aria-hidden="true"></canvas>
    <span class="mote"></span><span class="mote"></span><span class="mote"></span>
    <span class="stand"><span class="buddy">${candy(state.form, skin, state.equipment)}</span></span>
    <span class="hearts">${art('heart')}${art('heart')}</span>
   </button>
   <section class="equipment" aria-labelledby="equipped">
    <h3 id="equipped">${art('armor')}${ui.equipment}</h3>
    <div class="held" data-drop aria-live="polite">
      <div class="socket"><img alt="" draggable="false"></div>
      <div class="held-text"><strong></strong><span></span></div>
      <button data-remove aria-label="${ui.remove}" title="${ui.remove}">
        <span>${ui.remove}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 8h12"/></svg>
      </button>
    </div>
    <div class="form-line" role="group" aria-label="${ui.look}"><span>${ui.look}</span><div>${formPicker}</div></div>
    <div class="skin-line" role="group" aria-label="${ui.texture}"><span>${ui.texture}</span><div>${skinPicker}</div></div>
   </section>
  </div>
  <section class="inventory" aria-labelledby="items">
   <header><h3 id="items">${art('chest')}${ui.itemBar}</h3>
   <button role="switch" data-auto>${ui.auto}<span></span></button></header>
   <div class="slots">${items}</div>
  </section>
 </div>`
}

export function mountLoadout(dialog, refresh, inventory) {
  const find = (selector) => dialog.querySelector(selector)
  const all = (selector) => dialog.querySelectorAll(selector)
  const buddy = find('.buddy')
  const actor = find('.cube')
  const eye = document.createElement('img')
  eye.className = 'expression'
  eye.alt = ''
  eye.draggable = false
  actor.append(eye)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal })
  const facing = ['heart', 'wink', 'happy', 'star', 'calm', 'curious']
  let blinkTimer,
    idleTimer,
    turn = 0,
    motion,
    hoverAnimation
  const portrait = find('canvas')
  const paint = () => paintPortrait(portrait, climate(state.weather))
  paint()
  const resize = new ResizeObserver(paint)
  resize.observe(portrait)
  function react(mood, active = true) {
    clearTimeout(blinkTimer)
    clearTimeout(idleTimer)
    eye.src = expressions[mood]
    actor.dataset.mood = mood

    if (active && !reduced.matches) {
      motion?.cancel()
      motion = buddy.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.09,.9)', offset: 0.16 },
          { transform: 'translateY(-13%) scale(.96,1.05)', offset: 0.47 },
          { transform: 'scale(1.04,.95)', offset: 0.78 },
          { transform: 'scale(1)' },
        ],
        { duration: 440, easing: 'ease-out' },
      )
      for (const [i, heart] of Array.from(all('.hearts img')).entries()) {
        heart.getAnimations().forEach((a) => a.cancel())
        heart.animate(
          [
            { transform: 'translateY(5px) scale(.5)', opacity: 0 },
            { opacity: 1, offset: 0.23 },
            { transform: 'translate(' + (i ? 1 : -1) * 11 + 'px,-30px) scale(1)', opacity: 0 },
          ],
          { duration: 930, delay: i * 95, easing: 'ease-out' },
        )
      }
    }
    blinkTimer = setTimeout(
      () => {
        delete actor.dataset.mood
      },
      active ? 1350 : 1000,
    )
    if (!reduced.matches)
      idleTimer = setTimeout(
        () => {
          if (!document.hidden && !reduced.matches) react(facing[turn++ % facing.length], false)
        },
        active ? 5200 : 4500,
      )
  }
  listen(document, 'visibilitychange', () => {
    if (!document.hidden && !reduced.matches) react('happy', false)
  })
  function pet() {
    react(facing[turn++ % facing.length])
  }
  function pressed(b, val) {
    b.setAttribute('aria-pressed', String(val))
  }
  function sync() {
    const worn = state.form === 'courier'
    const key = state.equipment
    const item = gear[key]
    const skin = climate(state.weather).skin
    actor.dataset.form = state.form
    const face = find('.face')
    if (face.src !== tile(state.form, skin)) face.src = tile(state.form, skin)
    equip(actor, key)
    find('.stand').classList.toggle('loaded', worn)
    find('.held').classList.toggle('empty', !worn)
    find('.socket img').src = worn ? item.swatch : insignia.chest
    find('.held-text strong').textContent = worn ? ui.items[key] : ui.empty
    find('.held-text span').textContent = worn ? ui.origins[key] : ui.choose
    find('[data-remove]').hidden = !worn
    for (const el of all('[data-equip]')) pressed(el, worn && el.dataset.equip === key)
    for (const el of all('[data-form-choice]')) pressed(el, el.dataset.formChoice === state.form)
    for (const el of all('[data-weather]')) pressed(el, Number(el.value) === skin)
    find('[data-auto]').setAttribute('aria-checked', String(state.autoEquip))
  }
  function update(mood) {
    sync()
    save()
    refresh()
    if (mood) react(mood)
  }
  function wear(key) {
    if (!Object.hasOwn(gear, key)) return
    state.equipment = key
    state.form = 'courier'
    update(reactions[key])
  }
  function handle(b) {
    if (b.hasAttribute('data-equip')) wear(b.dataset.equip)
    else if (b.hasAttribute('data-auto')) {
      state.autoEquip = !state.autoEquip
      update()
    } else if (b.hasAttribute('data-remove')) {
      const reclaimFocus = document.activeElement === b
      state.form = 'sprout'
      update('calm')
      if (reclaimFocus) find('[data-equip=' + state.equipment + ']').focus({ preventScroll: true })
    } else if (b.hasAttribute('data-form-choice')) {
      state.form = b.dataset.formChoice
      update('happy')
    } else if (b.hasAttribute('data-weather')) {
      state.weather.skin = Number(b.value)
      update('wink')
    } else if (b.hasAttribute('data-pet')) pet()
  }
  listen(dialog, 'click', (event) => {
    const b = event.target.closest('button')
    if (!b || !b.closest('.fieldbook')) return
    if (event.detail && b === draggedButton) return
    handle(b)
  })
  listen(document, 'keydown', (event) => {
    if (!dialog.open) return
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
    const key = itemKeys[Number(event.key) - 1]
    if (key) {
      event.preventDefault()
      wear(key)
    }
  })
  const slots = find('.slots')
  let drag = null,
    draggedButton = null
  function settle() {
    drag?.ghost?.remove()
    drag?.button.classList.remove('lifting')
    find('.held')?.classList.remove('accepts')
    drag = null
  }
  listen(slots, 'pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    const button = event.target.closest('[data-equip]')
    if (!button) return
    draggedButton = null
    drag = { button, id: event.pointerId, x: event.clientX, y: event.clientY }
    button.setPointerCapture(event.pointerId)
  })
  const overTarget = (x, y) => !!document.elementFromPoint(x, y)?.closest('[data-drop],.habitat')
  listen(slots, 'pointermove', (event) => {
    if (drag?.id !== event.pointerId) return
    const { clientX: x, clientY: y } = event
    if (!drag.ghost) {
      if (Math.hypot(x - drag.x, y - drag.y) < 8) return
      drag.ghost = drag.button.querySelector('.swatch').cloneNode()
      drag.ghost.className = 'dragged'
      drag.button.classList.add('lifting')
      dialog.append(drag.ghost)
    }
    const box = dialog.getBoundingClientRect()
    drag.ghost.style.transform =
      'translate(' + (x - box.left - 24) + 'px,' + (y - box.top + dialog.scrollTop - 24) + 'px)'
    find('.held').classList.toggle('accepts', overTarget(x, y))
  })
  listen(slots, 'pointerup', (event) => {
    if (drag?.id !== event.pointerId) return
    if (drag.ghost) {
      const key = drag.button.dataset.equip
      if (overTarget(event.clientX, event.clientY)) wear(key)
      // Ignore the synthetic click after a drop, even when touch delays it.
      draggedButton = drag.button
    }
    settle()
  })
  listen(slots, 'lostpointercapture', settle)
  listen(slots, 'pointercancel', settle)
  sync()
  if (inventory) {
    const selection = find('.slot[aria-pressed=true]') ?? find('.slot')
    selection.focus({ preventScroll: true })
    if (!reduced.matches)
      hoverAnimation = slots.animate(
        [
          { transform: 'translateY(7px)', opacity: 0.55 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 200, easing: 'ease-out' },
      )
  }
  if (!reduced.matches) react('happy', false)
  return () => {
    events.abort()
    resize.disconnect()
    clearTimeout(idleTimer)
    clearTimeout(blinkTimer)
    settle()
    motion?.cancel()
    hoverAnimation?.cancel()
  }
}
