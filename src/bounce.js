import { clamp } from './engine.js'

// Distance is in tile heights. Use the same gravity for little skips and big jumps.
const gravity = 76
const launch = (height) => Math.sqrt(2 * gravity * height)
const rest = { height: 0, velocity: 0, contact: 0, duration: 0, impact: 0, kick: 0 }
export function bounce() {
  let body = { ...rest }
  function reset() {
    body = { ...rest }
  }
  function step(dt, speed, jump = false) {
    const running = speed > 36
    const stride = clamp(speed / 520, 0, 1)
    const skip = launch(0.29 + 0.46 * stride)
    const big = launch(2.1)
    if (jump && body.height > 0) {
      // Redirect from the current position rather than snapping back to the bridge.
      body.velocity = launch(Math.max(0, 2.1 - body.height))
    } else if (jump || running) {
      if (!body.velocity && !body.contact) {
        body.duration = body.contact = jump ? 0.065 : 0.041
        body.impact = jump ? 0.2 : 0.12
      }
      if (body.contact) body.kick = Math.max(body.kick, jump ? big : skip)
    }
    if (body.contact > 0) {
      const contactTime = Math.min(body.contact, dt)
      body.contact -= contactTime
      dt -= contactTime
      if (!body.contact) {
        body.velocity = body.kick
        body.kick = 0
      }
    }
    if (body.velocity || body.height) {
      const h = body.height + body.velocity * dt - (gravity * dt * dt) / 2
      body.velocity -= gravity * dt
      if (h <= 0 && body.velocity < 0) {
        // Solve for the impact within this frame so slower displays do not gain bounce energy.
        const hit = Math.sqrt(body.velocity ** 2 + 2 * gravity * h)
        const afterImpact = (-body.velocity - hit) / gravity
        body.height = body.velocity = 0
        body.duration = running ? 0.046 : 0.085
        body.contact = body.duration - afterImpact
        body.impact = clamp(hit * 0.014, 0.045, 0.24)
        // Each landing returns only a fraction of the impact energy.
        body.kick = running ? skip : hit > 6 ? hit * 0.245 : 0
      } else body.height = h
    }
    const press = body.contact ? Math.sin((Math.PI * body.contact) / body.duration) * body.impact : 0
    const stretch = body.height ? Math.min(0.115, Math.abs(body.velocity) * 0.011) - 0.025 : 0
    const scale = 1 + stretch - press
    return { height: body.height, scale, active: !!(body.velocity || body.height || body.contact) }
  }
  return { step, reset }
}
