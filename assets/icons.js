// รูปสัญลักษณ์แบบเวกเตอร์ ใช้สีตามข้อความรอบข้าง
const iconPaths = {
  search: '<circle cx="10.75" cy="10.75" r="7.45"/><path d="m16.25 16.25 5 5"/>',
  heart: '<path d="M20.6 4.9a5.6 5.6 0 0 0-7.9 0l-.7.75-.7-.75a5.59 5.59 0 0 0-7.9 7.9l.7.75L12 21l7.9-7.45.7-.75a5.6 5.6 0 0 0 0-7.9Z"/>',
  bag: '<path d="M6.1 6.9h11.8a1.8 1.8 0 0 1 1.8 1.7L20.6 19a2.15 2.15 0 0 1-2.1 2.4h-13A2.15 2.15 0 0 1 3.4 19l.9-10.4a1.8 1.8 0 0 1 1.8-1.7Z"/><path d="M8.1 9.7V6.3a3.9 3.9 0 0 1 7.8 0v3.4"/>',
  addbag: '<path d="M6 7h12q1.5 0 1.6 1.6l1 10.4a2 2 0 0 1-2 2.3H5.4a2 2 0 0 1-2-2.3l1-10.4Q4.5 7 6 7ZM8.5 7V5.5a3.5 3.5 0 0 1 7 0V7M12 11v6m-3-3h6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h13"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  remove: '<path d="M3 6h18m-16 0 1 13.4Q6.2 21 8 21h8q1.8 0 2-1.6L19 6M9 6V3h6v3m-5 4v7m4-7v7"/>',
  truck: '<path d="M3 17H1.5V5H15v12H7.5M15 9h4l3 4v4h-1.2m-4.6 0H15"/><circle cx="5.4" cy="17.7" r="2.2"/><circle cx="18.5" cy="17.7" r="2.2"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5m0 8v5h-5M8 21H3v-5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  shirt: '<path d="M8.5 3 3 5 1 10l4 2 1-2v11h12V10l1 2 4-2-2-5-5.5-2a3.5 3.5 0 0 1-7 0ZM12 7v14m1-11h1m-1 4h1"/>',
  wood: '<path d="M2 9h20c0 6-5 10-10 10S2 15 2 9Zm7 10v1h6v-1m-9-6s2 3 5 3M3 9c0-1 4-2 9-2s9 1 9 2"/>',
  weave: '<path d="M2 10h20l-2 10H4Zm4 0c1-10 11-10 12 0M3 14h18M4 17h16M8 10l1 10m7-10-1 10m-3-10v10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
};
function icon(name, size = 22) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
}
