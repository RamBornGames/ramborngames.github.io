const modules = new Set([
  'account.js', 'app.js', 'caption-art.js', 'catalog.js', 'diagnostics.js', 'export.js', 'feedback.js', 'feedback-catalog.js',
  'feedback-adjustments.js', 'game.js', 'library.js', 'meme-card.js', 'reactions.js', 'stills.js',
  'imgflip-templates.js', 'reddit-templates.js', 'ranked-layouts.js', 'template-gallery.js', 'template-layouts.js', 'transport.js', 'ui.js',
]);

let lastEventId = null;
export function lastDiagnosticId() {
  return lastEventId;
}

// The Worker applies the same file and source-position constraints to incoming reports.
export function validBrowserFault({ kind, file, line, column }) {
  return ['exception', 'rejection'].includes(kind) && modules.has(file) &&
    Number.isInteger(line) && line > 0 && line <= 100_000 &&
    Number.isInteger(column) && column >= 0 && column <= 100_000;
}

export function browserFault(kind, filename, line, column, origin) {
  try {
    const url = new URL(filename);
    if (url.origin !== origin || !url.pathname.startsWith('/memes/')) return null;
    const fault = { kind, file: url.pathname.slice('/memes/'.length), line, column };
    return validBrowserFault(fault) ? fault : null;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined') {
  const endpoint = location.origin === 'https://ramborngames.github.io'
    ? 'https://ramseyfireborngames.com/memes/api/diagnostics' : '/memes/api/diagnostics';
  const reported = new Set();
  function report(fault) {
    if (!fault || reported.has(fault.file) || reported.size >= 3) return;
    reported.add(fault.file);
    const version = document.documentElement.dataset.feedbackVersion;
    if (/^(?:0|[1-9]\d{0,8})$/.test(version)) fault.version = Number(version);
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fault),
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    }).then(async (result) => {
      if (result.status !== 200) return;
      const { eventId } = await result.json();
      if (typeof eventId === 'string' && /^[a-f0-9]{32}$/.test(eventId)) lastEventId = eventId;
    }).catch(() => {});
  }
  window.addEventListener('error', (e) => {
    report(browserFault('exception', e.filename, e.lineno, e.colno, location.origin));
  });
  window.addEventListener('unhandledrejection', (e) => {
    if (!(e.reason instanceof Error) || typeof e.reason.stack !== 'string') return;
    for (const frame of e.reason.stack.slice(0, 4096).split('\n')) {
      const match = /(https?:\/\/[^()\s]+?\.js(?:\?[^()\s]*)?):(\d{1,6}):(\d{1,6})\)?$/.exec(frame);
      if (!match) continue;
      const fault = browserFault('rejection', match[1], Number(match[2]), Number(match[3]), location.origin);
      if (fault) {
        report(fault);
        return;
      }
    }
  });
}
