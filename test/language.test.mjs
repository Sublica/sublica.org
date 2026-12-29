import test from 'node:test'
import assert from 'node:assert/strict'
import { languages, setLanguage, ui } from '../src/language.js'

test('English is the default, including missing or unrecognized saved choices', () => {
  assert.equal(ui.lang, 'en')
  for (const value of [null, undefined, 'fr', '__proto__', false]) {
    setLanguage('zh-CN')
    assert.equal(ui.lang, 'zh-CN')
    setLanguage(value)
    assert.equal(ui.lang, 'en')
  }
})

test('both languages supply the same controls, station text and messages', () => {
  function structure(value) {
    if (Array.isArray(value)) return value.map(structure)
    if (typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, structure(v)]))
    if (typeof value === 'string') assert(value.trim().length > 0)
    return typeof value
  }
  const [english, chinese] = languages
  assert.deepEqual(structure(chinese), structure(english))
})
