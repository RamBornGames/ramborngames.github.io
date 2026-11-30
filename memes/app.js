import { apiFetch } from './transport.js';
import { avatar, avatarIds, esc, icon } from './ui.js';
import { createGameView, modes, modePicker, roomChoice } from './game.js?v=10';
import { catalogVersion } from './catalog.js?v=10';
import { keepRecap, recapCursor, setupLibrary } from './library.js?v=10';
import { setupTemplateGallery } from './template-gallery.js?v=10';
import { setupAccount } from './account.js?v=10';
import { setupFeedback } from './feedback.js?v=11';
import { loadReportRelease, setReportApp, setReportRoom, startReportAction } from './report-context.js';

const $ = (selector) => document.querySelector(selector);
const panel = $('#panel');
const nameInput = $('#nickname');
const roomCode = /^[A-HJ-NP-Z2-9]{6}$/;
const api = '/memes/api';
const prefsKey = 'meme-social:guest:v1';
const seatKey = 'meme-social:seat:v1';
const giftKey = 'meme-social:gift-hidden';
function read(storage, key) {
  try {
    return JSON.parse(window[storage].getItem(key));
  } catch {
    return null;
  }
}
function write(storage, key, value) {
  try {
    if (value === null) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(value));
  } catch {
    /* Browsing without saved preferences is supported. */
  }
}
const pick = (items) => items[Math.floor(Math.random() * items.length)];
function randomName() {
  return (
    pick(['Cosmic', 'Sleepy', 'Disco', 'Neon', 'Spicy', 'Tiny', 'Lucky', 'Snazzy', 'Snack']) +
    pick(['Toast', 'Pigeon', 'Gecko', 'Noodle', 'Waffle', 'Moth', 'Goose', 'Beans', 'Pickle'])
  );
}
const saved = read('localStorage', prefsKey);
let guest = {
  name: saved?.name || randomName(),
  avatar: avatarIds.includes(saved?.avatar) ? saved.avatar : 'smile',
};
write('localStorage', prefsKey, guest);
let profile = null;
let seat = null;
let game = null;
let state = null;
let pendingEntry = false;
let pollTimer = 0;
let revision = 0;
let errorCount = 0;
let mutating = false;
let opener;
let profileSyncNeeded = false;
let entryAttempt = null;
let library;

loadReportRelease();

for (const node of document.querySelectorAll('i[data-icon]')) node.outerHTML = icon(node.dataset.icon);
function toast(message) {
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = message;
  const dialog = document.querySelector('dialog[open]');
  if (dialog) {
    item.classList.add('modal-toast');
    item.setAttribute('role', 'status');
    dialog.append(item);
  } else $('#toasts').append(item);
  setTimeout(() => item.remove(), 4200);
}
function identity() {
  setReportApp(catalogVersion, Boolean(profile));
  const name = profile?.name || guest.name;
  $('#display-name').textContent = [profile?.badge, name].filter(Boolean).join(' ');
  $('#identity-status').textContent = profile ? profile.tier || 'Club player' : 'Guest player';
  $('#change-avatar').innerHTML = avatar(guest.avatar);
  $('#sign-label').textContent = profile ? 'Profile' : 'Sign in';
  $('#gift-strip').hidden = Boolean(read('sessionStorage', giftKey)) || profile?.giftReady === false;
  nameInput.disabled = !!profile;
  $('[data-action=shuffle]').disabled = !!profile;
  if (document.activeElement !== nameInput) nameInput.value = name;
}
nameInput.addEventListener('input', () => {
  guest.name = nameInput.value.trim();
  $('#display-name').textContent = guest.name || 'Guest player';
  write('localStorage', prefsKey, guest);
});
nameInput.addEventListener('blur', () => {
  if (!guest.name) guest.name = randomName();
  write('localStorage', prefsKey, guest);
  nameInput.value = profile?.name || guest.name;
  identity();
});
identity();
const account = setupAccount({
  dialog: $('#account-dialog'),
  notify: toast,
  openLibrary: () => library.open(),
  onChange(value) {
    const signature = (value) => JSON.stringify([value?.name, value?.cosmetic, Boolean(value)]);
    const changed = signature(profile) !== signature(value);
    profile = value;
    identity();
    library?.render();
    if (seat && changed) {
      profileSyncNeeded = true;
      schedule(0);
    }
  },
});
library = setupLibrary({ panel, openPanel, account, request, notify: toast });
const templates = setupTemplateGallery({ panel, openPanel, notify: toast });
const feedback = setupFeedback({ panel, openPanel });
if (read('sessionStorage', giftKey)) $('#gift-strip').hidden = true;

function openPanel(title, content) {
  if (!panel.open) opener = document.activeElement;
  panel.innerHTML = `<div class="panel-title"><h2 id="panel-title">${esc(title)}</h2><button class="icon-btn" data-action="close" aria-label="Close">${icon('x')}</button></div>${content}<p class="panel-error" role="alert"></p>`;
  panel.setAttribute('aria-labelledby', 'panel-title');
  if (!panel.open) panel.showModal();
}
panel.addEventListener('close', () => {
  if (!panel.open && opener?.isConnected) opener.focus();
});
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const box = panel.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    panel.close();
});
function roomPanel(code = '') {
  const joinForm = `<form class="panel-form" id="join-form"><label for="join-code">Room code</label><input id="join-code" name="code" placeholder="ABC234" autocapitalize="characters" autocomplete="off" spellcheck="false" required maxlength="6" minlength="6" value="${esc(code)}"><button class="btn lime" type="submit">${icon('key')} Join room</button></form>`;
  if (code) return openPanel('Join a room', joinForm);
  openPanel(
    'Host or join',
    `<details class="room-code-join"><summary>Join with a room code</summary>${joinForm}</details>
    <form id="create-form"><fieldset class="room-options"><legend>Room visibility</legend><div>
    ${roomChoice('visibility', 'private', 'Private', 'Join by invite link or room code.', true)}
    ${roomChoice('visibility', 'public', 'Public', 'Open to Quick play and Browse lobbies.', false)}
    </div></fieldset>${modePicker('classic')}
    <button class="btn purple full" type="submit">${icon('plus')} Create a room</button></form>`,
  );
}
async function request(path, options = {}) {
  const headers = {};
  if (options.token) headers.Authorization = 'Bearer ' + options.token;
  if (options.body) headers['Content-Type'] = 'application/json';
  if (path.startsWith('/rooms/') || path === '/quick' || (path === '/rooms' && options.body))
    path += '?recap=' + encodeURIComponent(recapCursor());
  let response;
  try {
    response = await apiFetch(api + path, {
      headers,
      method: options.body ? 'POST' : 'GET',
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error('Connection interrupted. Check your connection and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error)
    throw Object.assign(new Error(data.error || 'The game service is temporarily unavailable.'), {
      status: response.status,
    });
  keepRecap(data.recap);
  return data;
}
function publicList() {
  openPanel(
    'Public lobbies',
    `<div class="room-list" aria-live="polite"><p class="room-list-status">Finding open rooms…</p></div><button class="btn lime full" data-action="quick">${icon('bolt')} Quick play</button><button class="text-btn" data-action="browse">${icon('refresh', 16)} Refresh list</button>`,
  );
  const list = panel.querySelector('.room-list');
  request('/rooms')
    .then(({ rooms }) => {
      if (!list.isConnected) return;
      list.innerHTML = rooms.length
        ? rooms
            .map(
              (room) =>
                `<div class="public-room"><div><strong>${esc(room.name)}</strong><small>${esc(modes[room.mode]?.name || room.mode)} · ${esc(room.count)} / ${esc(room.max)} players</small></div><button class="btn" data-room="${esc(room.code)}">Join</button></div>`,
            )
            .join('')
        : '<p class="room-list-status">No open lobbies yet. Choose Quick play to start a public table.</p>';
    })
    .catch((error) => {
      list.textContent = error.message;
    });
}
function syncLocation(code) {
  const url = new URL(location.href);
  if (code) url.searchParams.set('room', code);
  else url.searchParams.delete('room');
  history.replaceState(null, '', url);
}
function finishSeat() {
  revision++;
  clearTimeout(pollTimer);
  write('sessionStorage', seatKey, null);
  seat = state = null;
  setReportRoom(null);
  game?.destroy();
  game = null;
  mutating = false;
  profileSyncNeeded = false;
  errorCount = 0;
  $('#room-view').hidden = true;
  $('#home-view').hidden = false;
  $('#connection').hidden = true;
  $('#resume').hidden = true;
  syncLocation(null);
  $('#main').focus();
}
function draw(next) {
  if (!next) return;
  setReportRoom(next);
  if (state && state.phase !== next.phase) {
    const messages = {
      countdown: 'The game is starting!',
      create: 'Time to write your caption.',
      vote: next.mode === 'relaxed' ? 'The meme gallery is open.' : 'Voting is open.',
      results: 'The round results are in.',
      finished: next.mode === 'relaxed' ? 'That’s a wrap!' : 'Final standings are ready.',
    };
    if (messages[next.phase]) toast(messages[next.phase]);
    if (next.phase === 'finished' && profile) account.refresh().catch(() => {});
  }
  if (state) {
    for (const player of next.players)
      if (!state.players.some((previous) => previous.id === player.id))
        toast(player.name + ' joined the room.');
    for (const player of state.players)
      if (!next.players.some((current) => current.id === player.id))
        toast(player.name + ' left the room.');
  }
  state = next;
  game.render(next);
}
function schedule(delay = 3000) {
  clearTimeout(pollTimer);
  if (seat && !document.hidden) pollTimer = setTimeout(poll, delay);
}
function handleError(error) {
  if ([401, 404].includes(error.status)) {
    finishSeat();
    toast(error.message);
    return;
  }
  errorCount++;
  $('#connection').hidden = false;
  $('#connection').textContent = 'Reconnecting to your room… ' + error.message;
}
async function poll() {
  if (!seat || document.hidden || mutating) return;
  if (profileSyncNeeded) {
    profileSyncNeeded = false;
    try {
      await action({ type: 'syncProfile' });
    } catch (error) {
      if (seat && (!error.status || error.status === 429 || error.status >= 500)) {
        profileSyncNeeded = true;
        schedule(5000);
      }
    }
    return;
  }
  const turn = ++revision;
  try {
    const { state: next } = await request('/rooms/' + seat.code, { token: seat.token });
    if (revision !== turn) return;
    $('#connection').hidden = true;
    errorCount = 0;
    draw(next);
  } catch (error) {
    if (revision === turn) handleError(error);
  } finally {
    if (revision === turn) schedule(Math.min(12000, 3000 * (1 + errorCount)));
  }
}
async function action(body) {
  if (!seat || mutating) throw new Error('An action is already in progress.');
  const reportOutcome = startReportAction(body.type);
  mutating = true;
  clearTimeout(pollTimer);
  const turn = ++revision;
  try {
    const result = await request('/rooms/' + seat.code + '/action', { token: seat.token, body });
    reportOutcome('ok');
    if (revision === turn) {
      if (result.left) finishSeat();
      else draw(result.state);
    }
  } catch (error) {
    reportOutcome('error', error.status);
    if (revision === turn) {
      if ([401, 404].includes(error.status)) handleError(error);
      else toast(error.message);
    }
    throw error;
  } finally {
    mutating = false;
    if (revision === turn) schedule(300);
  }
}
async function copyInvite(code) {
  const url = new URL('/memes/', location.origin);
  url.searchParams.set('room', code);
  try {
    await navigator.clipboard.writeText(url.href);
    toast('Invite link copied.');
  } catch {
    openPanel(
      'Invite friends',
      `<label class="field-label" for="invite-url">Copy this room invite</label><div class="panel-form"><input id="invite-url" readonly value="${esc(url.href)}"></div>`,
    );
    $('#invite-url').select();
  }
}
function enter(savedSeat, initialState) {
  seat = savedSeat;
  write('sessionStorage', seatKey, savedSeat);
  if (panel.open) panel.close();
  $('#resume').hidden = true;
  $('#home-view').hidden = true;
  $('#room-view').hidden = false;
  $('#connection').hidden = true;
  syncLocation(seat.code);
  game = createGameView({ root: $('#room-view'), action, toast, copyInvite, onExit: leave, openLibrary: library.open });
  draw(initialState);
  schedule();
  document.getElementById('main').focus();
  window.scrollTo(0, 0);
}
async function leave() {
  try {
    await action({ type: 'leave' });
  } catch {
    if (seat)
      openPanel(
        'Leave this device?',
        '<p class="panel-note">The server could not confirm your exit. You can return to the lobby now. Your old seat will expire automatically.</p><button class="btn full" data-action="local-exit">Leave this device</button>',
      );
  }
}
async function join(path, extra = {}) {
  if (pendingEntry || seat) return;
  const reportOutcome = startReportAction(path === '/rooms' ? 'createRoom' : path === '/quick' ? 'quickPlay' : 'joinRoom');
  pendingEntry = true;
  const controls = [
    ...document.querySelectorAll(
      '[data-action=quick],[data-room],#create-form button,#join-form button',
    ),
  ];
  controls.forEach((node) => (node.disabled = true));
  try {
    const details = {
      name: profile?.name || guest.name || randomName(),
      avatar: guest.avatar,
      catalogVersion,
      ...extra,
    };
    const intent = JSON.stringify([path, details]);
    if (!entryAttempt || entryAttempt.intent !== intent || Date.now() - entryAttempt.at > 120000) {
      entryAttempt = { id: crypto.randomUUID(), intent, at: Date.now() };
    }
    const {
      code,
      token,
      playerId,
      state: next,
    } = await request(path, { body: { ...details, attemptId: entryAttempt.id } });
    reportOutcome('ok');
    entryAttempt = null;
    enter({ code, token, playerId }, next);
  } catch (error) {
    reportOutcome('error', error.status);
    if (panel.open) panel.querySelector('.panel-error').textContent = error.message;
    else toast(error.message);
  } finally {
    pendingEntry = false;
    controls.forEach((node) => (node.disabled = false));
  }
}
document.addEventListener('submit', (event) => {
  if (event.target.id === 'create-form') {
    event.preventDefault();
    const { mode, visibility } = event.target.elements;
    join('/rooms', {
      public: visibility.value === 'public',
      mode: mode.value,
      roomName: (profile?.name || guest.name || 'Party') + '’s room',
    });
    return;
  }
  if (event.target.id !== 'join-form') return;
  event.preventDefault();
  const code = $('#join-code').value.trim().toUpperCase();
  if (!roomCode.test(code)) {
    panel.querySelector('.panel-error').textContent =
      'Use the six letters and numbers from your invite.';
    return;
  }
  join('/rooms/' + code + '/join');
});
document.addEventListener('click', (event) => {
  const target = event.target.closest('button, a[data-section]');
  if (!target) return;
  if (target.tagName === 'A') {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
  }
  if (target.dataset.section) {
    account.open(target.dataset.section);
    return;
  }
  if (target.hasAttribute('data-home')) {
    $('#main').focus();
    window.scrollTo(0, 0);
    return;
  }
  if (target.dataset.room && roomCode.test(target.dataset.room)) {
    join('/rooms/' + target.dataset.room + '/join');
    return;
  }
  if (target.dataset.avatar && avatarIds.includes(target.dataset.avatar)) {
    guest.avatar = target.dataset.avatar;
    write('localStorage', prefsKey, guest);
    identity();
    panel.close();
    return;
  }
  switch (target.dataset.action) {
    case 'feedback':
      feedback.open();
      break;
    case 'close':
      panel.close();
      break;
    case 'local-exit':
      panel.close();
      finishSeat();
      break;
    case 'shuffle':
      guest.name = randomName();
      write('localStorage', prefsKey, guest);
      identity();
      break;
    case 'avatar':
      openPanel(
        'Pick an avatar',
        `<div class="avatar-grid">${avatarIds.map((id) => `<button data-avatar="${id}" aria-pressed="${guest.avatar === id}">${avatar(id)}${id}</button>`).join('')}</div>`,
      );
      break;
    case 'browse':
      publicList();
      break;
    case 'templates':
      templates.open();
      break;
    case 'library':
      library.open();
      break;
    case 'quick':
      join('/quick');
      break;
    case 'private':
      roomPanel();
      break;
    case 'dismiss-gift':
      $('#gift-strip').hidden = true;
      write('sessionStorage', giftKey, true);
      break;
    case 'resume':
      resume(read('sessionStorage', seatKey));
      break;
  }
});
document.addEventListener('visibilitychange', () =>
  document.hidden ? clearTimeout(pollTimer) : schedule(0),
);
window.addEventListener('online', () => schedule(0));

async function resume(last) {
  if (!last || !roomCode.test(last.code) || !last.token || seat || pendingEntry) return;
  const reportOutcome = startReportAction('resume');
  pendingEntry = true;
  try {
    const { state: next } = await request('/rooms/' + last.code, { token: last.token });
    reportOutcome('ok');
    enter(last, next);
  } catch (error) {
    reportOutcome('error', error.status);
    if ([401, 404].includes(error.status)) {
      write('sessionStorage', seatKey, null);
      syncLocation(null);
      $('#resume').hidden = true;
      toast(error.message);
    } else {
      $('#resume').hidden = false;
      $('#resume').innerHTML =
        `Your last room was ${esc(last.code)}. <button class="btn" data-action="resume">Reconnect</button>`;
    }
  } finally {
    pendingEntry = false;
  }
}
const incoming = new URL(location.href).searchParams.get('room')?.toUpperCase();
const last = read('sessionStorage', seatKey);
if (last && (!incoming || incoming === last.code)) resume(last);
else if (incoming) roomPanel(roomCode.test(incoming) ? incoming : '');
