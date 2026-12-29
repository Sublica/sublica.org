import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import { serve } from './serve.mjs'

const executablePath =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find(existsSync)
if (!executablePath) throw Error('Set CHROME_PATH to the browser executable.')
const browser = await puppeteer.launch({
  executablePath,
  args: ['--disable-background-networking', '--no-first-run'],
})
const server = await serve()
const base = 'http://127.0.0.1:' + server.address().port
let errors = []
try {
  const p = await browser.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('requestfailed', (r) => errors.push(r.url().slice(0, 55)))
  const click = (s) => p.click(s)
  const wait = (selector) => p.waitForSelector(selector, { visible: true })
  const close = async () => {
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog:not([open])')
  }
  const checkImages = () => p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  const assertWidth = async () =>
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('dialog[open],.menu:not([hidden]),.directory')].every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
      ),
      'horizontal overflow',
    )
  const openMenu = async () => {
    await click('.menu-toggle')
    await wait('.menu:not([hidden])')
  }
  const menuItem = async (selector) => {
    await openMenu()
    await click(selector)
  }
  const near = async (i) => {
    await wait('[data-stop="' + i + '"].near')
    await wait('#enter[aria-hidden=false]')
  }
  const noRoom = async () => assert.equal(await p.$('dialog[open]'), null)
  const x = () => p.$eval('.player', (e) => e.getBoundingClientRect().left)
  const reload = async () => {
    await p.reload()
    await wait('.player')
    assert.equal(await p.$('[aria-hidden=false].invite'), null)
    await noRoom()
  }
  await p.setViewport({ width: 811, height: 828 })
  await p.goto(base)
  await wait('.player')
  await checkImages()
  assert.equal(await p.$$eval('.directory a', (a) => new Set(a.map((v) => v.href)).size), 8)
  assert.equal(await p.$('.stop.near'), null)
  const face = await p.$eval('.player .face', (el) => atob(el.src.split(',')[1]))
  assert.match(face, /viewBox="0 0 20 17"/)
  assert(!face.includes('class="sublica-eyes"'))
  assert.equal(await p.$$eval('.player .cube', (els) => els.length), 1)
  assert.equal(await p.$eval('.player .cube', (el) => el.dataset.form), 'courier')

  const titleVisible = async () =>
    assert(
      await p.$eval('.world h1', (el) => {
        const rect = el.getBoundingClientRect()
        const view = getComputedStyle(el)
        return (
          view.visibility === 'visible' &&
          view.opacity === '1' &&
          rect.width > 0 &&
          rect.top >= 0 &&
          rect.bottom < innerHeight
        )
      }),
      'The wordmark should stay in the sky',
    )
  async function tuning(key = 'ArrowRight') {
    await wait('[data-phase="tune"]')
    await p.focus('#channel')
    const target = await p.$eval('.reference', (el) => el.getAttribute('d'))
    assert.notEqual(await p.$eval('.received', (el) => el.getAttribute('d')), target)
    for (let step = 0; step < 5; step++) await p.keyboard.press(key)
    await wait('[data-phase="send"]')
    assert.equal(await p.$eval('.received', (el) => el.getAttribute('d')), target)
  }
  const packBehind = async (direction) => {
    const pos = await p.$eval('.player .cube', async (el) => {
      const back = el.querySelector('.back')
      await Promise.allSettled(back.getAnimations().map((a) => a.finished))
      const bounds = el.getBoundingClientRect()
      const bag = el.querySelector('.pouch').getBoundingClientRect()
      return {
        facing: el.dataset.facing,
        side: bag.left + bag.width / 2 < bounds.left + bounds.width / 2 ? 'left' : 'right',
      }
    })
    assert.deepEqual(pos, { facing: direction, side: direction === 'left' ? 'right' : 'left' })
  }
  const language = () => p.$eval('html', (el) => el.lang)
  const chooseLanguage = async (code) => {
    await click('[data-lang="' + code + '"]')
    assert.equal(await language(), code)
    assert.equal(await p.$eval('[data-lang][aria-pressed=true]', (el) => el.lang), code)
  }
  assert.equal(await language(), 'en')
  assert.equal(await p.$eval('#projects-title', (el) => el.textContent), 'Projects')
  await openMenu()
  await chooseLanguage('zh-CN')
  assert.equal(await p.$eval('#projects-title', (el) => el.textContent), '开源项目')
  assert.equal(await p.$eval('.how', (el) => el.innerText), '怎么玩')
  await reload()
  assert.equal(await language(), 'zh-CN')
  await openMenu()
  await chooseLanguage('en')
  await p.keyboard.press('Escape')
  await wait('.menu-toggle[aria-expanded=false]')
  const item = () => p.$eval('.player .cube', (el) => el.dataset.gear)
  const equipment = ['key', 'lens', 'radio', 'lantern']
  const verifyItem = async (key) => {
    assert.equal(await item(), key)
    assert(
      await p.$eval('.player .item', async (im) => {
        await im.decode()
        return im.naturalWidth > 0 && im.getBoundingClientRect().width > 0
      }),
    )
  }
  const hitItem = async (tap = false) => {
    // Hit the exposed part of the drawing, not the center of the character.
    const [x, y] = await p.$eval('.player .pouch', (el) => {
      const box = el.getBoundingClientRect()
      const left = el.closest('.cube').dataset.facing === 'right'
      return [box.left + box.width * (left ? 0.3 : 0.7), box.top + box.height * 0.54]
    })
    if (tap) await p.touchscreen.tap(x, y)
    else await p.mouse.click(x, y)
    await wait('.character[open]')
  }
  await verifyItem('mail')
  await hitItem()
  assert(await p.$eval('[data-equip=mail]', (el) => el === document.activeElement))
  await checkImages()
  for (const name of ['mail', ...equipment]) {
    await click('[data-equip="' + name + '"]')
    await verifyItem(name)
    assert.equal(await p.$eval('.character .buddy .cube', (el) => el.dataset.gear), name)
  }
  await click('[data-equip=mail]')
  await close()
  const checkLayout = async () => {
    const { portrait, gear, bag, items, frame } = await p.evaluate(() => {
      const box = (q) => document.querySelector(q).getBoundingClientRect().toJSON()
      return {
        portrait: box('.habitat'),
        gear: box('.equipment'),
        bag: box('.slots'),
        items: [...document.querySelectorAll('[data-equip]')].map((i) =>
          i.getBoundingClientRect().toJSON(),
        ),
        frame: box('.character'),
      }
    })
    assert(portrait.right <= gear.left && Math.abs(portrait.top - gear.top) < 1)
    assert(bag.top > Math.max(portrait.bottom, gear.bottom))
    assert(
      items.length === 5 &&
        items.every((i) => i.top === items[0].top && i.left >= frame.left && i.right <= frame.right),
    )
    assert(frame.height <= p.viewport().height)
  }
  const drag = async (from, to, touch = false) => {
    async function centerOf(selector) {
      const rect = await p.$eval(selector, (el) => el.getBoundingClientRect().toJSON())
      return [rect.x + rect.width / 2, rect.y + rect.height / 2]
    }
    const start = await centerOf(from),
      end = await centerOf(to)
    const checkGhost = async () => {
      // Chrome coalesces touch moves and delivers the last pointer event on the next frame.
      await p.waitForFunction(
        ([x, y]) => {
          const r = document.querySelector('.dragged')?.getBoundingClientRect()
          return r && Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) < 4
        },
        {},
        end,
      )
    }
    if (touch) {
      const t = await p.touchscreen.touchStart(...start)
      await t.move(start[0], start[1] - 22)
      await t.move(...end)
      await checkGhost()
      await t.end()
    } else {
      await p.mouse.move(...start)
      await p.mouse.down()
      await p.mouse.move(...end, { steps: 9 })
      await checkGhost()
      await p.mouse.up()
    }
    await p.waitForSelector('.dragged', { hidden: true })
  }
  await click('.actor')
  await wait('.character')
  await checkLayout()
  await click('[data-pet]')
  await wait('.habitat [data-mood] .expression')
  for (const [key, mood] of Object.entries({
    mail: 'heart',
    key: 'star',
    lens: 'curious',
    radio: 'wink',
    lantern: 'happy',
  })) {
    await click('[data-equip=' + key + ']')
    await verifyItem(key)
    assert.equal(await p.$eval('.habitat .cube', (el) => el.dataset.mood), mood)
    assert.equal(
      await p.$eval('.socket img', (el) => el.src),
      await p.$eval('[data-equip=' + key + '] img', (el) => el.src),
    )
  }
  await click('[data-remove]')
  assert.equal(await p.$eval('.player .cube', (el) => el.dataset.form), 'sprout')
  assert.equal(await p.$('[data-equip][aria-pressed=true]'), null)
  await p.keyboard.press('3')
  await verifyItem('lens')
  await drag('[data-equip=radio]', '.socket')
  await verifyItem('radio')
  await drag('[data-equip=key]', '.habitat')
  await verifyItem('key')
  await drag('[data-equip=mail]', '.sheet-head')
  await verifyItem('key')
  for (const form of ['cube', 'sprout', 'courier']) {
    await click('[data-form-choice=' + form + ']')
    assert.equal(await p.$eval('.habitat .cube', (el) => el.dataset.form), form)
  }
  for (let k = 0; k < 4; k++) {
    await click('[data-weather=skin][value="' + k + '"]')
    await checkImages()
    assert.equal(
      await p.$eval('.player .face', (el) => el.src),
      await p.$eval('.habitat .face', (el) => el.src),
    )
  }
  await click('[data-style]')
  await wait('.weather')
  await click('[data-profile]')
  await wait('.character')
  await click('[data-instructions]')
  await wait('.help')
  await click('[data-profile]')
  await wait('.character')
  await click('[data-stamps]')
  await wait('.album')
  await click('[data-profile]')
  await wait('.character')
  await p.keyboard.press('1')
  await verifyItem('mail')
  await close()

  const checkJump = async () => {
    await p.waitForFunction(
      () => new DOMMatrix(getComputedStyle(document.querySelector('.jumper')).transform).m42 < -40,
    )
    await noRoom()
    await p.waitForFunction(
      () => new DOMMatrix(getComputedStyle(document.querySelector('.jumper')).transform).m42 === 0,
    )
  }
  const center = await x()
  await p.mouse.click(245, 140)
  await checkJump()
  await p.mouse.click(302, 692)
  await checkJump()
  assert.equal(await x(), center)

  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(
    (x) => document.querySelector('.player').getBoundingClientRect().left > x + 50,
    {},
    center,
  )
  assert(await p.$eval('.jumper', (el) => new DOMMatrix(getComputedStyle(el).transform).m42 < 0))
  await p.keyboard.up('ArrowRight')
  await near(2)
  await verifyItem('radio')
  await noRoom()
  await packBehind('right')
  await titleVisible()
  await p.keyboard.press('Space')
  await p.waitForFunction(
    () => new DOMMatrix(getComputedStyle(document.querySelector('.jumper')).transform).m42 < -42,
  )
  await p.waitForFunction(
    () =>
      new DOMMatrix(getComputedStyle(document.querySelector('.jumper')).transform).m42 === 0 &&
      new DOMMatrix(getComputedStyle(document.querySelector('.cube')).transform).a === 1,
  )
  // An upward swipe jumps without opening either panel.
  const actor = await p.$eval('.actor', (e) => {
    const r = e.getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  })
  await p.mouse.move(...actor)
  await p.mouse.down()
  await p.mouse.move(actor[0], actor[1] - 38, { steps: 4 })
  await p.mouse.up()
  await noRoom()
  await p.waitForFunction(
    () => new DOMMatrix(getComputedStyle(document.querySelector('.jumper')).transform).m42 < -42,
  )
  await packBehind('right')
  await p.keyboard.press('e')
  await wait('.tower[open]')
  await tuning()
  await click('[data-retune]')
  await tuning('ArrowLeft')
  for (const failure of ['throw', 'cancel']) {
    await p.$eval(
      '.airmail',
      (letter, mode) => {
        letter.animate = (...args) => {
          delete letter.animate
          if (mode === 'throw') throw Error('animation unavailable')
          const animation = letter.animate(...args)
          queueMicrotask(() => animation.cancel())
          return animation
        }
      },
      failure,
    )
    await click('[data-send=stars]')
    await p.waitForFunction(() => document.querySelector('.call').textContent.includes('send again'))
    await wait('[data-phase=send] [data-send=stars]:enabled')
  }
  await click('[data-send=stars]')
  await wait('[data-phase=transit]')
  await close()
  await p.waitForSelector('dialog:not([data-phase])')
  assert.equal(await p.$('.meteors i'), null)

  await hitItem()
  await click('[data-equip=lantern]')
  await click('[data-auto]')
  await close()
  await reload()
  await verifyItem('lantern')
  await click('[data-stop="1"]')
  await near(1)
  await verifyItem('lantern')
  await hitItem()
  assert.equal(await p.$eval('[data-auto]', (el) => el.getAttribute('aria-checked')), 'false')
  await click('[data-auto]')
  await close()
  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(() => document.querySelector('.player .cube').dataset.gear === 'radio')
  await noRoom()
  await p.keyboard.up('ArrowRight')
  await menuItem('.how')
  await wait('.help')
  await close()
  await menuItem('.season-btn')
  for (let k = 0; k < 4; k++) {
    await click('[data-weather=season][value="' + k + '"]')
    assert.equal(await p.$eval('[data-weather=season][aria-pressed=true]', (b) => +b.value), k)
  }
  const islandImages = () => p.$$eval('.islet canvas', (nodes) => nodes.map((c) => c.toDataURL()))
  await click('[data-weather=night][value=true]')
  const nightIslands = await islandImages()
  assert.equal(new Set(nightIslands).size, 4)
  await click('[data-weather=night][value=false]')
  assert((await islandImages()).every((image, i) => image !== nightIslands[i]))
  await click('[data-weather=wet][value=true]')
  await wait('.air.snow')

  for (const form of ['cube', 'sprout', 'courier']) {
    await click('[data-form-choice="' + form + '"]')
    assert.equal(await p.$eval('.player .cube', (el) => el.dataset.form), form)
    assert.equal(await p.$eval('.player .leaves', (el) => el.offsetWidth > 0), form !== 'cube')
    assert.equal(await p.$eval('.player .pouch', (el) => el.offsetWidth > 0), form === 'courier')
    for (let k = 0; k < 4; k++) {
      await click('[data-weather=skin][value="' + k + '"]')
      const src = await p.$eval('[data-form-choice][aria-pressed=true] .face', (el) => el.src)
      assert.equal(await p.$eval('.player .face', (el) => el.src), src)
    }
  }
  await click('[data-form-choice=sprout]')
  await close()
  await reload()
  assert.equal(await p.$eval('.player .cube', (el) => el.dataset.form), 'sprout')
  await menuItem('.season-btn')
  await click('[data-form-choice=courier]')
  await click('[data-weather=skin][value="2"]')
  await close()
  await p.setViewport({ width: 1440, height: 900 })
  await reload()
  await click('[data-stop="3"]')
  await click('[data-stop="0"]')
  await near(0)
  await verifyItem('key')
  await noRoom()
  await packBehind('left')
  await p.mouse.click(720, 603)
  await p.waitForSelector('.invite[aria-hidden=true]')
  await noRoom()
  for (let i = 0; i < 4; i++) {
    await click('[data-stop="' + i + '"]')
    await near(i)
    await verifyItem(equipment[i])
    await noRoom()
    await packBehind(i === 0 ? 'left' : 'right')
    await click('#enter')
    await wait('.lab[open]')
    assert.match(
      await p.$eval('.lab footer small', (e) => e.textContent),
      new RegExp(['Orditela', 'Pactium', 'Cordinary', 'BadTower.js'][i]),
    )

    if (i === 2) {
      await tuning()
      await click('[data-send=lights]')
      await wait('[data-phase=reply]')
      await click('[data-return]')
      await wait('.lanterns i')
      await titleVisible()
      assert.equal(await p.$('.stop.near'), null)
      await menuItem('[data-album]')
    } else {
      await click('[data-run]')
      await wait('#result.negative')
      if (i === 0 || i === 3) {
        const count = await p.$eval('[data-album] small', (e) => e.textContent)
        await p.$eval('[data-album] small', (e) =>
          Object.defineProperty(e, 'textContent', {
            configurable: true,
            set() {
              delete this.textContent
              throw Error('refresh failed')
            },
          }),
        )
        await click('[data-run]')
        await p.waitForFunction(() =>
          document.querySelector('#result').textContent.includes('try again'),
        )
        assert.equal(await p.$eval('[data-album] small', (e) => e.textContent), count)
      }
      await click('[data-run]')
      await wait('#result.positive strong')
      if (i === 0 || i === 3)
        assert.match(await p.$eval('#result', (e) => e.textContent), i === 0 ? /Notice #1/ : /Letter #1/)
      await click('[data-run]')
    }
    await wait('.album[open]')
    await checkImages()
    assert.equal((await p.$$('.entry.signed')).length, i + 1)
    await close()
  }
  await reload()
  await menuItem('[data-album]')
  assert.equal((await p.$$('.entry.signed')).length, 4)
  for (let i = 0; i < 4; i++) {
    await click('[data-card="' + i + '"]')
    await wait('.card a[download]')
    await checkImages()
    assert(await p.$eval('.card img', (im) => im.naturalWidth === 1800 && im.naturalHeight === 1120))
    await click('[data-back]')
  }
  await click('[data-wear="3"]')
  await menuItem('[data-album]')
  await click('[data-card="1"]')
  await close()

  // Check a returning visitor from the original album without touching any live browser data.
  await p.evaluate(() => {
    localStorage.setItem(
      'sublica.ferry.v1',
      JSON.stringify({ weather: { skin: 1 }, collected: [true, true, false, false] }),
    )
  })
  await reload()
  assert.equal(await language(), 'en')
  await menuItem('[data-album]')
  assert.equal((await p.$$('.entry.signed')).length, 2)
  await close()

  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
  await reload()
  await p.tap('[data-stop="1"]')
  await near(1)
  await p.tap('.menu-toggle')
  const position = await x()
  await p.tap('[data-lang="zh-CN"]')
  assert.equal(await language(), 'zh-CN')
  assert.equal(await x(), position)
  assert.equal(await p.$eval('#enter span', (n) => n.textContent), '这封信改过吗？')
  assert.deepEqual(
    await p.$$eval('.directory .start', (nodes) => nodes.map((node) => node.textContent.trim())),
    ['贴张告示', '核对签名', '接通电台', '寄封信'],
  )
  await p.tap('.menu-toggle')
  await p.tap('#enter')
  await wait('.lab[open]')
  assert.equal(await p.$eval('#room-title', (n) => n.textContent), '开船，还是停船？')
  await p.tap('[data-run]')
  await wait('#result.negative')
  assert.equal(await p.$eval('#result strong', (n) => n.textContent), '签名对不上')
  await p.tap('[data-run]')
  await wait('#result.positive')
  assert.match(await p.$eval('#result', (n) => n.textContent), /签名有效/)
  await close()
  await reload()
  assert.equal(await language(), 'zh-CN')
  await verifyItem('lens')
  await menuItem('[data-album]')
  assert.equal((await p.$$('.entry.signed')).length, 2)
  await click('[data-card="1"]')
  await wait('a[download]')
  assert.equal(await p.$eval('a[download]', (n) => n.textContent), '保存明信片 ↓')
  await close()
  await openMenu()
  await chooseLanguage('en')
  await reload()
  assert.equal(await language(), 'en')
  await p.touchscreen.tap(215, 122)
  await checkJump()
  await p.touchscreen.tap(165, 745)
  await checkJump()
  const gestureOrigin = await p.$eval('.actor', (el) => {
    const rect = el.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  })
  const gesture = await p.touchscreen.touchStart(gestureOrigin.x, gestureOrigin.y)
  await gesture.move(gestureOrigin.x, gestureOrigin.y - 50)
  await gesture.end()
  await checkJump()
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await p.evaluate(() => localStorage.clear())
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [768, 1024],
    [811, 828],
    [844, 390],
    [1024, 700],
    [1280, 720],
  ]) {
    await p.setViewport({ width, height, isMobile: width < 800, hasTouch: width < 800 })
    await p.goto(base)
    await p.evaluate(() => localStorage.clear())
    await reload()
    await wait('.player')
    await checkImages()
    await assertWidth()
    const action = width < 800 ? (s) => p.tap(s) : click

    await action('.actor')
    await wait('.character')
    await checkLayout()
    if (width === 390) {
      await drag('[data-equip=radio]', '.socket', true)
      await verifyItem('radio')
      await action('[data-equip=mail]')
      await verifyItem('mail')
    }
    await assertWidth()
    await close()
    await hitItem(width < 800)
    await assertWidth()
    await close()
    await action('[data-stop="2"]')
    await near(2)
    await noRoom()
    await packBehind('right')
    await verifyItem('radio')
    await hitItem(width < 800)
    await close()
    const rect = await p.$eval('#enter', (e) => [
      e.getBoundingClientRect().left,
      e.getBoundingClientRect().right,
    ])
    assert(rect[0] >= 0 && rect[1] <= width)

    await titleVisible()
    await action('#enter')
    await wait('.tower[open]')
    await assertWidth()
    const box = await p.$eval('#channel', (e) => e.getBoundingClientRect().toJSON())
    const tx = box.left + 19 + (box.width - 38) * 0.75,
      ty = box.top + box.height / 2
    if (width < 800) await p.touchscreen.tap(tx, ty)
    else await p.mouse.click(tx, ty)
    await wait('[data-phase=send]')
    await assertWidth()
    await action('[data-send="stars"]')
    await wait('[data-phase=reply]')
    await assertWidth()
    if (width <= 390) {
      assert(
        await p.$eval('.reply .messages', (row) => {
          const [back, stamp] = [...row.children].map((button) => button.getBoundingClientRect())
          return (
            back.top === stamp.top && back.right < stamp.left && back.height >= 44 && stamp.height >= 44
          )
        }),
        'Keep both radio actions on one row with room to tap',
      )
      assert(
        await p.$eval('.directory', (directory) =>
          [...directory.querySelectorAll('.description p')].every(
            (p) => p.clientHeight <= 2 * parseFloat(getComputedStyle(p).lineHeight) + 1,
          ),
        ),
        'Project descriptions should fit in two lines on phones',
      )
    }
    await action('[data-return]')
    await wait('.meteors i')
    await titleVisible()
    await noRoom()

    if (width === 390) {
      const bridgeX = await p.$eval('.stage', (e) => e.getBoundingClientRect().left + e.clientWidth / 2)
      await p.touchscreen.tap(bridgeX, Math.floor(height * 0.67))
      await p.waitForSelector('.invite[aria-hidden=true]')
      await noRoom()
    }
    await action('.menu-toggle')
    await action('.how')
    await wait('.help')
    if (width <= 390)
      assert(
        await p.$eval('.help', (el) => el.scrollHeight <= el.clientHeight + 1),
        'The full help panel should fit on phones',
      )
    await close()
    await action('.menu-toggle')
    await action('.season-btn')
    await wait('.weather')
    await assertWidth()
    await close()
    await action('.menu-toggle')
    await action('[data-album]')
    await wait('.album')
    await assertWidth()
    await action('[data-visit="1"]')
    await wait('.lab[open]')
    await assertWidth()
    await action('[data-run]')
    await wait('#result.negative')
    await close()

    if (width === 320 || width === 390 || width === 1280) {
      await action('.menu-toggle')
      await action('.menu a[href="#projects"]')
      await p.waitForFunction(
        () => document.querySelector('.directory').getBoundingClientRect().top <= 1,
      )
      await assertWidth()
      assert.deepEqual(await p.$$eval('.directory h3', (nodes) => nodes.map((n) => n.textContent)), [
        'Orditela',
        'Pactium',
        'Cordinary',
        'BadTower.js',
      ])
      const labs = ['Who can post?', 'One word changed', 'Radio link', 'Can a letter wait?']
      for (const [i, name] of labs.entries()) {
        const trigger = '[data-lab="' + i + '"]'
        await action(trigger + ' canvas')
        await wait('.lab[open]')
        assert.equal(await p.$eval('#room-title', (n) => n.textContent), name)
        await close()
        if (width === 1280) {
          await p.hover(trigger)
          await wait(trigger + ' .cube')
          await p.focus(trigger)
          await p.keyboard.press('Enter')
          await wait('.lab[open]')
          assert.equal(await p.$eval('#room-title', (n) => n.textContent), name)
          await close()
        }
      }
      await action('.end .brand')
      await p.waitForFunction(() => scrollY === 0)
      await titleVisible()
    }
  }

  await p.setViewport({ width: 811, height: 828 })
  await p.goto(base)
  await click('[data-lab="2"]')
  await tuning()
  await click('[data-send="lights"]')
  await wait('[data-phase=reply]')
  await click('[data-collect]')
  await wait('[data-card="2"]')
  await close()
  await p.setViewport({ width: 1280, height: 720 })
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await wait('.player')
  await checkImages()
  await click('[data-stop="1"]')
  await near(1)
  await click('#enter')
  await wait('.lab[open]')
  await click('[data-run]')
  await wait('#result.negative')
  await click('[data-run]')
  await wait('#result.positive')
  await close()
  await p.evaluateOnNewDocument(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage unavailable')
      },
    }),
  )
  await p.goto(base)
  await wait('.player')
  await menuItem('[data-album]')
  await wait('.album')
  assert.match(await p.$eval('dialog footer', (n) => n.textContent), /this session only/)
  await close()
  await openMenu()
  await chooseLanguage('zh-CN')
  await click('[data-album]')
  await wait('.album')
  assert.match(await p.$eval('dialog footer', (n) => n.textContent), /刷新或关闭页面后，进度会清空/)
  assert.deepEqual(errors, [])
  console.log(
    'Browser checks passed for language switching, saved preferences, inline loadout, expressions, shortcuts, mouse and touch drag, equipment changes, inventory and character targets, persistent title, signal matching, both replies, free exploration, proximity, retargeting, manual entry, labs, album, weather, postcard, mobile layouts, project islands, keyboard and file export.',
  )
} catch (e) {
  console.error(errors, await pInfo())
  throw e
} finally {
  await browser.close()
  server.close()
}
async function pInfo() {
  const p = (await browser.pages()).at(-1)
  return p.evaluate(() => [
    innerWidth,
    document.querySelector('.near')?.dataset.stop,
    document.querySelector('dialog')?.className,
    document.querySelector('.player')?.style.transform,
  ])
}
