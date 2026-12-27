export const clamp = (x, min, max) => Math.max(min, Math.min(x, max))
export const seasons = ['春', '夏', '秋', '冬']
export function climate(settings, now = new Date()) {
  const season = settings.season ?? Math.floor(((now.getMonth() + 10) % 12) / 3)
  const night = settings.night ?? (now.getHours() >= 18 || now.getHours() < 6)
  const wet = settings.wet || false
  return { season, night, wet, skin: settings.skin ?? (night ? 1 : wet ? 3 : season === 0 ? 2 : 0) }
}
export const nearest = (x, stops) =>
  stops.reduce((best, p, i) => (Math.abs(x - p) < Math.abs(x - stops[best]) ? i : best), 0)
export const landing = (x) => x + (x < 50 ? 5.6 : -5.6)
// Damped motion in world coordinates, with a speed ceiling for long crossings.
export function glide(x, velocity, target, dt, width, drag = false) {
  const k = drag ? 28 : 19
  const displacement = x - target
  const initial = velocity + k * displacement
  const decay = Math.exp(-k * dt)
  const step = target + (displacement + initial * dt) * decay - x
  const limit = (clamp(width * 0.96, 670, 1320) * 100) / width
  const distance = clamp(step, -limit * dt, limit * dt)
  const next = clamp(x + distance, 5, 95)
  const speed = clamp((velocity - initial * k * dt) * decay, -limit, limit)
  if (Math.abs(next - target) < 0.035 && Math.abs(speed) < 1) return [target, 0]
  return [next, speed]
}

const authorizations = { author: ['edit'], publisher: ['edit', 'publish'] }
const from64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
export async function verify(text, proof) {
  const { subtle } = globalThis.crypto
  const pub = await subtle.importKey('spki', from64(proof.verificationKey), 'Ed25519', false, ['verify'])
  const hash = await subtle.digest('SHA-256', new TextEncoder().encode(text))
  const digest = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('')
  const data = from64(proof.bytes)
  data.set(new TextEncoder().encode(digest), proof.offset)
  return subtle.verify('Ed25519', pub, from64(proof.signature), data)
}
export function experiment(i) {
  const pending = new Map()
  const board = []
  let id = 0
  return async function operate(fault, proof) {
    switch (i) {
      case 0: {
        const role = fault ? 'author' : 'publisher'
        if (!authorizations[role].includes('publish'))
          return [false, '不能发布', '起草人可以编辑，不能发布。公告牌未更新。']
        board.push('渡口今天开船')
        return [true, '已发布', '公告牌第 ' + board.length + ' 条 · ' + board.at(-1)]
      }
      case 1: {
        const message = fault ? proof.text.replace('开', '停') : proof.text
        const valid = await verify(message, proof)
        return valid
          ? [true, '签名有效', '通知与签名对应。签名不判断船是否真的出发。']
          : [false, '签名不匹配', '只改了一个字，原签名就无法通过验证。']
      }
      case 3: {
        if (!pending.size) pending.set(++id, '渡口今天开船')
        if (fault)
          return [
            false,
            '信件暂存在灯塔',
            '信箱中有 ' + pending.size + ' 封信。恢复连接，看看收件人能否取到它。',
          ]
        const [ticket, letter] = pending.entries().next().value
        pending.delete(ticket)
        return [
          true,
          '已取件并确认',
          '第 ' + ticket + ' 封「' + letter + '」已送达。信箱还剩 ' + pending.size + ' 封。',
        ]
      }
      default:
        throw new RangeError('Unknown station')
    }
  }
}

// The wider exit radius prevents a hint from flickering at the doorway.
export function nearby(x, positions, current = -1) {
  const next = nearest(x, positions)
  return Math.abs(x - positions[next]) <= (current === next ? 8.7 : 6.5) ? next : -1
}

// A channel represents one shared profile in the local two-tower exercise.
export function matchChannel(west, east) {
  const distance = west - east
  if (distance === 0) return { matched: true, hint: '信号一致，松开即可接通' }
  const direction = distance > 0 ? '右' : '左'
  return {
    matched: false,
    hint:
      Math.abs(distance) === 1 ? '再向' + direction + '一格' : '向' + direction + '调，找到西塔的信号',
  }
}
