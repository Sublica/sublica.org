import { ui } from '../language.js'
import { skins } from '../projects.js'
export function diagram(test, broken, ran) {
  const [a, b, c] = ui.stations[test].labels,
    stopped = broken && ran
  const paths = (d, color, w = 1) =>
    '<path d="' + d + '" stroke="' + color + '" stroke-width="' + w + '" fill="none"/>'
  const green = '#c8f66d',
    gray = '#829386',
    orange = '#ff9168',
    black = '#111714'
  const relay = stopped ? orange : green
  broken = stopped
  const line = (x1, x2, color) =>
    '<path stroke-dasharray="3 4" d="M' +
    x1 +
    ' 75H' +
    x2 +
    '" stroke="' +
    color +
    '" stroke-width="1.6"/>'
  const terminal = (x, c, visible) =>
    '<g transform="translate(' +
    x +
    ' 47)" fill="' +
    c +
    '"><rect x="0" y="0" width="60" height="47" rx="3"/><rect x="4" y="4" width="52" height="35" rx="2" fill="' +
    black +
    '"/><path d="M22 45H38V51H47V54H13V51H22Z"/><circle cx="55" cy="43" r="1.35" fill="' +
    black +
    '"/>' +
    (visible
      ? '<image href="' + skins[0] + '" width="29" height="29" x="15" y="7"/>'
      : paths('M17 15L24 21 17 27M29 27H42', c, 2.6)) +
    '</g>'
  const slot = Array.from(
    { length: 3 },
    (_, i) =>
      '<g transform="translate(164 ' +
      (40 + 22 * i) +
      ')"><rect width="72" height="19" rx="2" fill="none" stroke="' +
      relay +
      '" stroke-width="2"/><path d="M7 6H10V13H7ZM13 6H16V13H13ZM19 6H22V13H19Z" fill="' +
      relay +
      '"/><circle cx="62" cy="9" r="3" fill="' +
      (ran && i === 0 ? relay : gray) +
      '"/></g>',
  ).join('')
  const px = ran ? (stopped ? 200 : 350) : 50
  return (
    '<svg viewBox="0 0 400 142" class="wires" aria-hidden="true">' +
    line(80, 163, green) +
    line(237, 320, broken ? gray : green) +
    terminal(20, green, !ran) +
    slot +
    terminal(320, broken ? gray : green, ran && !stopped) +
    (broken
      ? '<circle cx="278" cy="75" r="10" fill="#241d19" stroke="' +
        orange +
        '"/>' +
        paths('M274 71l8 8m0-8-8 8', orange, 2)
      : '') +
    '<g fill="' +
    green +
    '" transform="translate(' +
    px +
    ' 12)"><g class="parcel"><path d="M-7 0H7V14H-7Z" fill="#e0f682"/><path d="M1 14V11H4V7H7V14Z" fill="#9edc57"/><path d="M-5 6V2H1V4H-3V6Z" fill="#fffed1"/><path d="M-4 18h8l-4 4z"/></g></g>' +
    [a, b, c]
      .map(
        (name, k) =>
          '<text x="' +
          (50 + k * 150) +
          '" y="126" fill="' +
          (broken && k === 2 ? gray : '#f3f5ed') +
          '" text-anchor="middle" font-size="11">' +
          name +
          '</text>',
      )
      .join('') +
    '</svg>'
  )
}
