import { ui } from './language.js'
import candy from './art/candy.svg'
import stars from './art/stars.svg'
import moss from './art/moss.svg'
import jade from './art/jade.svg'

export const org = 'https://github.com/Sublica'
export const skins = [candy, stars, moss, jade].map((data) => 'data:image/svg+xml;base64,' + data)
export const projects = [
  { name: 'Orditela', gear: 'key', doc: 'capabilities.md' },
  { name: 'Pactium', gear: 'lens', doc: 'README.md' },
  { name: 'Cordinary', gear: 'radio', doc: 'README.md', room: 'radio' },
  { name: 'BadTower.js', gear: 'lantern', doc: 'README.md' },
]
export const stops = [17, 39, 61, 83]
export const arrow =
  '<svg viewBox="0 0 16 16" class="arrow" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10"/></svg>'
export function link(i, doc = false) {
  const p = projects[i]
  const url = org + '/' + p.name + (doc ? '/blob/HEAD/docs/' + p.doc : '')
  const label = doc ? ui.docs : ui.source
  return (
    '<a target="_blank" rel="noopener" class="link" aria-label="' +
    p.name +
    ' ' +
    label +
    '" href="' +
    url +
    '">' +
    label +
    arrow +
    '</a>'
  )
}
