export function stamp(i) {
  const title = ['AUTHORIZED', 'SIGNATURE', 'PROTOCOL', 'IN TRANSIT'][i]
  const waves = Array.from(
    { length: 4 },
    (_, j) => '<path d="M2 ' + (44 + j * 11) + 'q19 -11 42 0t43 0 43 0"/>',
  ).join('')
  return (
    '<svg class="seal" viewBox="0 0 246 124" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true">' +
    waves +
    '<circle cx="185" cy="62" r="59"/><circle cx="185" cy="62" r="53" stroke-width="1"/><circle cx="185" cy="62" r="34"/><path id="seal' +
    i +
    '" d="M141 62a44 44 0 1 1 88 0" stroke="none"/><path d="M129 49H241M129 75H241"/><g font-family="Menlo, monospace" font-weight="bold" text-anchor="middle" stroke="none" fill="currentColor"><text font-size="12" letter-spacing="2"><textPath href="#seal' +
    i +
    '" startOffset="50%">SUBLICA</textPath></text><text x="185" y="67" font-size="14">' +
    title +
    '</text><text x="185" y="108" font-size="11" letter-spacing="1.5">0' +
    (i + 1) +
    ' / 04</text></g></svg>'
  )
}
