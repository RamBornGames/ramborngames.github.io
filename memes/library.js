import { memeCard, downloadMeme, paintMemeCards, reportTemplate } from './meme-card.js?v=10';
import { esc } from './ui.js';

const key = 'meme-social:guest-recap:v1';
const pageSize = 12;
let recent;
let lastRead;
function readRecent() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== lastRead) {
      const stored = JSON.parse(raw);
      if (typeof stored?.matchId === 'string' && Number.isFinite(stored.startedAt) &&
          Array.isArray(stored.entries) && stored.entries.length <= 300 &&
          stored.entries.every((e) => e && Number.isInteger(e.round) && Array.isArray(e.lines)) &&
          stored.entries.length && (!recent || stored.startedAt >= recent.startedAt)) recent = stored;
      lastRead = raw;
    }
  } catch {}
  return recent;
}

export function recapCursor() {
  const game = readRecent();
  return game ? game.matchId + '.' + Math.max(...game.entries.map((entry) => entry.round)) : '0';
}

export function keepRecap(update) {
  if (!update?.entries.length) return;
  const previous = readRecent();
  if (previous?.matchId !== update.matchId && previous?.startedAt > update.startedAt) return;
  const entries = new Map((previous?.matchId === update.matchId ? previous.entries : []).map((entry) => [entry.id, entry]));
  for (const entry of update.entries) entries.set(entry.id, entry);
  recent = { matchId: update.matchId, startedAt: update.startedAt, entries: [...entries.values()].slice(0, 300) };
  try {
    const raw = JSON.stringify(recent);
    localStorage.setItem(key, raw);
    lastRead = raw;
  } catch {}
}

export function setupLibrary({ panel, openPanel, request, account, notify }) {
  let tab, page, source, items, load = 0;
  const active = () => panel.open && panel.querySelector('.meme-library');
  const get = (section, n = 0) => request('/profile/library?tab=' + section + '&page=' + n);

  async function render() {
    const area = active();
    if (!area) return;
    const version = ++load;
    const local = readRecent();
    area.setAttribute('aria-busy', 'true');
    try {
      const remote = account.current ? await get(tab, page) : {};
      if (version !== load || active() !== area) return;
      const hasBoth = tab === 'recent' && local && remote.matchId && local.matchId !== remote.matchId;
      const useLocal = tab === 'recent' && local &&
        (!remote.matchId || (hasBoth && (source === 'device' || (!source && local.startedAt > remote.startedAt))));
      const perPage = remote.pageSize ?? pageSize;
      const guestRounds = tab === 'recent' && local && local.matchId === remote.matchId
        ? local.entries.filter((entry) => !remote.rounds.includes(entry.round)) : [];
      const total = useLocal ? local.entries.length : (remote.total ?? 0) + guestRounds.length;
      if (page && page * perPage >= total) {
        page = Math.max(0, Math.ceil(total / perPage) - 1);
        return render();
      }
      items = useLocal ? local.entries.slice(page * perPage, (page + 1) * perPage) : remote.entries ?? [];
      if (guestRounds.length && items.length < perPage) {
        const start = Math.max(0, page * perPage - remote.total);
        items = items.concat(guestRounds.slice(start, start + perPage - items.length));
      }
      const saved = new Set(remote.savedIds);
      const button = (action, text, attrs = '') =>
        `<button class="btn" type="button" data-library="${action}" ${attrs}>${text}</button>`;
      const copy = tab === 'recent' ? 'Revealed memes from your last game will appear here.' :
        account.current ? 'Save memes from your recent game to keep them here.' : 'Sign in to see your saved collection.';
      area.innerHTML = `<div class="library-tabs" role="group" aria-label="Choose a gallery">
        ${button('recent', 'Recent game', `aria-pressed="${tab === 'recent'}"`)}
        ${button('saved', 'Saved memes', `aria-pressed="${tab === 'saved'}"`)}</div>
        ${hasBoth ? `<label>Recent game <select data-source><option value="profile" ${useLocal ? '' : 'selected'}>From my profile</option><option value="device" ${useLocal ? 'selected' : ''}>Guest game on this device</option></select></label>` : ''}
        ${items.length ? `<div class="ms-gallery">${items.map((entry, i) => `<article class="ms-entry">
        ${memeCard(entry.templateId, entry.lines, true)}${reportTemplate(entry.templateId, 'library')}<div class="ms-credit"><b>${esc(entry.name)}</b><small>Round ${esc(entry.round)}</small></div>
        <div class="library-actions">${button('export', 'Export meme', `data-i="${i}"`)}
        ${tab === 'saved' ? button('remove', 'Remove', `data-i="${i}"`) :
          button('save', saved.has(entry.id) ? 'Saved' : account.current ? 'Save to library' : 'Sign in to save',
            `data-i="${i}" ${saved.has(entry.id) ? 'disabled' : ''}`)}</div></article>`).join('')}</div>` :
          `<p>${copy}</p>${!account.current && tab === 'saved' ? button('signin', 'Sign in') : ''}`}
        ${total > perPage ? `<div class="library-pages">${button('previous', 'Previous', page ? '' : 'disabled')}
          <span>Page ${page + 1} of ${Math.ceil(total / perPage)}</span>${button('next', 'Next', (page + 1) * perPage >= total ? 'disabled' : '')}</div>` : ''}`;
      paintMemeCards(area);
    } catch (error) {
      if (version === load && active() === area) {
        area.innerHTML = `<p role="alert">${esc(error.message)}</p><button class="btn" data-library="retry">Try again</button>`;
      }
    } finally {
      if (version === load) area.removeAttribute('aria-busy');
    }
  }

  panel.addEventListener('change', (event) => {
    if (!event.target.hasAttribute('data-source')) return;
    source = event.target.value;
    page = 0;
    render();
  });
  panel.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-library]');
    if (!button || !active()) return;
    const action = button.dataset.library;
    const item = items?.[button.dataset.i];
    if (action === 'signin' || (action === 'save' && !account.current)) {
      account.open('profile');
      return;
    }
    try {
      if (action === 'export' && item) return await downloadMeme(item.templateId, item.lines);
      if (action === 'save' || action === 'remove') {
        button.disabled = true;
        await request('/profile/library/' + action, { body: action === 'save' ? { entry: item } : { id: item.id } });
        notify(action === 'save' ? 'Saved to your library.' : 'Removed from your library.');
      } else if (action === 'previous') page--;
      else if (action === 'next') page++;
      else if (action === 'recent' || action === 'saved') { tab = action; page = 0; source = ''; }
      await render();
    } catch (error) {
      button.disabled = false;
      notify(error.message || 'Could not finish that action.');
    }
  });
  return {
    open() {
      tab = 'recent';
      page = 0;
      source = '';
      openPanel('Meme library', '<div class="meme-library"><p>Loading memes…</p></div>');
      render();
    },
    render,
  };
}
