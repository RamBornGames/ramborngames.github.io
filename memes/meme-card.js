import { templates } from './catalog.js';
import { esc } from './ui.js';

const catalog = new Map(templates.map((template) => [template.id, template]));

export function memeCard(templateId, lines = [], gallery = false) {
  const template = catalog.get(templateId);
  if (!template) return '';
  const alt = esc(template.alt || template.title);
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
  return `<figure class="ms-meme">
    <span data-line="0">${esc(lines[0] || '')}</span>
    ${media}
    <span data-line="1">${esc(lines[1] || '')}</span>
  </figure>`;
}

export async function downloadMeme(templateId, lines) {
  const template = catalog.get(templateId);
  if (!template) throw new Error('The template is unavailable.');
  const { openExport } = await import('./export.js');
  openExport(template, lines);
}
