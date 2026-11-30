import { sanitizeReportContext } from './report-context-schema.js';

const sessionLifetime = 30 * 60_000;
let session, sessionExpires = 0;
let room, deadline;
let app = {};
let lastAction;
let release, releaseRequest;

// A fresh page gets its own reference. It grants no access and never enters
// browser storage, cookies, links, or gameplay requests.
function sessionReference(now) {
  if (!session || now >= sessionExpires) {
    const bytes = new Uint8Array(12);
    if (!globalThis.crypto?.getRandomValues) return undefined;
    crypto.getRandomValues(bytes);
    session = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    sessionExpires = now + sessionLifetime;
  }
  return session;
}

export function loadReportRelease() {
  if (!releaseRequest) {
    // Production frontend artifacts carry the revision alongside index.html.
    // Local development or an older deployment may have no marker.
    releaseRequest = (async () => {
      try {
        const response = await fetch('/memes/source-revision.txt', {
          credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
          signal: AbortSignal.timeout(1500),
        });
        if (!response.ok || Number(response.headers.get('Content-Length')) > 100) return;
        const value = (await response.text()).trim();
        if (/^[a-f0-9]{40}$/.test(value)) {
          release = value;
          return release;
        }
      } catch { /* Reporting works with the context available on this device. */ }
    })();
  }
  return releaseRequest;
}

export function setReportApp(catalogVersion, authenticated) {
  app = { catalogVersion, authenticated };
}

export function setReportRoom(snapshot) {
  room = undefined;
  deadline = undefined;
  if (!snapshot || !Array.isArray(snapshot.players)) return;
  const { phase, mode, round, rounds, players, me, hostId, spectating, templateId, entry } = snapshot;
  const templateArea = phase === 'create' ? 'editor' : phase === 'vote' ? 'reveal' : undefined;
  room = {
    phase, mode, round, rounds, role: spectating ? 'spectator' : me && me === hostId ? 'host' : 'player',
    players: players.length, connectedPlayers: players.filter((p) => p.connected).length,
    templateArea, templateId: phase === 'create' ? templateId : phase === 'vote' ? entry?.templateId : undefined,
  };
  if (Number.isFinite(snapshot.deadline) && Number.isFinite(snapshot.serverTime))
    deadline = Date.now() + snapshot.deadline - snapshot.serverTime;
}

// Store only the intention's name, never its payload. A late response cannot
// replace the outcome of a newer action. Successful polls do not erase it.
export function startReportAction(action) {
  const current = { action, outcome: 'pending', at: Date.now() };
  lastAction = current;
  return (outcome, httpStatus) => {
    if (lastAction === current) Object.assign(current, { outcome, httpStatus, at: Date.now() });
  };
}

function browserDetails(userAgent) {
  const ua = (typeof userAgent === 'string' ? userAgent : '').slice(0, 512);
  const browsers = [
    ['Edge', /\bEdg(?:e|A|iOS)?\/(\d+)/i],
    ['Opera', /\b(?:OPR|OPiOS)\/(\d+)/i],
    ['Firefox', /\b(?:Firefox|FxiOS)\/(\d+)/i],
    ['Chrome', /\b(?:Chrome|Chromium|CriOS)\/(\d+)/i],
    ['Safari', /\bVersion\/(\d+)[^\n]*\bSafari\//i],
  ];
  const os = /iPhone|iPad|iPod|Macintosh.*Mobile\//i.test(ua) ? 'iOS'
    : /Android/i.test(ua) ? 'Android' : /CrOS/i.test(ua) ? 'ChromeOS'
    : /Windows/i.test(ua) ? 'Windows' : /Mac OS X/i.test(ua) ? 'macOS'
    : /Linux/i.test(ua) ? 'Linux' : 'Other';
  const device = /iPad|Tablet|Macintosh.*Mobile\//i.test(ua) || (os === 'Android' && !/Mobile/i.test(ua)) ? 'tablet'
    : /Mobile|iPhone|iPod/i.test(ua) ? 'phone'
    : ['ChromeOS', 'Windows', 'macOS', 'Linux'].includes(os) ? 'desktop' : 'other';
  for (const [browser, pattern] of browsers) {
    const match = pattern.exec(ua);
    if (match) return { os, device, browser, browserMajor: Number(match[1]) };
  }
  return { os, device, browser: 'Other' };
}

function currentView() {
  const exportDialog = document.querySelector('dialog.ms-export[open]');
  if (exportDialog) return { view: 'export', templateId: exportDialog.querySelector('[data-report-template]')?.dataset.reportTemplate };
  if (document.querySelector('#account-dialog[open]')) return { view: 'account' };
  const panel = document.querySelector('#panel[open]');
  if (panel) {
    const practice = panel.querySelector('[data-template-practice]');
    if (practice) return { view: 'editor', templateId: practice.dataset.templatePractice };
    if (panel.querySelector('[data-template-list]')) return { view: 'gallery' };
    if (panel.querySelector('.meme-library')) return { view: 'library' };
    if (panel.querySelector('.room-list')) return { view: 'lobbies' };
    if (panel.querySelector('#create-form, #join-form')) return { view: 'host' };
    if (panel.querySelector('#feedback-form, .feedback-result, [data-feedback-loading], [data-feedback-pending]')) return { view: 'feedback' };
  }
  if (!room) return { view: 'home' };
  if (room.phase === 'create' && room.role === 'spectator') return { view: 'room' };
  if (room.templateArea) return { view: room.templateArea, templateId: room.templateId };
  return { view: ['results', 'finished'].includes(room.phase) ? 'recap' : 'room' };
}

export function collectReportContext(area, templateId) {
  const now = Date.now();
  const current = area ? { view: area, templateId } : currentView();
  const viewportBucket = (size) => size > 0 ? Math.min(4000, Math.max(100, Math.round(size / 100) * 100)) : undefined;
  const feedbackVersion = document.documentElement.dataset.feedbackVersion;
  // Keep a room's phase and counts available in overlays, without attributing
  // an unrelated room image to a library, gallery or account report.
  return sanitizeReportContext({
    schemaVersion: 1, session: sessionReference(now), ...app, ...room,
    ...browserDetails(navigator.userAgent), surface: location.origin === 'https://ramborngames.github.io' ? 'pages'
      : location.origin === 'https://ramseyfireborngames.com' ? 'studio' : 'local',
    release, feedbackVersion: feedbackVersion === undefined ? undefined : Number(feedbackVersion),
    viewportWidth: viewportBucket(window.innerWidth), viewportHeight: viewportBucket(window.innerHeight),
    online: navigator.onLine, visibility: document.visibilityState,
    secondsLeft: deadline === undefined ? undefined : Math.max(0, Math.round((deadline - now) / 5000) * 5),
    ...(lastAction && now - lastAction.at < 60_000 && {
      action: lastAction.action, outcome: lastAction.outcome, httpStatus: lastAction.httpStatus,
    }),
    view: current.view, templateId: current.templateId,
    templateArea: current.templateId ? current.view : undefined,
  });
}
