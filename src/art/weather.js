export const daySkies = [
  ['#8ccecb', '#a7dbd2', '#bbdfd5', '#d6e9d8', '#f6e9d1', '#ffe8c9', '#fff2cc', '#fff8db'],
  null,
  ['#90bcbb', '#afcac3', '#c5d6be', '#d7dcba', '#efddae', '#ffdc9d', '#ffecb7', '#fff1c8'],
  ['#85b1d4', '#97bed8', '#afcfe1', '#c4dfea', '#d4e7ec', '#e9f1f0', '#eff4ef', '#fffce2'],
]
export const palettes = [
  {
    '#9aceb3': '#accbbb',
    '#71b9a2': '#91bfac',
    '#3c9484': '#589e86',
    '#71a943': '#8bb956',
    '#c7ee69': '#e5f67e',
  },
  {},
  {
    '#9aceb3': '#c6b478',
    '#b3dab8': '#e3c084',
    '#71b9a2': '#c78e56',
    '#3c9484': '#ad6032',
    '#246b62': '#733e2f',
    '#71a943': '#da732a',
    '#c7ee69': '#ffce67',
    '#336646': '#8e4c23',
    '#113c35': '#41282a',
    '#63b9a1': '#859e7d',
    '#4da48f': '#638d79',
  },
  {
    '#9aceb3': '#aecbd5',
    '#b3dab8': '#eef7ee',
    '#71b9a2': '#8eaebe',
    '#3c9484': '#567e94',
    '#246b62': '#355669',
    '#337663': '#38647a',
    '#71a943': '#b8dce2',
    '#c7ee69': '#ffffff',
    '#336646': '#60899a',
    '#113c35': '#1b3946',
    '#63b9a1': '#92cbd0',
    '#4da48f': '#67a6b1',
  },
]
export const nightPalettes = [
  { '#336078': '#585778', '#7d9096': '#9d7385' },
  {},
  {
    '#336078': '#7c5264',
    '#7d9096': '#c38462',
    '#225062': '#493745',
    '#153648': '#442130',
    '#357457': '#b86a3d',
    '#a4dd6c': '#e79851',
  },
  {
    '#336078': '#4f6d9a',
    '#365770': '#6e91ac',
    '#41627a': '#ccdee2',
    '#224962': '#375c79',
    '#357457': '#6996b8',
    '#a4dd6c': '#deeff9',
  },
]
export function particles(el, { season, wet, night }) {
  const type = wet
    ? season === 3
      ? 'snow'
      : 'rain'
    : ['petals', night ? 'fireflies' : 'sunlit', 'leaves', 'sunlit'][season]
  el.className = 'air ' + type
  const total = { rain: 55, snow: 40, fireflies: 13, leaves: 14, petals: 18, sunlit: 6 }[type]
  el.replaceChildren()
  for (let n = 0; n < total; n++) {
    const f = document.createElement('i')
    f.style.left = ((n * 37.1) % 100) + '%'
    f.style.animationDelay = -((n * 1.47) % 9) + 's'
    f.style.setProperty('--time', (((n * 13) % 5) * 0.22 + 1).toFixed(2))
    f.style.setProperty('--y', ((n * 13) % 21) + 58 + '%')
    el.append(f)
  }
}
