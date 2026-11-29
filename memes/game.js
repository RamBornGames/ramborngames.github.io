import { captionBoxes, captionLimit } from './template-layouts.js';
import { avatar, esc, icon } from './ui.js';
import { memeCard, downloadMeme, paintMeme, paintMemeCards, reportTemplate } from './meme-card.js?v=3';

export const modes = {
  classic: { name: 'Normal', detail: 'Caption random templates and vote for points.' },
  same: { name: 'Same Meme', detail: 'Everyone captions the same template.' },
  topics: { name: 'Topics', detail: 'Caption your template to a shared theme each round.' },
  relaxed: { name: 'Relaxed', detail: 'Take as long as you like. Share captions without scores.' },
};

export function roomChoice(name, value, label, detail, checked) {
  return `<label class="room-choice"><input type="radio" name="${esc(name)}" value="${esc(value)}" ${checked ? 'checked' : ''}><span><b>${esc(label)}</b><small>${esc(detail)}</small></span></label>`;
}

export function modePicker(selected) {
  return `<fieldset class="room-options"><legend>Game mode</legend><div>${Object.entries(modes)
    .map(([value, mode]) => roomChoice('mode', value, mode.name, mode.detail, value === selected))
    .join('')}</div></fieldset>`;
}

function button(type, label, glyph, color = '', attributes = '') {
  return `<button type="button" class="ms-btn ${color}" data-command="${type}" ${attributes}>${glyph ? icon(glyph, 18) : ''}<span>${esc(label)}</span></button>`;
}
const fmt = (value) => Number(value).toLocaleString();
const toggle = (key, label, checked) =>
  `<label class="ms-toggle"><input type="checkbox" data-option="${key}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;

function settings(s) {
  const host = s.hostId === s.me;
  const number = (key, title, min, max) =>
    `<label class="ms-field">${title}<input type="number" data-option="${key}" min="${min}" max="${max}" value="${s.settings[key]}" required></label>`;
  return `<section class="ms-panel ms-settings"><h3>${icon('settings')} Room settings</h3>
    ${
      host && s.phase === 'lobby'
        ? `<form data-form="settings">${modePicker(s.mode)}<div class="ms-fields">
      ${number('rounds', 'Rounds', 1, 10)}
      ${number('seconds', 'Caption time (sec)', 30, 300)}
      ${number('max', 'Player limit', 2, 30)}
    </div>
    <div class="ms-toggles">
      ${toggle('autoStart', 'Start when everyone is ready', s.settings.autoStart)}
      ${toggle('advanceOnVotes', 'Advance when all votes are in', s.settings.advanceOnVotes)}
      ${toggle('allowBuddy', 'Allow Meme Buddies', s.settings.allowBuddy)}
      ${toggle('family', 'Family-friendly word filter', s.settings.family)}
      ${toggle('leaderDecides', 'Host advances round recaps', s.settings.leaderDecides)}
      ${toggle('allowLateJoin', 'Allow spectators to join mid-game', s.settings.allowLateJoin)}
    </div><button type="submit" class="ms-btn ms-acid ms-apply" disabled>Save room settings</button></form>`
        : `<p class="ms-hint">${modes[s.mode].detail}</p><dl class="ms-facts"><div><dt>Mode</dt><dd>${modes[s.mode].name}</dd></div><div><dt>Rounds</dt><dd>${s.rounds}</dd></div><div><dt>Caption time</dt><dd>${s.mode === 'relaxed' ? 'Unlimited' : s.seconds + ' sec'}</dd></div></dl>`
    }
  </section>`;
}

function lobby(s, me) {
  const enough = s.players.length >= 2;
  const countdown = s.phase === 'countdown';
  const startHint = s.settings.autoStart
    ? 'The countdown starts when everyone is ready.'
    : 'The host starts this game.';
  return `<section class="ms-invite">
    <div class="ms-ticket-mark" aria-hidden="true">${icon(s.public ? 'globe' : 'lock', 34)}</div>
    <div class="ms-kicker">${s.public ? 'Public' : 'Private'} room</div>
    <h2>Invite your people.</h2>
    <div class="ms-code-wrap"><span>Room code</span><strong>${esc(s.code)}</strong>
      ${button('invite', 'Copy invite link', 'copy')}
    </div>
  </section>
  <section class="ms-panel ms-start"><div><h3>${countdown ? 'Starting soon' : enough ? 'Ready to play?' : 'Waiting for players'}</h3>
    <p>${countdown ? 'The first round is about to begin.' : enough ? startHint : 'Invite at least one more player to start.'}</p></div>
    <div class="ms-actions">${button('ready', me.ready ? 'Cancel ready' : 'I’m ready', me.ready ? 'x' : 'check', 'ms-acid')}
    ${!countdown && s.hostId === s.me ? button('start', 'Start game', 'play', '', enough ? '' : 'disabled') : ''}</div>
  </section>`;
}

function caption(s) {
  if (s.spectating)
    return waiting('You’re spectating', 'Watch the reveals. You’ll get a template next round.');
  if (s.lines)
    return `<section class="ms-panel ms-stage"><div class="ms-stage-title"><div class="ms-kicker">${icon('check', 16)} Submitted</div><h2>Your meme is in.</h2><p>Waiting for the other captions.${s.mode === 'same' ? '' : ' ' + swapCount(s, 'unused this round.')}</p></div>
    <div class="ms-art">${memeCard(s.templateId, s.lines)}${reportTemplate(s.templateId, 'editor')}</div></section>`;
  return `<section class="ms-panel ms-stage"><div class="ms-stage-title"><div class="ms-kicker">${modes[s.mode].name} · Creation</div>
    <h2>Write your caption.</h2>${s.prompt ? `<p class="ms-prompt">Topic <strong>${esc(s.prompt)}</strong></p>` : ''}</div>
    <div class="ms-compose"><div class="ms-art" data-preview>${memeCard(s.templateId, [], false, true)}
      ${reportTemplate(s.templateId, 'editor')}</div>
    <form class="ms-writing" data-form="caption">${captionBoxes(s.templateId).map(({ label }, i) => {
      const hint = 'text' + (i + 1);
      return `<label class="ms-field">${hint} · ${esc(label)}<textarea name="caption${i}" data-caption-field
        rows="2" maxlength="${captionLimit * 2}" placeholder="${hint}" aria-describedby="ms-caption-rule"></textarea></label>`;
    }).join('')}
      <p class="ms-hint" id="ms-caption-rule">Fill any box. Up to ${captionLimit} characters per box.</p>
      <p class="ms-hint" data-fit-note role="status" hidden>Some text runs past its box. Shorten the caption to show the rest.</p>
      <button class="ms-btn ms-acid" type="submit" disabled>${icon('check', 18)} Submit meme</button>
      ${s.mode === 'same' ? '' : button('reroll', ['Change template', swapCount(s, 'left')].filter(Boolean).join(' · '), 'refresh', 'ms-quiet', s.canReroll ? '' : 'disabled')}
    </form></div></section>`;
}

function swapCount(s, suffix) {
  if (!Number.isInteger(s.swapsRemaining)) return '';
  return `${s.swapsRemaining} swap${s.swapsRemaining === 1 ? '' : 's'} ${suffix}`;
}

function waiting(title, detail) {
  return `<section class="ms-panel ms-stage"><div class="ms-stage-title"><h2>${esc(title)}</h2><p>${esc(detail)}</p></div></section>`;
}

function reveal(s, me) {
  const entry = s.entry;
  if (!entry) return waiting('Preparing the reveal', 'The next meme is on its way.');
  const interactive = !entry.own && !s.spectating && !me.voted;
  const message = entry.own
    ? 'This one is yours.'
    : s.spectating
      ? 'Watching this round.'
      : me.voted
        ? 'Your vote is in.'
        : '';
  const relaxed = s.mode === 'relaxed';
  const canGiveBuddy = interactive && !relaxed && s.settings.allowBuddy;
  return `<section class="ms-panel ms-stage ms-voting"><div class="ms-stage-title"><div class="ms-kicker">Meme ${s.index + 1} of ${s.totalEntries}</div>
    <h2>${relaxed ? 'The meme gallery.' : 'Rate this meme.'}</h2></div>
    <div class="ms-art">${memeCard(entry.templateId, entry.lines)}${reportTemplate(entry.templateId, 'reveal')}</div>
    ${
      interactive && !relaxed
        ? `<div class="ms-votes" role="group" aria-label="Rate this meme">
      ${button('vote', 'Upvote', 'thumb-up', 'ms-acid', 'data-value="1"')}
      ${button('vote', 'Meh', 'meh', '', 'data-value="0"')}
      ${button('vote', 'Downvote', 'thumb-down', 'ms-peach', 'data-value="-1"')}</div>`
        : ''
    }
    ${interactive && relaxed ? button('vote', 'Seen it', 'check', 'ms-acid', 'data-value="0"') : ''}
    ${message ? `<p class="ms-feedback">${icon(entry.own ? 'user' : 'check', 16)} ${esc(message)}</p>` : ''}
    <div class="ms-vote-tools">${canGiveBuddy ? button('buddy', me.buddyUsed ? 'Buddy given' : 'Give Buddy', 'heart', 'ms-purple', me.buddyUsed ? 'disabled' : '') : ''}
    ${button('save', 'Export meme', 'download', 'ms-quiet', `data-entry="${esc(entry.id)}"`)}</div>
    ${canGiveBuddy && !me.buddyUsed ? '<p class="ms-hint">Give your Buddy before you vote to earn half this meme’s score.</p>' : ''}</section>`;
}

function ordered(players) {
  return [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function results(s) {
  const finished = s.phase === 'finished';
  const relaxed = s.mode === 'relaxed';
  const standings = ordered(s.players.filter((p) => !p.spectating));
  const winners = standings.filter((p) => p.score === standings[0]?.score);
  const nextLabel = finished ? 'Play again' : s.round < s.rounds ? 'Next round' : relaxed ? 'Finish game' : 'Show final scores';
  const headline = !finished
    ? 'Round recap.'
    : relaxed
      ? 'That’s a wrap.'
      : !winners.length
        ? 'Game complete.'
        : winners.length > 1
          ? 'It’s a tie!'
          : `${winners[0].name} wins!`;
  return `<section class="ms-panel ms-outro"><div class="ms-kicker">${icon(finished ? 'trophy' : 'image', 17)} ${finished ? 'Game over' : 'Round ' + s.round}</div>
    <h2>${esc(headline)}</h2>
    ${finished && !relaxed ? `<ol class="ms-standings">${standings.map((p) => `<li><span class="ms-rank">${standings.findIndex((other) => other.score === p.score) + 1}</span>${avatar(p.avatar)}<b>${esc(p.name)}</b><strong>${fmt(p.score)} pts</strong></li>`).join('')}</ol>` : ''}
    ${s.hostId === s.me ? button(finished ? 'replay' : 'next', nextLabel, finished ? 'refresh' : 'play', 'ms-acid') : !s.deadline ? '<p>Waiting for the host to continue.</p>' : ''}
    ${button('library', 'View recent game', 'image')}</section>
    <section class="ms-review"><h3>${finished ? 'Final round memes' : 'The reveals'}</h3>
    ${
      s.results.length
        ? `<div class="ms-gallery">${s.results
            .map(
              (entry) => `<article class="ms-entry">
      ${memeCard(entry.templateId, entry.lines, true)}${reportTemplate(entry.templateId, 'recap')}<div class="ms-credit"><b>${esc(entry.name)}</b>${relaxed ? '' : `<strong>${fmt(entry.score)} pts</strong>`}</div>
      ${
        relaxed
          ? ''
          : `<p class="ms-tally">${entry.up} up · ${entry.skip} meh · ${entry.down} down${s.settings.allowBuddy ? ` · ${entry.buddies} Budd${entry.buddies === 1 ? 'y' : 'ies'}` : ''}</p>
      ${entry.buddyPoints ? `<p class="ms-tally">Buddy bonus ${entry.buddyPoints > 0 ? '+' : ''}${fmt(entry.buddyPoints)} pts</p>` : ''}`
      }
      ${button('save', 'Export meme', 'download', 'ms-quiet', `data-entry="${esc(entry.id)}"`)}</article>`,
            )
            .join('')}</div>`
        : '<p>No captions were submitted this round.</p>'
    }</section>`;
}

function roster(s) {
  const inLobby = ['lobby', 'countdown'].includes(s.phase);
  const players = inLobby ? s.players : ordered(s.players);
  return `<div class="ms-panel-heading"><h3>${icon('users')} Players</h3><span class="ms-count">${players.length} / ${s.max}</span></div>
    <ul class="ms-roster">${players
      .map((p) => {
        const status =
          p.connected === false
            ? 'Disconnected'
            : p.spectating
              ? 'Spectating'
              : inLobby
                ? p.ready
                  ? 'Ready'
                  : 'In lobby'
                : s.phase === 'create'
                  ? p.submitted
                    ? 'Submitted'
                    : 'In round'
                  : s.mode === 'relaxed'
                    ? 'In room'
                    : `${fmt(p.score)} pts`;
        const canKick = p.id !== s.me && (s.public || s.hostId === s.me);
        return `<li>${avatar(p.avatar)}<div class="ms-person"><b>${esc(p.name)}${p.badge ? ` <small class="ms-badge" title="${esc(p.cosmetic)} badge" aria-label="${esc(p.cosmetic)} badge">${esc(p.badge)}</small>` : ''}${p.id === s.me ? ' <small>(you)</small>' : ''}</b><span>${p.id === s.hostId ? 'Host · ' : ''}${status}</span></div>
        ${canKick ? `<button class="ms-manage" type="button" data-command="manage" data-player="${esc(p.id)}" aria-label="Manage ${esc(p.name)}">•••</button>` : ''}</li>`;
      })
      .join('')}</ul>`;
}

function stage(s, me) {
  switch (s.phase) {
    case 'lobby':
    case 'countdown':
      return lobby(s, me);
    case 'create':
      return caption(s);
    case 'vote':
      return reveal(s, me);
    case 'results':
    case 'finished':
      return results(s);
    default:
      return waiting('Joining the room', 'Reading the latest round.');
  }
}

export function createGameView({ root, action, toast, copyInvite, onExit, openLibrary }) {
  root.innerHTML = `<div class="ms-room">
    <header class="ms-room-head"><div><div class="ms-room-label"></div><h1></h1></div>
      <button type="button" data-command="leave" class="ms-btn ms-quiet">${icon('leave', 18)} Leave room</button></header>
    <span role="status" class="ms-sr" data-phase-status></span>
    <div class="ms-clock" hidden><span>${icon('timer', 18)} <b data-clock-label></b></span><time></time><progress max="100" aria-label="Time remaining"></progress></div>
    <div class="ms-layout"><div class="ms-main"><div class="ms-stage-slot"></div><div class="ms-settings-slot"></div></div><aside class="ms-side">
      <section class="ms-panel ms-people"></section>
      <details class="ms-panel ms-chat"><summary>${icon('chat')} Room chat</summary>
        <ul class="ms-messages" role="log" aria-label="Room messages"></ul>
        <p class="ms-chat-signin" hidden>Sign in to send messages.</p>
        <form data-form="chat"><label class="ms-sr" for="ms-chat-text">Message to room</label>
        <input id="ms-chat-text" name="message" type="text" maxlength="160" required placeholder="Message the room…" autocomplete="off">
        <button type="submit" aria-label="Send message">${icon('send', 18)}</button></form></details>
    </aside></div><dialog class="ms-dialog"></dialog></div>`;

  const view = root.querySelector('.ms-room');
  const main = view.querySelector('.ms-stage-slot');
  const settingsSlot = view.querySelector('.ms-settings-slot');
  const clock = view.querySelector('.ms-clock');
  const dialog = view.querySelector('dialog');
  const prev = new WeakMap();
  let state;
  let serverOffset = 0;
  let phaseSeconds = 1;
  let draftKey = '';
  let memoryDraft = [];
  let busy = false;
  let chatId = '';

  function update(node, html) {
    if (prev.get(node) === html) return false;
    prev.set(node, html);
    node.innerHTML = html;
    return true;
  }

  function setDraft(key) {
    if (draftKey === key) return;
    try {
      if (draftKey) sessionStorage.removeItem(draftKey);
    } catch {}
    draftKey = key;
    memoryDraft = [];
    if (!key) return;
    try {
      const stored = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(stored))
        memoryDraft = stored.slice(0, 4).map((line) => Array.from(String(line)).slice(0, captionLimit).join(''));
    } catch {}
  }

  function paintDraft(form, restore = false) {
    const fields = Array.from(form.querySelectorAll('[data-caption-field]'));
    fields.forEach((field, i) => {
      if (restore) field.value = memoryDraft[i] || '';
      const tooLong = Array.from(field.value).length > captionLimit;
      field.setCustomValidity(tooLong ? `Use up to ${captionLimit} characters in this box.` : '');
      memoryDraft[i] = field.value;
    });
    if (!restore) {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(memoryDraft));
      } catch {}
    }
    const lines = fields.map((field) => field.value);
    const preview = view.querySelector('[data-preview] .ms-meme');
    form.querySelector('[data-fit-note]').hidden = !paintMeme(preview, lines);
    form.querySelector('[type="submit"]').disabled = !lines.some((line) => line.trim());
  }

  function tick() {
    if (!state?.deadline) return;
    const remain = Math.max(0, (state.deadline - (Date.now() + serverOffset)) / 1000);
    const secs = Math.ceil(remain);
    const time =
      secs >= 60 ? Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : secs + 's';
    clock.querySelector('time').textContent = time;
    clock.querySelector('progress').value = Math.min(100, (remain / phaseSeconds) * 100);
    clock.classList.toggle('ms-urgent', secs <= 5);
  }

  function render(s) {
    const me = s.players.find((p) => p.id === s.me);
    if (!me) return;
    if (state?.phase !== s.phase || state?.entry?.id !== s.entry?.id) {
      dialog.close();
      const notices = {
        lobby: 'Waiting in the lobby.',
        countdown: 'The game is starting.',
        create: 'Time to write your caption.',
        vote: `Meme ${s.index + 1} of ${s.totalEntries}.${s.mode === 'relaxed' ? '' : ' Time to vote.'}`,
        results: 'Round results are ready.',
        finished: 'Final results are ready.',
      };
      view.querySelector('[data-phase-status]').textContent = notices[s.phase] || '';
    }
    if (state?.deadline !== s.deadline) {
      const durations = { countdown: 5, create: s.seconds, results: 15 };
      phaseSeconds = durations[s.phase] || Math.max(1, (s.deadline - s.serverTime) / 1000);
    }
    state = s;
    serverOffset = s.serverTime - Date.now();
    const inLobby = ['lobby', 'countdown'].includes(s.phase);
    view.querySelector('h1').textContent = s.name;
    const label = inLobby ? 'Lobby' : `Round ${s.round} of ${s.rounds} · ${modes[s.mode].name}`;
    update(
      view.querySelector('.ms-room-label'),
      `${icon(s.public ? 'globe' : 'lock', 15)} ${s.public ? 'Public' : 'Private'} room <span> / </span> ${esc(label)}`,
    );
    clock.hidden = !s.deadline;
    if (s.deadline) {
      const labels = {
        countdown: 'Game starts in',
        create: 'Caption time left',
        vote: 'Reveal ends in',
        results: 'Recap ends in',
      };
      clock.querySelector('[data-clock-label]').textContent = labels[s.phase] || 'Time left';
      tick();
    }
    setDraft(
      s.phase === 'create' && s.templateId && !s.lines ? `ms-draft-${s.code}-${s.me}-${s.round}` : '',
    );
    if (update(settingsSlot, inLobby ? settings(s) : '')) {
      const form = settingsSlot.querySelector('form');
      if (form) reflectMode(form);
    }
    const seats = settingsSlot.querySelector('[data-option="max"]');
    if (seats) seats.min = Math.max(2, s.players.length);
    const rerollFocused = document.activeElement?.dataset.command === 'reroll';
    if (update(main, stage(s, me))) {
      const form = main.querySelector('[data-form="caption"]');
      if (form) {
        paintDraft(form, true);
        if (rerollFocused)
          (form.querySelector('[data-command="reroll"]:enabled') ?? form.querySelector('textarea')).focus();
      } else paintMemeCards(main);
    }
    update(view.querySelector('.ms-people'), roster(s));
    view.querySelector('[data-form="chat"]').hidden = !s.canChat;
    view.querySelector('.ms-chat-signin').hidden = !!s.canChat;
    const messages = s.chat || [];
    const lastId = messages.at(-1)?.id || 'empty';
    if (lastId !== chatId) {
      const list = view.querySelector('.ms-messages');
      const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 12;
      const previousIndex = messages.findIndex((m) => m.id === chatId);
      if (previousIndex < 0) list.replaceChildren();
      for (const message of messages.slice(previousIndex + 1)) {
        const row = document.createElement('li');
        const author = document.createElement('b');
        author.textContent = message.name;
        row.append(author, ' ' + message.text);
        list.append(row);
      }
      while (list.children.length > messages.length) list.firstElementChild.remove();
      if (!messages.length) list.innerHTML = '<li class="ms-hint">No messages yet.</li>';
      if (atEnd) list.scrollTop = list.scrollHeight;
      chatId = lastId;
    }
  }

  async function send(payload, target) {
    if (busy) return false;
    busy = true;
    if (target) target.setAttribute('aria-busy', 'true');
    try {
      await action({ ...payload, expectedPhase: state.phase, expectedRound: state.round });
      return true;
    } catch {
      return false;
    } finally {
      // Transport displays server errors through the shared toast.
      busy = false;
      if (target) target.removeAttribute('aria-busy');
    }
  }

  function confirmDialog(title, copy, type, label, extra = '') {
    dialog.innerHTML = `<h3>${esc(title)}</h3><p>${esc(copy)}</p><div class="ms-actions">${button('close', 'Cancel', '')}${button(type, label, '', 'ms-peach', extra)}</div>`;
    dialog.setAttribute('aria-label', title);
    dialog.showModal();
    dialog.querySelector('[data-command="close"]')?.focus();
  }

  async function saveSettings(form) {
    if (!form.reportValidity()) return false;
    const changes = { type: 'settings', mode: form.elements.mode.value };
    for (const input of form.querySelectorAll('[data-option]:enabled')) {
      changes[input.dataset.option] =
        input.type === 'checkbox'
          ? input.checked
          : input.type === 'number'
            ? input.valueAsNumber
            : input.value;
    }
    if (!(await send(changes, form.querySelector('[type="submit"]')))) return false;
    toast('Room settings saved.');
    const saved = settingsSlot.querySelector('[type="submit"]');
    if (saved) saved.disabled = true;
    return true;
  }

  async function onClick(event) {
    const target = event.target.closest('button[data-command]');
    if (!target || !state || target.disabled) return;
    const type = target.dataset.command;
    const me = state.players.find((p) => p.id === state.me);
    if (type === 'close') return dialog.close();
    if (type === 'invite') return copyInvite(state.code);
    if (type === 'leave')
      return confirmDialog(
        'Leave this room?',
        'Your place in this game will be released.',
        'leave-now',
        'Leave room',
      );
    if (type === 'leave-now') {
      dialog.close();
      return onExit();
    }
    if (type === 'library') return openLibrary();
    if (type === 'manage') {
      const player = state.players.find((p) => p.id === target.dataset.player);
      if (!player) return;
      const text = state.public
        ? `More than half the room must vote to remove this player. Current votes: ${player.kickVotes}.`
        : 'This player will be removed from the room.';
      return confirmDialog(
        player.name,
        text,
        'kick',
        state.public ? 'Vote to remove' : 'Remove player',
        `data-player="${esc(player.id)}"`,
      );
    }
    if (type === 'save') {
      const entry = [state.entry, ...state.results].find((e) => e?.id === target.dataset.entry);
      if (entry) {
        try {
          await downloadMeme(entry.templateId, entry.lines);
        } catch {
          toast('Could not download that meme. Please try again.');
        }
      }
      return;
    }

    if (type === 'start' || type === 'ready') {
      const unsaved = settingsSlot.querySelector('button[type="submit"]:enabled');
      if (unsaved && !(await saveSettings(unsaved.form))) return;
    }
    const payload = { type };
    if (type === 'ready') payload.ready = !me.ready;
    if (type === 'vote' || type === 'buddy') payload.entryId = state.entry.id;
    if (type === 'vote') payload.value = Number(target.dataset.value);
    if (type === 'kick') {
      payload.playerId = target.dataset.player;
      dialog.close();
    }
    if (await send(payload, target)) {
      if (type === 'buddy') toast('Buddy given.');
      if (type === 'vote' && state.mode !== 'relaxed') toast('Vote recorded.');
      if (type === 'kick' && state.public) toast('Removal vote recorded.');
    }
  }

  async function onSubmit(event) {
    const form = event.target;
    if (!form.dataset.form) return;
    event.preventDefault();
    if (form.dataset.form === 'settings') {
      await saveSettings(form);
      return;
    }
    if (form.dataset.form === 'caption') {
      if (
        await send(
          { type: 'caption', lines: Array.from(form.querySelectorAll('[data-caption-field]'), (field) => field.value) },
          form.querySelector('[type="submit"]'),
        )
      )
        toast(state.mode === 'same' ? 'Meme submitted.' : ['Meme submitted.', swapCount(state, 'unused this round.')].filter(Boolean).join(' '));
    } else if (form.dataset.form === 'chat') {
      const field = form.elements.message;
      const text = field.value.trim();
      if (
        text &&
        (await send({ type: 'chat', text }, form.querySelector('button'))) &&
        field.value.trim() === text
      )
        field.value = '';
    }
  }

  view.addEventListener('click', onClick);
  view.addEventListener('submit', onSubmit);
  function reflectMode(form) {
    const relaxed = form.elements.mode.value === 'relaxed';
    for (const input of form.querySelectorAll('[data-option="seconds"], [data-option="allowBuddy"]')) {
      input.disabled = relaxed;
      input.closest('label').hidden = relaxed;
    }
  }
  function markSettings(event) {
    const form = event.target.form;
    if (form?.dataset.form !== 'settings') return;
    if (event.target.name === 'mode') reflectMode(form);
    form.querySelector('[type="submit"]').disabled = false;
  }
  view.addEventListener('input', markSettings);
  view.addEventListener('change', markSettings);
  view.addEventListener('input', (event) => {
    const form = event.target.closest('[data-form="caption"]');
    if (form) paintDraft(form);
  });
  const ticker = setInterval(tick, 250);
  return {
    render,
    destroy() {
      clearInterval(ticker);
      dialog.close();
      view.remove();
    },
  };
}
