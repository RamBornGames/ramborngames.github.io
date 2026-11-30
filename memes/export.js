import { artWidth } from './template-layouts.js?v=7';
import { captionArtHeight, drawCaptionBoxes, wrapCaption } from './caption-art.js?v=7';
import { reportTemplate, templateSourceLink } from './meme-card.js?v=10';
import { isPages, studioOrigin } from './transport.js';

async function loadExportSource(template, role, url, signal, load) {
  const endpoint = (isPages ? studioOrigin : '') + '/memes/api/template-media/' + encodeURIComponent(template.id) + '/' + role;
  // Imgflip MP4s allow embedding, but only Imgflip's origin can read video frames directly.
  if (role === 'video' && template.gifRank && url.startsWith('https://i.imgflip.com/') && url.endsWith('.mp4')) {
    return load(endpoint);
  }
  try {
    return await load(url);
  } catch (error) {
    if (!url.startsWith('https://')) throw error;
    signal.throwIfAborted();
    // Some CDNs allow a visible embed but restrict reads by a canvas or decoder.
    return load(endpoint);
  }
}

function composition(template, lines) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('The browser could not create the image.');
  const width = artWidth, height = captionArtHeight(template), lineHeight = 53;
  const font = 'bold 45px Arial, sans-serif';
  ctx.font = font;
  const rows = template.boxes ? [[], []] : [0, 1].map((i) => {
    const text = lines[i]?.trim();
    return text ? wrapCaption(ctx, text, width - 54) : [];
  });
  const band = (group) => group.length ? group.length * lineHeight + 28 : 0;
  const top = band(rows[0]);
  const credit = template.attribution;
  canvas.width = width;
  // H.264 requires even dimensions.
  canvas.height = 2 * Math.ceil((top + height + band(rows[1]) + (credit ? 27 : 0)) / 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, canvas.height);
  ctx.font = font;
  ctx.fillStyle = '#191822';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  rows.forEach((group, i) => {
    const y = (i ? top + height : 0) + 14 + lineHeight / 2;
    group.forEach((line, n) => ctx.fillText(line, width / 2, y + n * lineHeight));
  });
  if (credit) {
    ctx.font = '15px Arial, sans-serif';
    ctx.fillText(credit + ' · creativecommons.org/licenses/by/3.0', width / 2, canvas.height - 13, width - 20);
  }
  let overlay;
  if (template.boxes) {
    overlay = document.createElement('canvas');
    overlay.width = width;
    overlay.height = height;
    drawCaptionBoxes(overlay.getContext('2d'), template.boxes, lines);
  }
  function draw(media) {
    const w = media.videoWidth || media.naturalWidth || media.displayWidth;
    const h = media.videoHeight || media.naturalHeight || media.displayHeight;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, top, width, height);
    if (template.width && template.height) {
      ctx.drawImage(media, 0, top, width, height);
    } else {
      const scale = Math.max(width / w, height / h);
      const sw = width / scale, sh = height / scale;
      ctx.drawImage(media, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, top, width, height);
    }
    if (overlay) ctx.drawImage(overlay, 0, top);
  }
  return { canvas, draw };
}

function recordCanvas(canvas, type, signal, play) {
  const stream = canvas.captureStream();
  const playback = new AbortController();
  return new Promise((resolve, reject) => {
    let recorder;
    const chunks = [];
    function cleanup() {
      signal.removeEventListener('abort', cancel);
      playback.abort();
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      stream.getTracks().forEach((track) => track.stop());
    }
    function fail(error) { reject(error); cleanup(); }
    function cancel() { fail(new DOMException('Export closed', 'AbortError')); }
    try {
      signal.throwIfAborted();
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2000000 });
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => fail(new Error('The browser could not encode this clip.'));
      recorder.onstop = () => {
        if (chunks.length) resolve(new Blob(chunks, { type: type.split(';')[0] }));
        else reject(new Error('The video encoder produced an empty file.'));
        cleanup();
      };
      signal.addEventListener('abort', cancel, { once: true });
      recorder.start();
      play(playback.signal).then(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, fail);
    } catch (error) { fail(error); }
  });
}

function playVideo(video, draw, signal) {
  return new Promise((resolve, reject) => {
    let frame, timer;
    function finish(error) {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      signal.removeEventListener('abort', cancel);
      video.onended = video.onerror = null;
      video.pause();
      if (error) reject(error);
      else resolve();
    }
    function cancel() { finish(new DOMException('Export closed', 'AbortError')); }
    function paint() {
      draw(video);
      if (!video.ended) frame = requestAnimationFrame(paint);
    }
    signal.addEventListener('abort', cancel, { once: true });
    video.onended = () => { draw(video); finish(); };
    video.onerror = () => finish(new Error('The source video could not play.'));
    const clipSeconds = Number.isFinite(video.duration) ? video.duration : 0;
    timer = setTimeout(() => finish(new Error('Keep this tab open while preparing a video.')), Math.max(30, clipSeconds + 15) * 1000);
    video.play().then(() => { if (!signal.aborted) paint(); }, finish);
  });
}

function holdFrame(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(new DOMException('Export closed', 'AbortError'));
    }
    if (signal.aborted) cancel();
    else signal.addEventListener('abort', cancel, { once: true });
  });
}

// Drawing a GIF <img> to canvas produces only the first frame. ImageDecoder composites
// its partial frames, transparency and disposal instructions into complete VideoFrames.
async function recordGif(template, layout, mime, signal) {
  const data = await loadExportSource(template, 'video', template.src, signal, async (url) => {
    const response = await fetch(url, { signal, credentials: 'omit' });
    if (!response.ok) throw new Error('The GIF could not load.');
    return response.arrayBuffer();
  });
  const decoder = new ImageDecoder({ type: 'image/gif', data, preferAnimation: true });
  try {
    await decoder.tracks.ready;
    const { frameCount } = decoder.tracks.selectedTrack;
    const first = await decoder.decode({ frameIndex: 0 });
    try { layout.draw(first.image); } finally { first.image.close(); }
    return await recordCanvas(layout.canvas, mime, signal, async (running) => {
      let until = performance.now();
      for (let i = 0; i < frameCount; i++) {
        running.throwIfAborted();
        const { image } = await decoder.decode({ frameIndex: i });
        try {
          layout.draw(image);
          until += image.duration > 0 ? image.duration / 1000 : 100;
          await holdFrame(Math.max(0, until - performance.now()), running);
          if (i === frameCount - 1) layout.draw(image);
        } finally { image.close(); }
      }
    });
  } finally { decoder.close(); }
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
  dialog.firstElementChild.insertAdjacentHTML('beforeend', templateSourceLink(template) + reportTemplate(template.id, 'export'));
  dialog.firstElementChild.append(close);
  document.body.append(dialog);
  dialog.showModal();
  const aborter = new AbortController();
  let href, sourceVideo;
  dialog.addEventListener('close', () => {
    aborter.abort();
    discardVideo();
    if (href) setTimeout(() => URL.revokeObjectURL(href), 30000);
    dialog.remove();
  }, { once: true });

  const clip = template.exportVideo || (template.src.endsWith('.mp4') ? template.src : '');
  const decodeGif = !clip && template.src.endsWith('.gif') && typeof ImageDecoder === 'function';
  const mime = (clip || decodeGif) && globalThis.MediaRecorder && HTMLCanvasElement.prototype.captureStream &&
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

  function discardVideo() {
    if (sourceVideo) {
      sourceVideo.removeAttribute('src');
      sourceVideo.load();
      sourceVideo = null;
    }
  }
  async function loadVideo() {
    if (sourceVideo?.readyState >= 2) return sourceVideo;
    const video = document.createElement('video');
    sourceVideo = video;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const signal = aborter.signal;
    await loadExportSource(template, 'video', clip, signal, (url) => new Promise((resolve, reject) => {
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
      video.src = url;
    }));
    return video;
  }

  async function prepareVideo() {
    actions.replaceChildren();
    status.textContent = 'Preparing your captioned video…';
    try {
      const layout = composition(template, lines);
      const signal = aborter.signal;
      let blob;
      if (clip) {
        const video = await loadVideo();
        // WebKit needs a visible inline video while it plays.
        preview.replaceChildren(video);
        layout.draw(video);
        blob = await recordCanvas(layout.canvas, mime, signal, (running) => playVideo(video, layout.draw, running));
      } else {
        blob = await recordGif(template, layout, mime, signal);
      }
      offer(new File([blob], 'meme-social-' + template.id + (blob.type === 'video/mp4' ? '.mp4' : '.webm'), { type: blob.type }));
    } catch {
      if (dialog.open) { offer(imageFile); status.textContent = 'Video export could not finish here. Your captioned PNG is ready.'; }
    } finally { discardVideo(); }
  }
  async function drawCover(layout) {
    if (template.gifRank && clip) {
      try {
        layout.draw(await loadVideo());
        return;
      } catch {
        aborter.signal.throwIfAborted();
        discardVideo();
      }
    }
    const image = new Image();
    image.crossOrigin = 'anonymous';
    await loadExportSource(template, 'image', template.poster || template.src, aborter.signal, (url) => {
      image.src = url;
      return image.decode();
    });
    layout.draw(image);
  }
  status.textContent = 'Preparing your image…';
  (async () => {
    const layout = composition(template, lines);
    await drawCover(layout);
    if (!dialog.open) return;
    const blob = await new Promise((resolve) => layout.canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Empty PNG');
    imageFile = new File([blob], 'meme-social-' + template.id + '.png', { type: 'image/png' });
    offer(imageFile);
  })().catch(() => { status.textContent = 'This meme could not load. Close and try again.'; });
}
