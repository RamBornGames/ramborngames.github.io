import { templateReportLink } from './meme-card.js?v=7';
import { feedbackTopics } from './feedback-catalog.js';
import { adjustmentProperties, adjustmentTargets, applyAdjustments, describeAdjustment } from './feedback-adjustments.js';
import { lastDiagnosticId } from './diagnostics.js?v=7';
import { isPages, studioOrigin } from './transport.js';
import { esc } from './ui.js';

// Reports work for guests. Use a separate transport so a signed-in player's
// cookies, room invite and profile-session header never travel with a report.
const deviceKey = 'meme-social:owner-device:v1';
let tabDevice = '';
function ownerDevice() {
  try { return tabDevice || localStorage.getItem(deviceKey) || ''; }
  catch { return tabDevice; }
}

async function feedbackApi(path = '', payload, bearer) {
  const response = await fetch((isPages ? studioOrigin : '') + '/memes/api/feedback' + path, {
    method: payload ? 'POST' : 'GET',
    ...(payload && { headers: { 'Content-Type': 'application/json', ...(bearer && { Authorization: 'Bearer ' + bearer }) }, body: JSON.stringify(payload) }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Feedback is temporarily unavailable.');
  return data;
}

export function applyFeedbackRelease(config, root) {
  if (!Number.isSafeInteger(config?.version) || config.version < 0 ||
      typeof config.flags?.largeControls !== 'boolean' || typeof config.flags.clearTimer !== 'boolean') return;
  root.classList.toggle('larger-room-controls', config.flags.largeControls);
  root.classList.toggle('clear-round-timer', config.flags.clearTimer);
  applyAdjustments(config.adjustments, root.style);
  root.dataset.feedbackVersion = String(config.version);
}

export function setupFeedback({ panel, openPanel }) {
  const studioContact = '<a href="mailto:hello@ramseyfireborngames.com">Contact the studio</a>';
  let draft = { category: 'game-bug', message: '' };
  let adjustment = { target: 'caption-editor', property: 'font-size', value: 18 };
  let attempt = null;
  let sending = false;
  let acknowledgement;
  let loadingConfig = false;
  let checkedAt = 0;
  let refreshTimer;
  async function refreshConfig(force = false) {
    if (loadingConfig || document.hidden || (!force && Date.now() - checkedAt < 60000)) return;
    loadingConfig = true;
    checkedAt = Date.now();
    clearTimeout(refreshTimer);
    let nextCheck = 300000;
    try {
      const config = await feedbackApi('/config');
      applyFeedbackRelease(config, document.documentElement);
      nextCheck = config.refreshAfter === 60 ? 60000 : 0;
    } catch {
      // Keep the last applied release while the game API is unreachable.
    } finally {
      loadingConfig = false;
      if (nextCheck) refreshTimer = setTimeout(() => refreshConfig(true), nextCheck);
    }
  }
  refreshConfig();
  document.addEventListener('visibilitychange', () => refreshConfig());
  window.addEventListener('focus', () => refreshConfig());

  function receipt() {
    openPanel('Feedback received', `<div class="feedback-result"><p role="status">${esc(acknowledgement.reply)}</p>
      ${acknowledgement.adjustment ? `<p>${esc(describeAdjustment(acknowledgement.adjustment))}</p>` : ''}
      <p>Receipt <code>${esc(acknowledgement.receipt)}</code></p>
      <p>${studioContact}</p><button class="btn full" type="button" data-action="close">Done</button></div>`);
    panel.querySelector('.feedback-result button').focus();
  }

  async function open(template) {
    if (template && !sending) {
      acknowledgement = undefined;
      if (draft.category !== 'game-bug') draft = { category: 'game-bug', message: '' };
    }
    const templateReference = template
      ? `<p class="panel-note">Template <code>${esc(template.id)}</code> · ${esc(template.area)}</p>` : '';
    if (acknowledgement) return receipt();
    if (sending) {
      openPanel('Player feedback', '<p role="status" data-feedback-pending>Sending your feedback…</p>');
      return;
    }
    openPanel('Player feedback', '<p role="status" data-feedback-loading>Checking feedback availability…</p>');
    const loading = panel.querySelector('[data-feedback-loading]');
    let status;
    try {
      status = await feedbackApi();
    } catch {
      status = { enabled: false };
    }
    if (!panel.open || !loading.isConnected) return;
    if (!status.enabled || status.provider !== 'zendesk') {
      const contact = template
        ? `<a href="${esc(templateReportLink(template.id, template.area))}">Email this layout report</a>`
        : studioContact;
      openPanel('Player feedback', `<p class="panel-note">In-game feedback is currently closed. ${contact}.</p>${templateReference}`);
      return;
    }
    if (acknowledgement) return receipt();
    const eventId = lastDiagnosticId();
    openPanel('Player feedback', `<form id="feedback-form" class="panel-form">
      ${templateReference}
      <label for="feedback-topic">What would you like to report?</label>
      <select id="feedback-topic" name="category">${feedbackTopics.map(({ id, label }) =>
        `<option value="${esc(id)}">${esc(label)}</option>`).join('')}</select>
      <fieldset class="feedback-adjustment" hidden><legend>Requested change</legend>
        <div><label for="feedback-area">Game area</label><select id="feedback-area" name="area">${Object.entries(adjustmentTargets).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></div>
        <div><label for="feedback-setting">Setting</label><select id="feedback-setting" name="setting">${Object.entries(adjustmentProperties).map(([key, { label }]) => `<option value="${key}">${label}</option>`).join('')}</select></div>
        <div><label for="feedback-value">Requested value</label><select id="feedback-value" name="size"></select></div>
      </fieldset>
      ${status.allowText ? '<label for="feedback-message">Details (optional)</label><textarea id="feedback-message" name="message" rows="4" maxlength="500" aria-describedby="feedback-hint"></textarea><p class="panel-note" id="suggestion-hint" hidden>Requests such as “Please make the chat text bigger” can change the game automatically when other players ask for the same thing.</p>' : ''}
      ${eventId ? '<label class="feedback-incident"><input type="checkbox" name="attach"> Include the reference for my recent game error</label>' : ''}
      <p class="panel-note" id="feedback-hint">Your report goes to the studio’s Zendesk inbox. Leave out links, contact details and recovery keys.</p>
      ${status.ownerEnabled && status.allowText ? `<details class="feedback-owner"><summary>Studio owner</summary>
        <label for="owner-passphrase">Owner passphrase</label><input type="password" id="owner-passphrase" name="ownerPassphrase" maxlength="128" autocomplete="off">
        <label for="owner-pairing">One-time pairing code${ownerDevice() ? ' (only to replace this device)' : ' (first use)'}</label>
        <input type="password" id="owner-pairing" name="ownerPairing" maxlength="64" autocomplete="off" spellcheck="false">
        <button class="btn" type="button" name="pairOwner">Pair this browser</button>
        <span data-owner-pair-state role="status"></span>
        <label class="feedback-incident"><input type="checkbox" name="ownerIntent"> Queue my request for a production build</label>
      </details>` : ''}
      <button class="btn lime" type="submit">Send feedback</button></form>`);
    const form = panel.querySelector('#feedback-form');
    let pairing = false;
    async function pairBrowser(pairingCode, passphrase) {
      const paired = await feedbackApi('/owner/pair', { pairingCode, passphrase });
      if (typeof paired.deviceToken !== 'string' || !/^[a-f0-9]{64}$/.test(paired.deviceToken))
        throw new Error('Pairing could not be confirmed.');
      tabDevice = paired.deviceToken;
      let note = 'This browser is paired.';
      try { localStorage.setItem(deviceKey, tabDevice); } catch { note = 'Paired for this page session.'; }
      form.elements.ownerPairing.value = '';
      form.querySelector('label[for=owner-pairing]').textContent = 'One-time pairing code (only to replace this device)';
      form.querySelector('[data-owner-pair-state]').textContent = note;
    }
    if (form.elements.pairOwner) form.elements.pairOwner.onclick = async () => {
      if (sending || pairing) return;
      const error = panel.querySelector('.panel-error');
      const passphrase = form.elements.ownerPassphrase.value;
      const code = form.elements.ownerPairing.value.trim();
      if (!passphrase || !/^[0-9a-f]{64}$/.test(code)) {
        error.textContent = 'Enter the owner passphrase and the one-time pairing code.';
        return;
      }
      error.textContent = '';
      pairing = true;
      form.elements.pairOwner.disabled = true;
      try {
        await pairBrowser(code, passphrase);
        form.elements.ownerPassphrase.value = '';
      } catch (failure) {
        error.textContent = failure.name === 'Error' ? failure.message : 'Connection interrupted. Retry pairing.';
      } finally {
        pairing = false;
        form.elements.pairOwner.disabled = false;
      }
    };
    form.elements.category.value = draft.category;
    if (form.elements.message) form.elements.message.value = draft.message;
    const { area, setting, size } = form.elements;
    area.value = adjustment.target;
    setting.value = adjustment.property;
    function setValueOptions() {
      const options = adjustmentProperties[setting.value];
      size.replaceChildren(...options.values.map(value => new Option(value + options.unit, String(value))));
      if (options.values.includes(adjustment.value)) size.value = String(adjustment.value);
    }
    setValueOptions();
    const remember = () => {
      draft = { category: form.elements.category.value, message: form.elements.message?.value || '' };
      if (form.elements.attach) form.elements.attach.closest('label').hidden = draft.category !== 'game-bug';
      if (form.elements.message) {
        const suggestion = draft.category === 'suggestion';
        form.querySelector('#suggestion-hint').hidden = !suggestion;
        form.elements.message.placeholder = suggestion ? 'What would you like to change?' : 'What happened, and what did you expect?';
        form.elements.message.setAttribute('aria-describedby', suggestion ? 'suggestion-hint feedback-hint' : 'feedback-hint');
      }
      form.querySelector('fieldset').hidden = draft.category !== 'adjust-interface';
      if (setting.value !== adjustment.property) setValueOptions();
      adjustment = { target: area.value, property: setting.value, value: Number(size.value) };
    };
    remember();
    form.addEventListener('input', remember);
    if (template && form.elements.message) form.elements.message.focus();
    else form.elements.category.focus();
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (sending || pairing) return;
      remember();
      const payload = { provider: 'zendesk', category: draft.category, message: draft.message.trim() };
      if (payload.category === 'game-bug' && form.elements.attach?.checked && eventId) payload.eventId = eventId;
      if (payload.category === 'game-bug' && template) payload.template = template;
      if (payload.category === 'adjust-interface') payload.adjustment = adjustment;
      const ownerIntent = form.elements.ownerIntent?.checked === true;
      const ownerPassphrase = form.elements.ownerPassphrase?.value || '';
      const pairingCode = form.elements.ownerPairing?.value.trim() || '';
      const error = panel.querySelector('.panel-error');
      if (!ownerIntent && (ownerPassphrase || pairingCode)) {
        error.textContent = 'Select the owner request checkbox to queue a production build.';
        return;
      }
      if (ownerIntent && (!ownerPassphrase || !(pairingCode || ownerDevice()) || !payload.message)) {
        error.textContent = 'Enter the change, your owner passphrase and, on first use, a pairing code.';
        return;
      }
      const signature = JSON.stringify([ownerIntent, payload]);
      if (attempt?.signature !== signature) attempt = { id: crypto.randomUUID(), signature };
      const controls = Array.from(form.elements);
      controls.forEach((control) => { control.disabled = true; });
      form.setAttribute('aria-busy', 'true');
      error.textContent = '';
      sending = true;
      try {
        if (ownerIntent && pairingCode) await pairBrowser(pairingCode, ownerPassphrase);
        const report = { ...payload, attemptId: attempt.id };
        const result = ownerIntent
          ? await feedbackApi('/owner/submit', {intent:'implement',report,passphrase:ownerPassphrase},ownerDevice())
          : await feedbackApi('', report);
        if (result.received !== true || result.receipt !== attempt.id) throw new Error('Receipt unavailable. Retry to confirm your report.');
        if (ownerIntent && result.ownerJob !== attempt.id) throw new Error('Owner job unavailable. Retry to confirm your request.');
        acknowledgement = { receipt: result.receipt, reply: ownerIntent
          ? 'Your request is queued for a production build. Its support ticket uses the same receipt.'
          : feedbackTopics.find((topic) => topic.id === payload.category).reply, adjustment: payload.adjustment };
        draft = { category: 'game-bug', message: '' };
        attempt = null;
        if (panel.open && panel.querySelector('#feedback-form, [data-feedback-pending]')) receipt();
        refreshConfig(true);
      } catch (failure) {
        const message = failure.name === 'Error' ? failure.message : 'Connection interrupted. Your draft is here. Try again.';
        if (form.isConnected) error.textContent = message;
        else if (panel.open && panel.querySelector('[data-feedback-pending]')) {
          sending = false;
          await open(template);
          if (panel.querySelector('#feedback-form')) panel.querySelector('.panel-error').textContent = message;
        }
      } finally {
        sending = false;
        controls.forEach((control) => { control.disabled = false; });
        form.removeAttribute('aria-busy');
      }
    };
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-report-template]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    link.closest('.ms-export')?.close();
    open({ id: link.dataset.reportTemplate, area: link.dataset.templateArea });
  });
  panel.addEventListener('close', () => {
    if (panel.querySelector('.feedback-result')) acknowledgement = undefined;
  });
  return { open };
}
