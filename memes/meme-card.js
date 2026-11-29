import { templates } from './catalog.js';
import { esc } from './ui.js';

const catalog = new Map(templates.map((template) => [template.id, template]));

export function memeCard(templateId, lines = []) {
  const photo = catalog.get(templateId);
  if (!photo) return '';
  return `<figure class="ms-meme">
    <span data-line="0">${esc(lines[0] || '')}</span>
    <img src="${esc(photo.src)}" alt="${esc(photo.title)}" decoding="async">
    <span data-line="1">${esc(lines[1] || '')}</span>
  </figure>`;
}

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

export async function downloadMeme(templateId, lines) {
  const photo = catalog.get(templateId);
  if (!photo) throw new Error('The template is unavailable.');
  const image = new Image();
  image.src = photo.src;
  await image.decode();

  const canvas = document.createElement('canvas');
  const width = 800;
  const imageHeight = 600;
  const lineHeight = 53;
  const font = 'bold 45px Arial, sans-serif';
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not create the PNG.');
  context.font = font;
  const rows = [0, 1].map((i) => wrap(context, lines[i] || '', width - 54));
  const band = (rows) => (rows.length ? rows.length * lineHeight + 28 : 0);
  const top = band(rows[0]);
  canvas.width = width;
  canvas.height = top + imageHeight + band(rows[1]);
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, canvas.height);
  const scale = Math.max(width / image.width, imageHeight / image.height);
  const sw = width / scale;
  const sh = imageHeight / scale;
  context.drawImage(
    image,
    (image.width - sw) / 2,
    (image.height - sh) / 2,
    sw,
    sh,
    0,
    top,
    width,
    imageHeight,
  );
  context.font = font;
  context.fillStyle = '#191822';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const [i, group] of rows.entries()) {
    const y = (i ? top + imageHeight : 0) + 14 + lineHeight / 2;
    group.forEach((line, n) => context.fillText(line, width / 2, y + n * lineHeight));
  }
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The image could not be saved.');
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = 'meme-social-' + photo.id + '.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30_000);
}
