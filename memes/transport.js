// GitHub Pages serves the game files. Room and profile requests go to the studio Worker.
export const isPages = location.origin === 'https://ramborngames.github.io';
export const studioOrigin = 'https://ramseyfireborngames.com';
const sessionKey = 'meme-social:profile-session:v1';
let profileSession = '';
if (isPages) {
  try {
    profileSession = sessionStorage.getItem(sessionKey) || '';
  } catch {
    /* This tab can still sign in. */
  }
}

export async function apiFetch(path, options = {}) {
  if (!path.startsWith('/memes/api/')) throw new Error('Unknown game API path.');
  if (!isPages) return fetch(path, options);
  const headers = new Headers(options.headers);
  const sentSession = profileSession;
  if (sentSession) headers.set('X-Meme-Session', sentSession);
  const response = await fetch(studioOrigin + path, {
    ...options,
    headers,
    mode: 'cors',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  });
  // A delayed response from an expired session must not clear a freshly restored sign-in.
  if (profileSession !== sentSession) return response;
  const next = response.headers.get('X-Meme-Session');
  if (next === 'signed-out' || (next && /^[a-f0-9]{32}\.[a-f0-9]{48}$/.test(next))) {
    profileSession = next === 'signed-out' ? '' : next;
    try {
      if (profileSession) sessionStorage.setItem(sessionKey, profileSession);
      else sessionStorage.removeItem(sessionKey);
    } catch {
      /* Keep the session only in memory when storage is unavailable. */
    }
  }
  return response;
}
