const paths = {
  play: '<path d="m8 5 11 7-11 7z"/>',
  bolt: '<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13m0-13c-10 0-6-10-2-5l2 5c10 0 6-10 2-5z"/>',
  store:
    '<path d="m4 3-2 6a3 3 0 0 0 5 2 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5-2l-2-6zM4 12v9h16v-9M9 21v-6h6v6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.5.8-2 1.2-2 2.7m0 3h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  users:
    '<circle cx="9" cy="8" r="3.4"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m2 2c3 1 4 3 4 6"/>',
  trophy:
    '<path d="M7 3h10v6a5 5 0 0 1-10 0zm-1 2H3v2c0 3 2 5 5 5m10-7h3v2c0 3-2 5-5 5m-4 2v5m-5 2h10"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M12 10v4l3 2M9 2h6m-3 0v4m5 1 2-2"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  settings:
    '<path d="M4 7h3m5 0h8M4 17h9m5 0h2"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.1m9 0h.1m-4.5 5h.1M7 17h.1m9-.1h.1" stroke-width="3.3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  image:
    '<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 19 6-6 4 4 4-4 5 5"/>',
  heart: '<path d="M12 21C5 16 1 12 2 7c1-5 8-6 10 0 2-6 9-5 10 0 1 5-3 9-10 14Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  download: '<path d="M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
  'thumb-up': '<path d="M2 10h4v11H2zm4 1 6-9q4 0 2 8h6q3 0 1 5l-2 6H6z"/>',
  'thumb-down': '<path d="M2 3h4v11H2zm4 10 6 9q4 0 2-8h6q3 0 1-5l-2-6H6z"/>',
  meh: '<circle cx="12" cy="12" r="9"/><path d="M8 9h.01m8 0h.01m-8 6h8"/>',
  send: '<path d="M2 10 22 2l-7 20-4-9zM11 13 22 2"/>',
  leave: '<path d="M10 3H3v18h7m-2-9h13m-5-5 5 5-5 5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  key: '<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-4-4 3-3m-6 0 3-3"/>',
  chat: '<path d="M3 3h18v14H9l-6 5z"/>',
  refresh: '<path d="M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6m-5 5a8 8 0 0 0 14 4l3-3m0 6v-6h-6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  controller:
    '<path d="M8 6h8c3 0 4 1 5 5l1 5c1 5-3 5-5 2l-2-2H9l-2 2c-2 3-6 3-5-2l1-5c1-4 2-5 5-5Z"/><path d="M7 9v5m-2.5-2.5h5M15 10h.1m3 3h.1"/>',
  spark: '<path d="m12 2 2 7 8 3-8 2-2 8-3-8-7-2 7-3z"/>',
};
export function icon(name, size = 20) {
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.spark}</svg>`;
}
const faces = {
  smile:
    '<ellipse cx="10" cy="11" rx="1.5" ry="3"/><ellipse cx="20" cy="11" rx="1.5" ry="3"/><path d="M7 20q8 9 16-1"/>',
  cat: '<path d="m3 15 2-11 8 5h5l8-5 1 13M7 17l4 1m8 0 4-1m-11 6q3 3 6 0"/>',
  ghost: '<path d="M4 25V13a11 11 0 0 1 22 0v12l-5-3-5 4-6-4z"/><path d="M11 13v3m8-3v3"/>',
  star: '<path d="m15 3 4 7 8 2-6 6v9l-7-5-8 4 2-9-6-6 9-1z"/>',
  frog: '<circle cx="8" cy="9" r="4"/><circle cx="22" cy="9" r="4"/><path d="M3 18q12 12 24 0M8 9v.1m14-.1v.1"/>',
  alien: '<path d="M3 9q12-13 24 0c1 11-8 18-12 18S2 20 3 9Z"/><path d="m6 13 6 3m12-3-6 3m-5 6h4"/>',
};
export const avatarIds = Object.keys(faces);
export function avatar(id) {
  const safe = avatarIds.includes(id) ? id : 'smile';
  return `<span aria-hidden="true" class="avatar av-${safe}"><svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${faces[safe]}</svg></span>`;
}
export function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
}
