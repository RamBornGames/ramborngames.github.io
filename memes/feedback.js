import { templateReportLink } from './meme-card.js?v=7';
import { feedbackTopics } from './feedback-catalog.js';
import { adjustmentProperties, adjustmentTargets, applyAdjustments, describeAdjustment } from './feedback-adjustments.js';
import { lastDiagnosticId } from './diagnostics.js?v=7';
import { isPages, studioOrigin } from './transport.js';
import { esc } from './ui.js';

// Reports work for guests. Use a separate transport so a signed-in player's
// cookies, room invite and profile-session header never travel with a report.
async function feedbackApi(path = '', payload) {
  const response = await fetch((isPages ? studioOrigin : '') + '/memes/api/feedback' + path, {
    method: payload ? 'POST' : 'GET',
    ...(payload && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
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
      <button class="btn lime" type="submit">Send feedback</button></form>`);
    const form = panel.querySelector('#feedback-form');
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
      if (sending) return;
      remember();
      const payload = { provider: 'zendesk', category: draft.category, message: draft.message.trim() };
      if (payload.category === 'game-bug' && form.elements.attach?.checked && eventId) payload.eventId = eventId;
      if (payload.category === 'game-bug' && template) payload.template = template;
      if (payload.category === 'adjust-interface') payload.adjustment = adjustment;
      const signature = JSON.stringify(payload);
      if (attempt?.signature !== signature) attempt = { id: crypto.randomUUID(), signature };
      const controls = Array.from(form.elements);
      controls.forEach((control) => { control.disabled = true; });
      form.setAttribute('aria-busy', 'true');
      const error = panel.querySelector('.panel-error');
      error.textContent = '';
      sending = true;
      try {
        const result = await feedbackApi('', { ...payload, attemptId: attempt.id });
        if (result.received !== true || result.receipt !== attempt.id) throw new Error('Receipt unavailable. Retry to confirm your report.');
        acknowledgement = { receipt: result.receipt, reply: feedbackTopics.find((topic) => topic.id === payload.category).reply, adjustment: payload.adjustment };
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
