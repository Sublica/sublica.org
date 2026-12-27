export const palette = {
  '#': '10281c',
  w: 'fffed1',
  l: 'e0f682',
  g: '9edc57',
  m: '73c950',
  s: '3aac61',
  o: 'f09d3b',
  y: 'ffcc72',
  r: 'e54a2b',
  b: '663018',
  d: 'a73422',
  f: 'fffef0',
  B: 'a65323',
}
export function sprite(rows, colors = palette) {
  const shapes = {}
  if (rows.some((row) => row.length !== rows[0].length)) throw new Error('Uneven pixel rows')
  for (const [y, row] of rows.entries()) {
    for (let x = 0; x < row.length;) {
      const key = row[x]
      if (key !== '.' && !colors[key]) throw new Error('Unknown pixel color')
      let end = x + 1
      while (row[end] === key) end++
      if (key !== '.')
        shapes[key] = (shapes[key] || '') + 'M' + x + ' ' + y + 'h' + (end - x) + 'v1H' + x + 'z'
      x = end
    }
  }
  const paths = Object.entries(shapes)
    .map(([key, d]) => '<path fill="#' + colors[key] + '" d="' + d + '"/>')
    .join('')
  return (
    'data:image/svg+xml;base64,' +
    btoa(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
        rows[0].length +
        ' ' +
        rows.length +
        '" shape-rendering="crispEdges">' +
        paths +
        '</svg>',
    )
  )
}
