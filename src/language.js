import en from './locales/en.js'
import zh from './locales/zh-CN.js'

export const languages = [en, zh]
export let ui = en

export function setLanguage(code) {
  ui = languages.find(({ lang }) => lang === code) ?? en
}
