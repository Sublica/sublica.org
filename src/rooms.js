import { ui } from './language.js'
import { loadoutMarkup, mountLoadout } from './loadout.js'
import './gear.css'
import { stationMarkup, connect } from './signal.js'
import { candy } from './art/cube.js'
import { projects, skins, link } from './projects.js'
import { diagram } from './art/diagram.js'
import { postcard } from './art/postcard.js'
import { stamp } from './art/stamp.js'
import { experiment, climate } from './engine.js'
import { state, count, save, persistent } from './progress.js'
const el = (id) => document.getElementById(id)

const proofs = __DEMO_PROOFS__
const closeButton = () => '<button class="close" aria-label="' + ui.back + '" data-close>×</button>'
const print = (i) =>
  '<div class="postage"><div><img alt="" src="' +
  skins[i] +
  '"><b>Sublica <em>' +
  String(i + 1).padStart(2, '0') +
  '</em></b></div></div>'
const earned = (i) => state.collected[i]
function collect(i) {
  if (!earned(i)) {
    state.collected[i] = true
    save()
  }
}
export function createRooms({ refresh, visit, stop, illuminate, atStation }) {
  const dialog = el('room')
  let endRadio, pendingReply, closeProfile
  let panelOrigin = false
  let current = 0,
    live = 0,
    session = null
  function open(cls, content) {
    closeProfile?.()
    closeProfile = null
    endRadio?.()
    endRadio = null
    const swapped = dialog.open
    stop()
    live++
    dialog.className = cls
    dialog.innerHTML = closeButton() + content
    if (!dialog.open) dialog.showModal()
    if (swapped && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      dialog.animate(
        [
          { opacity: 0.7, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 165, easing: 'ease-out' },
      )
    dialog.scrollTop = 0
    dialog.querySelector('#room-title').focus({ preventScroll: true })
  }
  dialog.onclose = () => {
    if (!dialog.open) {
      live++
      closeProfile?.()
      closeProfile = null
      panelOrigin = false
      session = null
      endRadio?.()
      endRadio = null
      if (pendingReply) {
        illuminate(pendingReply)
        pendingReply = null
      }
    }
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const b = dialog.getBoundingClientRect()
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        dialog.close()
      return
    }
    const b = e.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-close')) dialog.close()

    if (b.hasAttribute('data-visit')) {
      const i = Number(b.dataset.visit)
      dialog.close()
      visit(i)
      return
    }
    if (b.hasAttribute('data-card')) {
      showCard(Number(b.dataset.card))
      return
    }
    if (b.hasAttribute('data-back')) {
      album(current)
      return
    }
    if (b.hasAttribute('data-wear')) {
      state.weather.skin = Number(b.dataset.wear)
      save()
      refresh()
      dialog.close()
      return
    }
    if (b.hasAttribute('data-profile')) return character()
    if (b.hasAttribute('data-style')) return weather(true)
    if (b.hasAttribute('data-stamps')) {
      panelOrigin = true
      return album()
    }
    if (b.hasAttribute('data-instructions')) return help(true)
    if (b.closest('.fieldbook')) return
    if (b.hasAttribute('data-form-choice')) {
      state.form = b.dataset.formChoice
      save()
      refresh()
      updateWeather()
      return
    }
    if (b.hasAttribute('data-weather')) {
      const key = b.dataset.weather
      if (key === 'auto') state.weather = {}
      else if (key === 'season' || key === 'skin') state.weather[key] = Number(b.value)
      else state.weather[key] = b.value === 'true'
      if (key !== 'skin') delete state.weather.skin
      save()
      refresh()
      updateWeather()
      return
    }
    if (b.hasAttribute('data-run')) run()
  })

  function laboratory(i) {
    current = i
    const p = ui.stations[i]
    if (projects[i].room === 'radio') {
      open('lab tower', stationMarkup())
      endRadio = connect(
        dialog,
        (key) => {
          pendingReply = key
          collect(i)
          atStation(i)
          refresh()
        },
        () => dialog.close(),
        () => album(i),
      )
      return
    }
    session = { operate: experiment(i), done: 0 }
    open(
      'lab',
      '<h2 tabindex="-1" id="room-title">' +
        p.question +
        '</h2>' +
        '<div id="diagram">' +
        diagram(i, true, false) +
        '</div>' +
        '<p id="result" aria-live="polite">' +
        p.explanation +
        '</p>' +
        '<button class="primary" data-run>' +
        p.run +
        '</button>' +
        '<footer><small>' +
        projects[i].name +
        ' · ' +
        p.note +
        '</small>' +
        link(i, true) +
        '</footer>',
    )
  }
  async function run() {
    const token = live,
      game = session
    if (game.busy) return
    if (game.done === 2) {
      album(current)
      return
    }
    const b = dialog.querySelector('[data-run]')
    game.busy = true
    b.setAttribute('aria-busy', 'true')
    const trial = game.done === 0
    try {
      const [ok, title, body] = game.pending ?? (await game.operate(trial, proofs[ui.lang]))
      if (token !== live || !dialog.open) return
      if (ok === trial) throw Error('Unexpected outcome')
      game.pending = [ok, title, body]
      const message = el('result')
      message.className = ok ? 'positive' : 'negative'
      message.innerHTML = '<strong>' + title + '</strong> ' + body
      el('diagram').innerHTML = diagram(current, !ok, true)

      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el('diagram')
          .querySelector('.parcel')
          .animate(
            [
              { transform: 'translate(-150px,0px)' },
              { transform: 'translate(-75px,-9px)', offset: 0.42 },
              { transform: 'translate(0px,0px)' },
            ],
            { duration: 370, easing: 'cubic-bezier(.25,.68,.26,1)' },
          )
        message.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 180, easing: 'ease-out' },
        )
      }
      if (ok) {
        const before = earned(current)
        try {
          atStation(current)
          state.collected[current] = true
          refresh()
          b.innerHTML = '<img alt="" src="' + skins[current] + '"/>' + ui.viewStamp(ui.skins[current])
          save()
        } catch (error) {
          state.collected[current] = before
          throw error
        }
      } else b.textContent = ui.stations[current].alt
      game.pending = null
      game.done++
    } catch {
      if (token !== live || !dialog.open) return
      el('result').textContent = current === 1 && !game.pending ? ui.unsupported : ui.retry
    } finally {
      b.removeAttribute('aria-busy')
      game.busy = false
    }
  }
  function help(profile = false) {
    open(
      'help',
      backLink(profile) +
        `
      <h2 id="room-title" tabindex="-1">${ui.exploring}</h2>
      <p>${ui.moveHelp}</p><p>${ui.gearHelp}</p>
      <dl>${ui.controls.map(([action, key]) => `<dt>${action}</dt><dd>${key}</dd>`).join('')}</dl>
      <button class="primary" data-close>${ui.bridge}</button>`,
    )
  }
  async function showCard(i) {
    current = i
    const token = live
    try {
      const image = await postcard(i, document.querySelector('.sky'))
      if (live !== token || !dialog.open) return
      open(
        'album card',
        `
        <h2 id="room-title" tabindex="-1">${ui.cardTitle(ui.stations[i].building)}</h2>
        <img alt="${ui.cardAlt(ui.skins[i])}" src="${image}">
        <footer><button class="link" data-back>${ui.albumBack}</button>
        <a class="next" download="Sublica-${projects[i].name}-postcard.png" href="${image}">${ui.saveCard}</a></footer>`,
      )
    } catch {
      if (token === live) dialog.querySelector('footer small').textContent = ui.cardError
    }
  }
  function album(i = state.collected.findIndex(Boolean)) {
    if (i < 0) i = 0
    current = i
    const done = count()
    const items = projects
      .map(
        (p, k) =>
          '<article class="entry ' +
          (earned(k) ? 'signed' : 'locked') +
          '"><button ' +
          (earned(k) ? 'data-card' : 'data-visit') +
          '="' +
          k +
          '" aria-label="' +
          (earned(k) ? ui.viewCard : ui.visitLab) +
          p.name +
          '">' +
          print(k) +
          (earned(k) ? stamp(k) : '') +
          '<b>' +
          p.name +
          '</b><span>' +
          ui.cardLabel(ui.skins[k], earned(k)) +
          '</span></button>' +
          (earned(k)
            ? '<button class="wear" data-wear="' + k + '">' + ui.wear(ui.skins[k]) + '</button>'
            : '') +
          '</article>',
      )
      .join('')
    open(
      'album',
      backLink(panelOrigin) +
        '<h2 id="room-title" tabindex="-1">' +
        (done === 4 ? ui.complete : ui.albumCount(done)) +
        '</h2><p class="intro">' +
        (done === 4 ? ui.completeIntro : ui.albumIntro) +
        '</p><div class="collection">' +
        items +
        '</div><footer><small>' +
        (persistent ? ui.saved : ui.temporary) +
        '</small><button class="next" ' +
        (done === 4
          ? 'data-close'
          : 'data-visit="' + [1, 2, 3, 4].map((k) => (k + i) % 4).find((k) => !earned(k)) + '"') +
        '>' +
        (done === 4 ? ui.back : ui.next) +
        '</button></footer>',
    )
  }

  function character(inventory = false) {
    panelOrigin = false
    open('character', loadoutMarkup())
    closeProfile = mountLoadout(dialog, refresh, inventory)
  }
  function equipment() {
    character(true)
  }
  function backLink(profile) {
    return profile
      ? '<button class="back-link" data-profile aria-label="' +
          ui.backProfile +
          '"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M13 3l-7 7 7 7" stroke="currentColor" stroke-width="1.8"/></svg></button>'
      : ''
  }
  function weather(profile = false) {
    const group = (name, key, options) =>
      '<fieldset><legend>' +
      name +
      '</legend>' +
      options
        .map(
          ([text, value]) =>
            '<button data-weather="' + key + '" value="' + value + '">' + text + '</button>',
        )
        .join('') +
      '</fieldset>'
    open(
      'weather',
      backLink(profile) +
        '<h2 id="room-title" tabindex="-1">' +
        (profile ? ui.seasonsTitle : ui.style) +
        '</h2>' +
        (profile
          ? ''
          : '<fieldset class="forms"><legend>' +
            ui.look +
            '</legend>' +
            Object.entries(ui.forms)
              .map(
                ([form, label]) =>
                  '<button data-form-choice="' +
                  form +
                  '"><span class="sample">' +
                  candy(form, climate(state.weather).skin, state.equipment) +
                  '</span>' +
                  label +
                  '</button>',
              )
              .join('') +
            '</fieldset>') +
        group(
          ui.season,
          'season',
          ui.seasons.map((s, k) => [s, k]),
        ) +
        group(ui.lighting, 'night', [
          [ui.day, false],
          [ui.night, true],
        ]) +
        group(ui.weather, 'wet', [
          [ui.clear, false],
          [ui.wet, true],
        ]) +
        (profile
          ? ''
          : group(
              ui.texture,
              'skin',
              ui.skins.map((name, k) => [name, k]),
            )) +
        `<p>${ui.sceneryHint}</p><footer><button class="link" data-weather="auto">${ui.followTime}</button><button class="primary" data-close>${ui.back}</button></footer>`,
    )
    updateWeather()
  }
  function updateWeather() {
    const sky = climate(state.weather)
    dialog.querySelectorAll('[data-form-choice]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.formChoice === state.form))
      b.querySelector('.sample').innerHTML = candy(b.dataset.formChoice, sky.skin, state.equipment)
    })
    dialog.querySelectorAll('[data-weather]').forEach((b) => {
      const key = b.dataset.weather
      if (key !== 'auto') b.setAttribute('aria-pressed', String(sky[key]) === b.value)
    })
  }
  return { laboratory, album, weather, help, equipment, character }
}
