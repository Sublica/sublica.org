import { bounce } from './bounce.js'
import { clamp, landing, nearby, glide } from './engine.js'
import { stops } from './projects.js'

// Movement is in world coordinates. A narrow screen shows a moving window onto the same bridge.
export function walk(world, player, { approach, enter, interact, encounter, inspect }) {
  const stage = world.querySelector('.stage')
  const ground = world.querySelector('.ground')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const keys = new Set()
  let x = 50,
    target = x,
    velocity = 0,
    time = 0,
    raf = 0,
    near = -1,
    station = -1,
    pressX = 0
  let width = 0,
    screen = 0,
    camera = 0,
    edge = 1,
    queued = null,
    leap = false,
    drag = null
  const axis = () => Number(keys.has('right')) - Number(keys.has('left'))
  const shade = player.querySelector('.shadow')
  const jumper = player.querySelector('.jumper')
  const cube = player.querySelector('.cube')
  const leaves = cube.querySelector('.leaves')
  const pouch = cube.querySelector('.pouch')
  const spring = bounce()
  let tilt = 0,
    turn = 0
  function sway(dt, dx, scale) {
    if (reduce.matches || cube.dataset.form === 'cube') {
      tilt = turn = 0
    } else {
      // A short, damped follow-through at the stem. The strap pivots the other way.
      const force = clamp(-dx / dt / 37, -16, 16) + (1 - scale) * 38
      const substeps = Math.ceil(dt * 120)
      const h = dt / substeps
      for (let i = 0; i < substeps; i++) {
        turn += ((force - tilt) * 480 - turn * 22) * h
        tilt += turn * h
      }
      if (Math.abs(tilt) < 0.09 && Math.abs(turn) < 1) tilt = turn = 0
    }
    leaves.style.transform = tilt ? 'rotate(' + tilt + 'deg)' : 'none'
    // The pack is mirrored separately from the face. Its swing still trails the motion.
    const swing = tilt * (gaze > 0 ? 0.46 : -0.46)
    pouch.style.transform = tilt ? 'rotate(' + swing + 'deg)' : 'none'
    return tilt !== 0 || turn !== 0
  }
  // Turn on directional input, never on the tiny reverse motion of a settling spring.
  let gaze = 0,
    heading = 0
  function pose({ height, scale }, look) {
    jumper.style.transform = 'translate3d(0,' + -height * edge + 'px,0)'
    cube.style.transform = 'scale(' + 1 / scale + ',' + scale + ')'
    shade.style.transform = 'scaleX(' + Math.max(0.46, 1 - height * 0.27) + ')'
    shade.style.opacity = String(0.67 / (1 + height * 1.7))
    if (gaze !== look) {
      gaze = look
      cube.dataset.facing = look > 0 ? 'right' : 'left'
      player.style.setProperty('--gaze', look * 5 + '%')
    }
  }
  function show(i) {
    if (i === near) return
    near = i
    approach(i)
  }
  function draw() {
    player.style.transform = 'translate3d(' + (x * width) / 100 + 'px,0,0)'
    // Keep the traveler between the two inner thirds and leave space for the prompt.
    const offset = (width - screen) / 2 + ((x - 50) / 100) * width * 0.84
    camera = clamp(offset, 0, width - screen)
    stage.style.transform = 'translate3d(' + -camera + 'px,0,0)'
  }
  function measure() {
    width = stage.getBoundingClientRect().width
    edge = Math.min(cube.offsetHeight, world.clientHeight * 0.055)
    screen = world.clientWidth
    draw()
  }
  const observer = new ResizeObserver(measure)
  observer.observe(world)
  observer.observe(cube)
  measure()
  function tick(now) {
    const dt = time ? clamp((now - time) / 1000, 0.001, 0.045) : 1 / 60
    time = now
    const dir = axis()
    const old = x
    if (dir) {
      const full = (clamp(width * 0.5, 310, 645) * 100) / width
      velocity += (dir * full - velocity) * (1 - Math.exp(-dt * 24))
      x = clamp(x + velocity * dt, 5, 95)
      target = x
    } else {
      ;[x, velocity] = reduce.matches
        ? [target, 0]
        : glide(x, velocity, target, dt, width, drag !== null)
    }
    const dx = ((x - old) * width) / 100
    draw()
    const moving = dir ? x > 5 && x < 95 : x !== target
    // Passing a station is enough to pick up its item. Only stopping invites entry.
    const i = nearby(x, stops, station)
    if (station !== i) {
      station = i
      if (i >= 0) encounter(i)
    }
    if ((dir || drag !== null) && moving) show(-1)
    else if (i !== near) {
      if (
        i < 0 ||
        !moving ||
        (!dir && !drag && Math.abs(velocity) < 15 && nearby(target, stops, -1) === i)
      )
        show(i)
      else show(-1)
    }
    const state = spring.step(dt, reduce.matches ? 0 : Math.abs(dx) / dt, leap)
    leap = false
    if (dir) heading = dir
    pose(state, heading)
    const swaying = sway(dt, dx, state.scale)
    if (!moving && queued) {
      const action = queued
      queued = null
      raf = time = 0
      action()
    } else if (moving || state.active || swaying) {
      raf = requestAnimationFrame(tick)
    } else raf = time = 0
  }
  function start() {
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function stop() {
    keys.clear()
    drag = null
    queued = null
    target = x
    velocity = 0
    cancelAnimationFrame(raf)
    raf = time = 0
    tilt = turn = 0
    sway(1 / 60, 0, 1)
    spring.reset()
    leap = false
    pose(spring.step(0, 0), gaze)
  }
  function seek(value) {
    interact()
    queued = null
    keys.clear()
    target = clamp(value, 5, 95)
    if (Math.abs(target - x) * width > 100) heading = Math.sign(target - x)
    if ((target - x) * velocity < 0) velocity *= 0.1
    if (near !== -1 && nearby(target, stops, -1) !== near) show(-1)
    start()
  }
  function go(i, done) {
    drag = null
    seek(landing(stops[i]))
    queued = done
  }
  function jump() {
    if (reduce.matches) return
    leap = true
    start()
  }
  reduce.addEventListener('change', stop)
  const keyMap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }
  window.addEventListener('keydown', (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      document.querySelector('dialog[open],.menu:not([hidden])') ||
      world.getBoundingClientRect().bottom < innerHeight * 0.32
    )
      return
    const key = keyMap[e.code]
    if (key) {
      e.preventDefault()
      if (!e.repeat) {
        interact()
        if (e.target.closest('button,a')) world.focus({ preventScroll: true })
        pressX = x
        keys.add(key)
        heading = axis() || heading
        queued = null
        drag = null
        start()
      }
    } else if (!e.repeat) {
      if (e.code === 'KeyE' && near >= 0) {
        stop()
        enter(near)
      }
      if (e.code === 'ArrowUp' || (e.code === 'Space' && !e.target.closest('button,a'))) {
        e.preventDefault()
        jump()
      }
      if (e.code === 'Escape') {
        stop()
        show(-1)
      }
    }
  })
  window.addEventListener('keyup', (e) => {
    if (keys.delete(keyMap[e.code]) && !axis()) {
      const direction = keyMap[e.code] === 'left' ? -1 : 1
      target = clamp(x + velocity * 0.037, 5, 95)
      if ((target - pressX) * direction < 3) target = clamp(pressX + direction * 3, 5, 95)
      start()
    }
  })
  window.addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  function steer(e) {
    const relative = e.clientX - world.getBoundingClientRect().left
    seek(((relative + camera) / width) * 100)
  }
  let deckOrigin = 0
  // Keep the deck a click target as well as a drag surface. Otherwise a
  // touchscreen can retarget a tap at the feet to the closest small button.
  ground.onclick = () => {
    if ((Math.abs(target - deckOrigin) * width) / 100 < 8) jump()
  }
  stage.onclick = (event) => {
    if (event.target === stage) {
      interact()
      jump()
    }
  }
  ground.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    deckOrigin = x
    drag = e.pointerId
    ground.setPointerCapture(drag)
    steer(e)
  }
  ground.onpointermove = (e) => {
    if (e.pointerId === drag) steer(e)
  }
  ground.onlostpointercapture = () => {
    drag = null
  }
  const actor = player.querySelector('.actor')
  let gesture = null
  actor.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    gesture = { y: e.clientY, id: e.pointerId, jumped: false }
    actor.setPointerCapture(e.pointerId)
  }
  actor.onpointermove = (e) => {
    if (gesture?.id !== e.pointerId || gesture.jumped) return
    if (gesture.y - e.clientY >= 18) {
      gesture.jumped = true
      jump()
    }
  }
  actor.onpointercancel = () => {
    gesture = null
  }
  actor.onlostpointercapture = () => {
    if (gesture) gesture.id = null
  }
  actor.onclick = (e) => {
    if (!gesture?.jumped || !e.detail) inspect()
    gesture = null
  }
  return {
    dismiss: () => show(-1),
    go,
    stop,
    home: () => {
      stop()
      target = 50
      heading = Math.sign(target - x) || heading
      show(-1)
      start()
    },
  }
}
