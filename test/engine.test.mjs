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
import { languages } from '../src/language.js'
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
  for (const copy of languages) {
    const p = makeProof(copy.notice)
    assert(await verify(p.text, p))
    assert(!(await verify(copy.editedNotice, p)))
    assert(!(await verify(p.text, { ...p, verificationKey: makeProof().verificationKey })))
    const run = experiment(1, copy)
    assert.deepEqual(await run(true, p), [false, ...copy.mismatch])
    assert.deepEqual(await run(false, p), [true, ...copy.signed])
  }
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
  for (const copy of languages) {
    const send = experiment(3, copy)
    assert.deepEqual(await send(true), await send(true))
    for (const id of [1, 2]) {
      assert.deepEqual(await send(false), [true, ...copy.delivered(id, copy.notice, 0)])
    }
  }
})

test('two towers lock only on a common channel and guide both directions', () => {
  for (let dial = 1; dial <= 9; dial++) {
    for (const [copy, left, right] of [
      [languages[0], 'left', 'right'],
      [languages[1], '左', '右'],
    ]) {
      const result = matchChannel(7, dial, copy.radio)
      assert.equal(result.matched, dial === 7)
      if (dial !== 7) assert(result.hint.includes(dial < 7 ? right : left))
    }
  }
})
