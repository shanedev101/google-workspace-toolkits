/** The mark: a window with its side pane filled in, flat colours only. */
export const COLOURS = { NAVY: '#2e4256', FOG: '#f1f3f5', SILVER: '#9fb3c4', INK: '#131b23', LINE: '#d3dae1' };

/** In: { tile: '#2e4256', ink: '#f1f3f5' }. Out: a 128x128 SVG string. */
export function mark({ tile = COLOURS.NAVY, ink = COLOURS.FOG, round = 28 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <rect width="128" height="128" rx="${round}" fill="${tile}"/>
  <rect x="25" y="31" width="78" height="66" rx="12" fill="none" stroke="${ink}" stroke-width="10"/>
  <path d="M67 31h24a12 12 0 0 1 12 12v42a12 12 0 0 1-12 12H67z" fill="${ink}"/>
  <path d="M41 53h11M41 74h11" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
</svg>`;
}

export const svgUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
