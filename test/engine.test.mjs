import test from 'node:test'
import assert from 'node:assert/strict'
import {
  climate,
  nearest,
  landing,
  nearby,
  matchChannel,
  glide,
  experiment,
  verify,
} from '../src/engine.js'
import { makeProof } from '../tools/proof.mjs'

test('seasons, lighting, weather and custom skin', () => {
  for (let month = 0; month < 12; month++) {
    const morning = climate({}, new Date(2026, month, 1, 9))
    assert.equal(morning.season, [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][month])
    assert(!morning.night)
  }
  for (let hour = 0; hour < 24; hour++)
    assert.equal(climate({}, new Date(2026, 2, 28, hour)).night, hour < 6 || hour >= 18)
  assert.equal(climate({ night: true, skin: 2 }).skin, 2)
  assert.equal(climate({ night: true, wet: true }).skin, 1)
  assert.equal(climate({ night: false, wet: true }).skin, 3)
  assert.equal(climate({ night: false, season: 0 }).skin, 2)
  assert.equal(climate({ night: false, season: 2 }).skin, 0)
})
test('movement reaches the intended station without overshoot', () => {
  const stops = [17, 39, 61, 83]
  for (const [i, p] of stops.entries()) assert.equal(nearest(landing(p), stops), i)

  assert.equal(nearby(50, stops), -1)
  assert.equal(nearby(61, stops), 2)
  assert.equal(nearby(68, stops, 2), 2)
  assert.equal(nearby(70, stops, 2), -1)
  for (const rate of [30, 60, 120]) {
    let x = 5,
      v = 0,
      dt = 1 / rate
    for (let i = 0; i < 2 * rate; i++) {
      const [next, speed] = glide(x, v, 95, dt, 1440)
      assert(next <= 95 && next >= x)
      assert(next - x <= (1320 / 14.4) * dt + 0.0001)
      x = next
      v = speed
    }
    assert.equal(x, 95)
    assert.equal(v, 0)
  }
})
test('genuine local signature is specific to the text and key', async () => {
  const p = makeProof()
  assert(await verify(p.text, p))
  assert(!(await verify(p.text.replace('开', '停'), p)))
  assert(!(await verify(p.text, { ...p, verificationKey: makeProof().verificationKey })))
})
test('the two-button experiments have distinct outcomes', async () => {
  const proof = makeProof()
  for (const i of [0, 1, 3]) {
    const run = experiment(i)
    assert.equal((await run(true, proof))[0], false)
    assert.equal((await run(false, proof))[0], true)
  }
})
test('one pending letter stays in the mailbox until pickup', async () => {
  const send = experiment(3)
  assert.deepEqual(await send(true), await send(true))
  assert.match((await send(false))[2], /第 1 封.*0 封/)
  assert.match((await send(false))[2], /第 2 封/)
})

test('two towers lock only on a common channel and guide both directions', () => {
  for (let dial = 1; dial <= 9; dial++) {
    const result = matchChannel(7, dial)
    assert.equal(result.matched, dial === 7)
    if (dial !== 7) assert(result.hint.includes(dial < 7 ? '右' : '左'))
  }
})
