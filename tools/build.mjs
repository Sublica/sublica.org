import { languages } from '../src/language.js'
import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
import { makeProof } from './proof.mjs'
const read = (name) => readFile(name, 'utf8')
const proofs = Object.fromEntries(languages.map(({ lang, notice }) => [lang, makeProof(notice)]))
const { outputFiles } = await build({
  entryPoints: ['src/main.js'],
  platform: 'browser',
  bundle: true,
  write: false,
  outdir: 'dist',
  format: 'iife',
  target: 'es2022',
  minify: true,
  loader: { '.svg': 'base64' },
  define: { __DEMO_PROOFS__: JSON.stringify(proofs) },
})
const page = (await read('src/index.html'))
  .replace(/{{(title|description|share|image|skip)}}/g, (_, key) => languages[0][key])
  .replace('/* site */', () => outputFiles[0].text.replaceAll('</script', '<\\/script'))
  .replace('/* styles */', () => outputFiles[1].text)
  .replace(
    'APPLE_ICON_URL',
    'data:image/png;base64,' + (await readFile('public/apple-touch-icon.png')).toString('base64'),
  )
  .replace(
    'FAVICON_URL',
    'data:image/svg+xml;base64,' + (await readFile('public/favicon.svg')).toString('base64'),
  )
await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
await writeFile('dist/index.html', page)
console.log('Built Sublica (' + Buffer.byteLength(page) + ' bytes)')
