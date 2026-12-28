const paths={
  moon:'<path d="M21 13.7A9 9 0 0 1 10.3 3a9.1 9.1 0 1 0 10.7 10.7Z"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 1.5a10.75 10.75 0 0 0-3.4 20.95c.55.1.73-.24.73-.52v-2c-3.02.65-3.65-1.28-3.65-1.28-.49-1.26-1.21-1.6-1.21-1.6-.97-.66.08-.65.08-.65 1.07.08 1.64 1.1 1.64 1.1.96 1.66 2.54 1.18 3.17.9.1-.7.38-1.18.69-1.45-2.4-.28-4.93-1.2-4.93-5.35 0-1.18.43-2.14 1.11-2.9-.1-.28-.47-1.38.11-2.86 0 0 .91-.29 2.96 1.1a10.2 10.2 0 0 1 5.4 0c2.05-1.39 2.95-1.1 2.95-1.1.6 1.48.23 2.58.12 2.86a4.16 4.16 0 0 1 1.12 2.9c0 4.16-2.54 5.07-4.95 5.34.39.34.74 1 .74 2v2.99c0 .29.2.62.74.52A10.75 10.75 0 0 0 12 1.5Z"/>',
  trophy:'<path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3v2a5 5 0 005 5m9-7h4v2a5 5 0 01-5 5m-4 2v5m-5 2h10m-8 0v-2h6v2"/>',
  scholarship:'<path d="M2 9l10-5 10 5-10 5-10-5ZM6 11v6q6 5 12 0v-6m4-2v7"/>',
  external:'<path d="M14 4h6v6M20 4 10 14M10 5H5v14h14v-5"/>',
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.1m0 11H7"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
  file:'<path d="M14 3H5v18h14V8z M14 3v5h5 M8 12h8 M8 16h6"/>',
  right:'<path d="m9 5 7 7-7 7"/>', left:'<path d="m15 5-7 7 7 7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', menu:'<path d="M3 8h18M3 16h18"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  compare:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>',
  plus:'<path d="M4 12h16M12 4v16"/>', minus:'<path d="M4 12h16"/>',
  cloud:'<path d="M6 18a5 5 0 0 1-1-9.9 7 7 0 0 1 13.4 1.2A4.4 4.4 0 0 1 18 18Z"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  home:'<path d="M3 10 12 3l9 7v10h-6v-7H9v7H3Z"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  star:'<path d="m12 2 3 6.5 7 .9-5.2 4.9 1.5 7L12 18l-6.3 3.3 1.5-7L2 9.4l7-.9Z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 6 9 7 9-7"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="M8 14 5 22l5-2 2-5 2 5 5 2-3-8"/>',
  layers:'<path d="m2 7 10-5 10 5-10 5Z M2 12l10 5 10-5M2 17l10 5 10-5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z"/>',
  check:'<path d="m4 12 5 5L20 6"/>', replay:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  play:'<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
  sound:'<path d="M4 10v4M8 6v12M12 3v18m4-15v12m4-8v4"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  book:'<path d="M12 6C8 4 6 4 2 4v15c4 0 6 0 10 2 4-2 6-2 10-2V4c-4 0-6 0-10 2Zm0 0v15"/>',
  pdf:'<path d="M5 3h10l4 4v14H5zM15 3v5h4"/><path d="M3 12h14v6H3z" fill="currentColor"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
}
export const icon=(name)=>`<svg class="icon" data-icon="${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
export const contactLinks=({emails,github})=>emails.map(address=>`<a href="mailto:${address}">${icon('mail')}<span>${address}</span></a>`).join('')+`<a href="${github}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>${github.slice(8)}</span></a>`
export const no=i=>String(i+1).padStart(2,'0')
export const $=(s,root=document)=>root.querySelector(s)
export const $$=(s,root=document)=>[...root.querySelectorAll(s)]

const forceReduced=typeof location!=='undefined' && new URLSearchParams(location.search).get('motion')==='reduce'
export const motion=typeof matchMedia==='function'?matchMedia(forceReduced?'all':'(prefers-reduced-motion: reduce)'):{matches:true}
export const touch=typeof matchMedia==='function'?matchMedia('(pointer: coarse)'):{matches:false}
if(forceReduced)document.documentElement.classList.add('reduced')
