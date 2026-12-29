import { setLanguage, ui } from './language.js'
import { gear } from './art/gear.js'
const storageKey = 'sublica.ferry.v1'
export let persistent = true
export const state = {
  form: 'courier',
  equipment: 'mail',
  autoEquip: true,
  collected: [false, false, false, false],
  weather: {},
}
try {
  const data = JSON.parse(localStorage.getItem(storageKey))
  setLanguage(data?.language)
  if (['cube', 'sprout', 'courier'].includes(data?.form)) state.form = data.form
  if (typeof data?.equipment === 'string' && Object.hasOwn(gear, data.equipment))
    state.equipment = data.equipment
  if (typeof data?.autoEquip === 'boolean') state.autoEquip = data.autoEquip
  if (data?.collected) state.collected = state.collected.map((_, i) => data.collected[i] === true)
  for (const k of ['night', 'wet'])
    if (typeof data?.weather?.[k] === 'boolean') state.weather[k] = data.weather[k]
  for (const k of ['season', 'skin'])
    if ([0, 1, 2, 3].includes(data?.weather?.[k])) state.weather[k] = data.weather[k]
} catch {
  persistent = false
}
export function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...state, language: ui.lang }))
    persistent = true
  } catch {
    persistent = false
  }
}
export const count = () => state.collected.filter(Boolean).length
