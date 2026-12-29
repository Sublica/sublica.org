import { ui } from './language.js'
import { paintValley, wavePath, west, east, axis } from './art/signal.js'
import { matchChannel } from './engine.js'
import { link, stops } from './projects.js'
import './signal.css'

const rays = (x) => '<circle class="pulse" cx="' + x + '" cy="' + axis + '" r="3"/>'
const mail =
  '<svg class="airmail" viewBox="0 0 18 14" aria-hidden="true" shape-rendering="crispEdges"><path fill="#153736" d="M0 0h18v14H0z"/><path fill="#fff6c8" d="M1 1h16v12H1z"/><path stroke="#b36840" fill="none" d="m1 2 8 6 8-6"/><path fill="#e75838" d="M7 6h4v3H7z"/></svg>'
const presets = [7, 3, 6, 4]
export function stationMarkup() {
  return `<div class="valley">
  <canvas width="264" height="120" aria-hidden="true"></canvas>
  <svg class="signal" viewBox="0 0 264 120" aria-hidden="true">
   <path class="reference" d="${wavePath(presets[0])}"/><path class="received"/>
   ${rays(west)}${rays(east)}
  </svg>
  <div class="flight">${mail}</div>
  <h2 id="room-title" tabindex="-1">${ui.radio.title}</h2>
 </div>
 <div class="radio">
 <div class="listen">
   <label for="channel">${ui.radio.tune}</label>
   <div class="scale"><input id="channel" type="range" min="1" max="9" step="1" value="2" aria-describedby="direction"></div>
   <p id="direction" aria-live="polite"></p>
 </div>
 <div class="send" hidden>
  <p class="call" role="status"></p>
  <div class="messages">${Object.entries(ui.radio.requests)
    .map(([key, text]) => '<button data-send="' + key + '">' + text[0] + '</button>')
    .join('')}</div>
 </div>
 <div class="reply" hidden>
  <p role="status"></p>
  <div class="messages"><button class="primary" data-return></button><button data-collect>${ui.radio.collect}</button></div>
 </div>
 <footer><small>Cordinary<span>${ui.radio.note}</span></small><button data-retune hidden>${ui.radio.retune}</button>${link(2, true)}</footer></div>`
}
export function connect(dialog, win, leave, album) {
  const get = (selector) => dialog.querySelector(selector)
  let preset = 0
  const tuning = get('#channel'),
    increase = get('#direction'),
    scene = get('canvas')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const replies = get('.reply')
  const reset = get('[data-retune]')
  const letter = get('.airmail')
  let disposed = false,
    phase = 'tune',
    transit
  function setPhase(next) {
    phase = next
    dialog.dataset.phase = next
    get('.listen').hidden = phase !== 'tune'
    get('.send').hidden = phase === 'tune' || phase === 'reply'
    replies.hidden = phase !== 'reply'
    reset.hidden = phase === 'tune' || phase === 'transit'
  }
  function tune() {
    const value = Number(tuning.value)
    const { matched, hint } = matchChannel(presets[preset], value)
    get('.received').setAttribute('d', wavePath(value))
    dialog.classList.toggle('synced', matched)
    increase.textContent = hint
    tuning.setAttribute('aria-valuetext', ui.radio.dial(value, hint))
    paintValley(scene, matched, false)
  }
  function lock() {
    if (phase !== 'tune' || !matchChannel(presets[preset], Number(tuning.value)).matched) return
    setPhase('send')
    get('.call').textContent = ui.radio.call
    if (tuning.matches(':focus-visible')) get('[data-send]').focus({ preventScroll: true })
  }
  tuning.oninput = tune
  tuning.onchange = lock
  tuning.onpointerup = () =>
    requestAnimationFrame(() => {
      if (dialog.open && tuning.isConnected) lock()
    })
  async function send(key) {
    if (disposed || phase !== 'send') return
    setPhase('transit')
    const [question, text, action] = ui.radio.requests[key]
    const status = get('.call')
    get('.messages')
      .querySelectorAll('button')
      .forEach((b) => {
        b.disabled = true
      })
    status.textContent = ui.radio.sending + question
    async function transmit(back) {
      if (reduced.matches) return true
      const frames = [
        { left: '0%', transform: 'translate(-50%,-50%)', opacity: 0 },
        { offset: 0.12, opacity: 1 },
        { offset: 0.5, transform: 'translate(-50%,-220%)' },
        { offset: 0.9, opacity: 1 },
        { left: '100%', transform: 'translate(-50%,-50%)', opacity: 0 },
      ]
      transit = letter.animate(frames, {
        duration: 730,
        direction: back ? 'reverse' : 'normal',
        easing: 'cubic-bezier(.35,.05,.58,.97)',
      })
      await transit.finished
      return !disposed && dialog.open && tuning.isConnected
    }
    try {
      if (!(await transmit(false)) || disposed) return
      status.textContent = ui.radio.pending
      paintValley(scene, true, key === 'lights')
      if (!(await transmit(true)) || disposed || !dialog.open || !tuning.isConnected) return
    } catch {
      if (disposed || !dialog.open || !tuning.isConnected) return
      setPhase('send')
      status.textContent = ui.radio.interrupted
      for (const button of get('.messages').querySelectorAll('button')) button.disabled = false
      return
    } finally {
      transit?.cancel()
      transit = undefined
    }
    setPhase('reply')
    get('.reply p').textContent = ui.radio.reply(text)
    get('[data-return]').textContent = action
    if (dialog.matches(':focus-within')) get('[data-return]').focus({ preventScroll: true })
    win(key)
  }
  get('[data-retune]').onclick = () => {
    if (phase === 'transit') return
    setPhase('tune')
    preset = (preset + 1) % presets.length
    get('.reference').setAttribute('d', wavePath(presets[preset]))
    tuning.value = presets[preset] > 5 ? '2' : '8'
    get('.messages')
      .querySelectorAll('button')
      .forEach((b) => {
        b.disabled = false
      })
    tune()
    tuning.focus({ preventScroll: true })
  }
  get('[data-return]').onclick = () => leave()
  get('[data-collect]').onclick = album
  for (const b of dialog.querySelectorAll('[data-send]')) b.onclick = () => send(b.dataset.send)
  setPhase('tune')
  tune()
  return () => {
    disposed = true
    transit?.cancel()
    delete dialog.dataset.phase
  }
}

// Keep the bridge free of extra controls. Effects start only when the visitor returns.
export function showReply(world, key) {
  const host = world.querySelector(key === 'stars' ? '.meteors' : '.lanterns')
  const effects = key === 'stars' ? 6 : 12
  host.dataset.effect = key
  host.replaceChildren()
  for (let j = 0; j < effects; j++) {
    const spark = document.createElement('i')
    spark.style.setProperty('--index', j)
    if (key === 'stars') {
      spark.style.left = [86, 40, 94, 58, 74, 31][j] + '%'
      spark.style.top = [9, 32, 24, 3, 30, 10][j] + '%'
    } else {
      const start = Math.floor(j / 4),
        span = stops[start],
        length = stops[start + 1] - span
      spark.style.left = span + length * (((j % 4) + 1) / 5) + '%'
    }
    host.append(spark)
  }
}
