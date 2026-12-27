import test from 'node:test'
import assert from 'node:assert/strict'
import { bounce } from '../src/bounce.js'

test('a tap compresses the tile, lifts it, and ends in a small rebound on the deck', () => {
  for (const rate of [30, 60, 120]) {
    const motion = bounce()
    const frames = Array.from({ length: rate * 2 }, (_, i) => motion.step(1 / rate, 0, i === 0))
    assert(frames[0].scale < 1)
    const apex = Math.max(...frames.map((f) => f.height))
    assert(apex > 2 && apex <= 2.1)
    const impacts = frames.filter((f, i) => i && f.height === 0 && frames[i - 1].height > 0)
    assert.equal(impacts.length, 2)
    assert(frames.every((f) => f.height >= 0 && f.scale >= 0.75 && f.scale <= 1.15))
    assert.deepEqual(frames.at(-1), { height: 0, scale: 1, active: false })
  }
})
test('movement uses short hops, an in-flight tap preserves height and reset stops all motion', () => {
  const motion = bounce()
  const frames = Array.from({ length: 120 }, () => motion.step(1 / 60, 415))
  assert(Math.max(...frames.map((f) => f.height)) < 1)
  assert(frames.filter((f, i) => i && f.height > 0 && !frames[i - 1].height).length >= 5)
  let last = frames.at(-1)
  while (last.height < 0.3) last = motion.step(1 / 60, 415)
  const redirect = motion.step(1 / 60, 0, true)
  assert(redirect.height >= last.height && redirect.height - last.height < 0.31)
  motion.reset()
  assert.deepEqual(motion.step(1 / 60, 0), { height: 0, scale: 1, active: false })
})
