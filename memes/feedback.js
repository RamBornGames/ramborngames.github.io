import { templateReportLink } from './meme-card.js?v=10';
import { templateReference } from './catalog.js?v=10';
import { collectReportContext } from './report-context.js';
import { feedbackTopics } from './feedback-catalog.js?v=2';
import { applyAdjustments } from './feedback-adjustments.js';
import { lastDiagnosticId } from './diagnostics.js?v=10';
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
  // The previous client stored a paired credential here. Retire it on both game origins.
  try { localStorage.removeItem('meme-social:owner-device:v1'); } catch { /* Storage is optional. */ }
  const playerDraft = { bug: false, message: '' };
  let templateDraft;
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
      <p>Receipt <code>${esc(acknowledgement.receipt)}</code></p>
      <p>${studioContact}</p><button class="btn full" type="button" data-action="close">Done</button></div>`);
    panel.querySelector('.feedback-result button').focus();
  }

  async function open(template, context = collectReportContext(template?.area, template?.id)) {
    if (template && !sending) {
      acknowledgement = undefined;
      if (!templateDraft || templateDraft.id !== template.id || templateDraft.area !== template.area)
        templateDraft = { id: template.id, area: template.area, bug: true, message: '' };
    }
    const draft = template ? templateDraft : playerDraft;
    if (attempt?.draft === draft) context = attempt.context;
    const id = template?.id || context.templateId;
    const area = template?.area || context.templateArea || context.view;
    const reference = id ? `<p class="panel-note">Template ${esc(templateReference(id))} · ${esc(area)}</p>` : '';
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
      const contact = id
        ? `<a href="${esc(templateReportLink(id, area))}">Email this layout report</a>`
        : studioContact;
      openPanel('Player feedback', `<p class="panel-note">In-game feedback is currently closed. ${contact}.</p>${reference}`);
      return;
    }
    if (acknowledgement) return receipt();
    const eventId = lastDiagnosticId(context?.session);
    const live = status.ownerPublishEnabled === true;
    const ownerAction = live ? 'Build and publish live' : 'Queue private build';
    openPanel('Player feedback', `<form id="feedback-form" class="panel-form">
      ${status.allowText ? `<label for="feedback-message">Your feedback</label>
      <textarea id="feedback-message" name="message" rows="4" maxlength="500" required aria-describedby="feedback-hint"></textarea>
      <p class="panel-note" id="feedback-hint">Your message goes to the studio’s Zendesk inbox. Leave out links, contact details and recovery keys.</p>` : '<p class="panel-note">The studio is currently accepting reports by type only in its Zendesk inbox.</p>'}
      <p class="panel-note">Your report includes a temporary support reference, browser and screen details, and the current game view.</p>
      ${reference}
      <label class="feedback-incident"><input type="checkbox" name="bug"> This is a bug</label>
      <div data-bug-context hidden>
        ${eventId ? '<label class="feedback-incident"><input type="checkbox" name="attach"> Include the reference for my recent game error</label>' : ''}
      </div>
      <button class="btn lime" type="submit" name="sendFeedback">Send feedback</button>
      ${status.ownerEnabled && status.allowText ? `<details class="feedback-owner"><summary>Studio owner</summary>
        <label for="owner-passphrase">Owner passphrase</label>
        <input type="password" id="owner-passphrase" name="ownerPassphrase" maxlength="128" autocomplete="off" spellcheck="false">
        ${live ? '<p class="panel-note">Submitting with your passphrase authorizes a verified change on both game sites. To undo the latest owner patch, write “Roll back the most recent patch” in Your feedback.</p>' : ''}
        <button class="btn" type="submit" name="queueBuild">${ownerAction}</button>
      </details>` : ''}</form>`);
    const form = panel.querySelector('#feedback-form');
    const { bug, message, attach, ownerPassphrase, queueBuild } = form.elements;
    function showBugContext() {
      form.querySelector('[data-bug-context]').hidden = !bug.checked || !eventId;
      if (!bug.checked && attach) attach.checked = false;
    }
    if (message) {
      message.value = draft.message;
      message.oninput = () => { draft.message = message.value; };
    }
    bug.checked = draft.bug;
    showBugContext();
    (message || bug).focus();
    bug.onchange = () => { draft.bug = bug.checked; showBugContext(); };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (sending) return;
      const passphrase = ownerPassphrase?.value || '';
      const ownerIntent = Boolean(queueBuild && (event.submitter === queueBuild || passphrase.length > 0));
      const error = panel.querySelector('.panel-error');
      const payload = { provider: 'zendesk', category: bug.checked ? 'game-bug' : 'suggestion', context };
      if (message) payload.message = message.value.trim();
      if (message && !payload.message) {
        error.textContent = 'Write a message before sending.';
        message.focus();
        return;
      }
      if (ownerIntent && !passphrase) {
        error.textContent = 'Enter the owner passphrase to submit this request.';
        ownerPassphrase.focus();
        return;
      }
      if (passphrase && payload.message.includes(passphrase)) {
        error.textContent = 'Remove the owner passphrase from the feedback message.';
        message.focus();
        return;
      }
      if (bug.checked && attach?.checked && eventId && eventId === lastDiagnosticId(context?.session)) payload.eventId = eventId;
      if (bug.checked && template) payload.template = {id: template.id, area: template.area};
      const signature = JSON.stringify([ownerIntent && (live ? 'publish' : 'implement'), payload]);
      if (attempt?.signature !== signature) attempt = { id: crypto.randomUUID(), signature, draft, context };
      const controls = Array.from(form.elements);
      controls.forEach((control) => { control.disabled = true; });
      form.setAttribute('aria-busy', 'true');
      error.textContent = '';
      sending = true;
      try {
        const report = { ...payload, attemptId: attempt.id };
        const result = ownerIntent
          ? await feedbackApi('/owner/submit', { intent: live ? 'publish' : 'implement', report, passphrase })
          : await feedbackApi('', report);
        if (result.received !== true || result.receipt !== attempt.id) throw new Error('Receipt unavailable. Retry to confirm your report.');
        if (ownerIntent && (result.ownerJob !== attempt.id || (live && !['publish', 'rollback'].includes(result.intent))))
          throw new Error('Owner job unavailable. Retry to confirm your request.');
        let reply = feedbackTopics.find((topic) => topic.id === payload.category).reply;
        if (ownerIntent) {
          if (result.intent === 'rollback') {
            reply = 'Rollback queued for owner release ' + result.targetJobId + '. Both game sites will be checked after restoration.';
          } else {
            reply = live ? 'Your change is queued for both game sites. The studio Mac will open its Codex chat when work starts.'
              : 'Your request is queued for a private build. Its support ticket uses the same receipt.';
          }
        }
        acknowledgement = { receipt: result.receipt, reply };
        draft.message = '';
        draft.bug = Boolean(template);
        if (ownerPassphrase) ownerPassphrase.value = '';
        attempt = null;
        if (panel.open && panel.querySelector('#feedback-form, [data-feedback-pending]')) receipt();
        refreshConfig(true);
      } catch (failure) {
        const message = failure.name === 'Error' ? failure.message : 'Connection interrupted. Your draft is here. Try again.';
        if (form.isConnected) error.textContent = message;
        else if (panel.open && panel.querySelector('[data-feedback-pending]')) {
          sending = false;
          await open(template, context);
          const retry = panel.querySelector('#feedback-form');
          if (retry) {
            panel.querySelector('.panel-error').textContent = message;
            if (ownerIntent && retry.elements.ownerPassphrase) {
              retry.querySelector('.feedback-owner').open = true;
              retry.elements.ownerPassphrase.value = passphrase;
            }
          }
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
    const template = { id: link.dataset.reportTemplate, area: link.dataset.templateArea };
    const context = collectReportContext(template.area, template.id);
    link.closest('.ms-export')?.close();
    open(template, context);
  });
  panel.addEventListener('close', () => {
    if (panel.querySelector('.feedback-result')) acknowledgement = undefined;
  });
  return { open };
}
