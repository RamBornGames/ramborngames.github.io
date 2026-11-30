import { templateById, templateReference } from './catalog.js?v=10';
import { artWidth, captionBoxes, captionLimit } from './template-layouts.js?v=7';
import { captionArtHeight, drawCaptionBoxes } from './caption-art.js?v=7';
import { esc } from './ui.js';

export function templateSourceLink(template, showTitle = false) {
  // For Reddit posts that use an Imgflip-hosted blank, link to that blank.
  const url = template.blankSource?.startsWith('https://imgflip.com/') ? template.blankSource : template.source;
  const site = url?.startsWith('https://imgflip.com/') ? 'Imgflip'
    : /^https:\/\/(?:www\.)?reddit\.com\//.test(url) ? 'Reddit' : '';
  if (!site) return showTitle ? esc(template.title) : '';
  const label = esc(`View ${template.title} on ${site} (opens in a new tab)`);
  const content = showTitle ? esc(template.title) : '<span aria-hidden="true">↗</span>';
  return `<a class="${showTitle ? 'ms-template-title' : 'ms-source-link'}" href="${esc(url)}" target="_blank"
    rel="noopener noreferrer" aria-label="${label}" title="${label}">${content}</a>`;
}

export function memeCard(templateId, lines = [], gallery = false, preview = false) {
  const template = templateById.get(templateId);
  if (!template) return '';
  const alt = esc(template.alt || template.title);
  const sourceLink = templateSourceLink(template);
  const credit = sourceLink ? `<figcaption class="ms-template-source">${sourceLink}</figcaption>` : '';
  const frame = template.width && template.height
    ? `class="ms-meme ms-meme-native" style="--ms-media-ratio:${template.width / template.height}"`
    : 'class="ms-meme"';
  const lazy = gallery ? ' loading="lazy"' : '';
  let media = `<img src="${esc(template.src)}" alt="${alt}" decoding="async"${lazy}>`;
  if (template.poster) {
    const poster = esc(template.poster);
    if (template.src.endsWith('.mp4')) {
      // A gallery can hold 30 entries. Load a video there only when a player starts it.
      media = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? `<img src="${poster}" alt="${alt}" decoding="async"${lazy}>`
        : `<video src="${esc(template.src)}" poster="${poster}" aria-label="${alt}" controls muted playsinline loop ${gallery ? 'preload="none"' : 'autoplay preload="metadata"'}></video>`;
    } else {
      media = `<picture><source media="(prefers-reduced-motion: reduce)" srcset="${poster}">${media}</picture>`;
    }
  }
  if (template.boxes) return `<figure ${frame} data-layout="${esc(templateId)}">
    <div class="ms-meme-media">${media}<canvas width="${artWidth}" height="${captionArtHeight(template)}" aria-hidden="true"></canvas></div>
    <div class="ms-sr" ${preview ? 'aria-hidden="true"' : ''}>${template.boxes.map((_, i) =>
      `<span data-caption-index="${i}">${esc(lines[i] || '')}</span>`).join(' ')}</div>${credit}
  </figure>`;
  return `<figure ${frame}>
    <span data-line="0">${esc(lines[0] || (preview ? 'text1' : ''))}</span>
    ${media}
    <span data-line="1">${esc(lines[1] || (preview ? 'text2' : ''))}</span>${credit}
  </figure>`;
}

export function captionFields(templateId) {
  return captionBoxes(templateId).map(({ label }, i) => {
    const hint = 'text' + (i + 1);
    return `<label class="ms-field">${hint} · ${esc(label)}<textarea name="caption${i}" data-caption-field
      rows="2" maxlength="${captionLimit * 2}" placeholder="${hint}" aria-describedby="ms-caption-rule"></textarea></label>`;
  }).join('');
}

export function captionValues(form) {
  return Array.from(form.querySelectorAll('[data-caption-field]'), (field) => {
    field.setCustomValidity(Array.from(field.value).length > captionLimit
      ? `Use up to ${captionLimit} characters in this box.` : '');
    return field.value;
  });
}

export function paintMeme(card, draft) {
  const boxes = templateById.get(card.dataset.layout)?.boxes;
  if (!boxes) {
    if (draft) card.querySelectorAll('[data-line]').forEach((node, i) => {
      node.textContent = draft[i]?.trim() || 'text' + (i + 1);
      node.classList.toggle('ms-caption-placeholder', !draft[i]?.trim());
    });
    return false;
  }
  const canvas = card.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const lines = draft || Array.from(card.querySelectorAll('[data-caption-index]'), (node) => node.textContent);
  return drawCaptionBoxes(ctx, boxes, lines, Boolean(draft));
}

export function paintMemeCards(container) {
  container.querySelectorAll('[data-layout]').forEach((card) => paintMeme(card));
}

export function templateReportLink(templateId, area) {
  const reference = templateReference(templateId);
  const subject = encodeURIComponent(`Meme Social layout report — ${templateById.get(templateId)?.title || 'Unknown template'}`);
  const body = encodeURIComponent(`Template: ${reference}\nGame view: ${area}\n\nWhat happened?\n`);
  return `mailto:hello@ramseyfireborngames.com?subject=${subject}&body=${body}`;
}

export function reportTemplate(templateId, area) {
  return `<a class="ms-template-report" href="${esc(templateReportLink(templateId, area))}"
    data-report-template="${esc(templateId)}" data-template-area="${esc(area)}"
    aria-label="Report layout for ${esc(templateReference(templateId))}">Report layout</a>`;
}

export async function downloadMeme(templateId, lines) {
  const template = templateById.get(templateId);
  if (!template) throw new Error('The template is unavailable.');
  const { openExport } = await import('./export.js?v=10');
  openExport(template, lines);
}
