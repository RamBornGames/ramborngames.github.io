// Wrap long unbroken captions too. Emoji and other Unicode code points stay intact.
function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.trim().split(/\s+/u).filter(Boolean)) {
    const combined = line ? line + ' ' + word : word;
    if (ctx.measureText(combined).width <= width) {
      line = combined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const character of word) {
      if (line && ctx.measureText(line + character).width > width) {
        lines.push(line);
        line = '';
      }
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function composition(template, lines) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('The browser could not create the image.');
  const width = 800, artHeight = 600, lineHeight = 53;
  const font = 'bold 45px Arial, sans-serif';
  ctx.font = font;
  const rows = [0, 1].map((i) => wrap(ctx, lines[i] || '', width - 54));
  const band = (group) => group.length ? group.length * lineHeight + 28 : 0;
  const top = band(rows[0]);
  const credit = template.attribution;
  canvas.width = width;
  // H.264 requires even dimensions.
  canvas.height = 2 * Math.ceil((top + artHeight + band(rows[1]) + (credit ? 27 : 0)) / 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, canvas.height);
  ctx.font = font;
  ctx.fillStyle = '#191822';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  rows.forEach((group, i) => {
    const y = (i ? top + artHeight : 0) + 14 + lineHeight / 2;
    group.forEach((line, n) => ctx.fillText(line, width / 2, y + n * lineHeight));
  });
  if (credit) {
    ctx.font = '15px Arial, sans-serif';
    ctx.fillText(credit + ' · creativecommons.org/licenses/by/3.0', width / 2, canvas.height - 13, width - 20);
  }
  function draw(media) {
    const w = media.videoWidth || media.naturalWidth, h = media.videoHeight || media.naturalHeight;
    const scale = Math.max(width / w, artHeight / h);
    const sw = width / scale, sh = artHeight / scale;
    ctx.drawImage(media, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, top, width, artHeight);
  }
  return { canvas, draw };
}

function recordClip(video, layout, type, signal) {
  const { canvas, draw } = layout;
  const stream = canvas.captureStream(25);
  return new Promise((resolve, reject) => {
    let recorder, frame, timer;
    const chunks = [];
    function stop() {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    }
    function cleanup() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      signal.removeEventListener('abort', cancel);
      video.onended = video.onerror = null;
      video.pause();
      stream.getTracks().forEach((track) => track.stop());
    }
    function fail(error) {
      cleanup();
      stop();
      reject(error);
    }
    function cancel() { fail(new DOMException('Export closed', 'AbortError')); }
    function paint() {
      draw(video);
      if (!video.ended) frame = requestAnimationFrame(paint);
    }
    try {
      signal.throwIfAborted();
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2000000 });
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => fail(new Error('The browser could not encode this clip.'));
      recorder.onstop = () => {
        cleanup();
        if (chunks.length) resolve(new Blob(chunks, { type: type.split(';')[0] }));
        else reject(new Error('The video encoder produced an empty file.'));
      };
      signal.addEventListener('abort', cancel, { once: true });
      video.onended = () => { draw(video); stop(); };
      video.onerror = () => fail(new Error('The source video could not play.'));
      timer = setTimeout(() => fail(new Error('Keep this tab open while preparing a video.')), 30000);
      draw(video);
      recorder.start();
      video.play().then(() => { if (!signal.aborted) paint(); }, fail);
    } catch (error) { fail(error); }
  });
}

function control(label, action, secondary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'acct-button' + (secondary ? ' acct-secondary' : '');
  button.textContent = label;
  button.onclick = action;
  return button;
}

export function openExport(template, lines) {
  const dialog = document.createElement('dialog');
  dialog.className = 'acct-dialog ms-export';
  dialog.setAttribute('aria-label', 'Export meme');
  dialog.innerHTML = '<div class="ms-export-body"><h2>Export meme</h2><div class="ms-export-preview"></div><p role="status" aria-live="polite"></p><div class="ms-export-actions"></div></div>';
  const preview = dialog.querySelector('.ms-export-preview');
  const actions = dialog.querySelector('.ms-export-actions');
  const status = dialog.querySelector('[role=status]');
  const close = control('Close', () => dialog.close(), true);
  dialog.firstElementChild.append(close);
  document.body.append(dialog);
  dialog.showModal();
  const aborter = new AbortController();
  let href;
  dialog.addEventListener('close', () => {
    aborter.abort();
    if (href) setTimeout(() => URL.revokeObjectURL(href), 30000);
    dialog.remove();
  }, { once: true });

  const clip = template.exportVideo || (template.src.endsWith('.mp4') ? template.src : '');
  const mime = clip && globalThis.MediaRecorder && HTMLCanvasElement.prototype.captureStream &&
    ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp8'].find((t) => MediaRecorder.isTypeSupported(t));
  let imageFile;
  function offer(file) {
    if (!dialog.open) return;
    if (href) URL.revokeObjectURL(href);
    href = URL.createObjectURL(file);
    actions.replaceChildren();
    const isImage = file.type === 'image/png';
    const item = document.createElement(isImage ? 'img' : 'video');
    if (isImage) item.alt = 'Your captioned meme. Touch and hold to save the image.';
    else { item.controls = true; item.playsInline = true; }
    item.src = href;
    preview.replaceChildren(item);
    const link = document.createElement('a');
    link.href = href;
    link.download = file.name;
    link.className = 'acct-button acct-secondary';
    link.textContent = 'Download ' + file.name.split('.').pop().toUpperCase();
    const canShare = navigator.canShare?.({ files: [file] }) && navigator.share;
    if (canShare) {
      const share = control('Share or save to Photos', async () => {
        try { await navigator.share({ files: [file] }); }
        catch (error) {
          if (error.name !== 'AbortError') status.textContent = 'Sharing is unavailable here. Use the download button below.';
        }
      });
      actions.append(share);
    }
    actions.append(link);
    status.textContent = canShare
      ? 'On iPhone or iPad, open the share sheet and choose ' + (isImage ? 'Save Image.' : 'Save Video.')
      : (isImage ? 'Download the PNG, or touch and hold the image to save it.' : 'Your captioned video is ready to download.');
    if (isImage && mime) actions.append(control('Prepare captioned video', prepareVideo, true));
    if (!isImage) actions.append(control('Use PNG instead', () => offer(imageFile), true));
  }

  async function prepareVideo() {
    actions.replaceChildren();
    status.textContent = 'Preparing your captioned video…';
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    // Keep the source visible so WebKit can play it inline.
    preview.replaceChildren(video);
    try {
      await new Promise((resolve, reject) => {
        const signal = aborter.signal;
        const fail = () => finish(new Error('The video could not load.'));
        const timeout = setTimeout(fail, 15000);
        function finish(error) {
          clearTimeout(timeout);
          signal.removeEventListener('abort', fail);
          video.onloadeddata = video.onerror = null;
          if (error) reject(error);
          else resolve();
        }
        signal.addEventListener('abort', fail, { once: true });
        video.onloadeddata = () => finish();
        video.onerror = fail;
        video.src = clip;
      });
      const blob = await recordClip(video, composition(template, lines), mime, aborter.signal);
      offer(new File([blob], 'meme-social-' + template.id + (blob.type === 'video/mp4' ? '.mp4' : '.webm'), { type: blob.type }));
    } catch {
      if (dialog.open) { offer(imageFile); status.textContent = 'Video export could not finish here. Your captioned PNG is ready.'; }
    } finally { video.removeAttribute('src'); video.load(); }
  }
  status.textContent = 'Preparing your image…';
  (async () => {
    const image = new Image();
    image.src = template.poster || template.src;
    await image.decode();
    if (!dialog.open) return;
    const layout = composition(template, lines);
    layout.draw(image);
    const blob = await new Promise((resolve) => layout.canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Empty PNG');
    imageFile = new File([blob], 'meme-social-' + template.id + '.png', { type: 'image/png' });
    offer(imageFile);
  })().catch(() => { status.textContent = 'This meme could not load. Close and try again.'; });
}
