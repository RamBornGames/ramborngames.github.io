import { artWidth, artHeight } from './template-layouts.js?v=7';

// Caption positions use an 800px-wide drawing surface. Archived layouts used a 4:3 crop.
export const captionArtHeight = (template) => template.width && template.height
  ? Math.round(artWidth * template.height / template.width)
  : artHeight;

const graphemes = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const characters = (text) => graphemes ? Array.from(graphemes.segment(text), ({ segment }) => segment) : Array.from(text);

// Wrap words and split long unbroken tokens without cutting emoji or accented glyphs.
export function wrapCaption(ctx, text, width, breakWords = true) {
  return text.split('\n').flatMap((paragraph) => {
    const rows = [];
    let row = '';
    const fits = (value) => ctx.measureText(value).width <= width;
    for (const word of paragraph.trim().split(/\s+/u).filter(Boolean)) {
      const next = row ? row + ' ' + word : word;
      if (fits(next)) {
        row = next;
        continue;
      }
      if (row) rows.push(row);
      row = '';
      if (!breakWords) {
        row = word;
        continue;
      }
      for (const glyph of characters(word)) {
        if (row && !fits(row + glyph)) {
          rows.push(row);
          row = '';
        }
        row += glyph;
      }
    }
    return [...rows, row];
  });
}

function fit(ctx, value, box) {
  const width = Math.max(1, box.width - Math.min(16, box.width * 0.2));
  const height = Math.max(1, box.height - Math.min(12, box.height * 0.2));
  const start = Math.max(1, Math.floor(box.size));
  const smallest = Math.max(1, Math.min(24, start, Math.floor(height / 1.18)));
  let rows, lineHeight;
  for (let size = start; size >= smallest; size -= 1) {
    ctx.font = `${box.weight} ${size}px ${box.face}`;
    lineHeight = Math.ceil(size * 1.18);
    rows = wrapCaption(ctx, value, width, size === smallest);
    if (lineHeight * rows.length <= height && rows.every((row) => ctx.measureText(row).width <= width)) return { rows, lineHeight, width, shortened: false };
  }
  rows = rows.slice(0, Math.max(1, Math.floor(height / lineHeight)));
  let ending = characters(rows.at(-1).trimEnd());
  while (ending.length && ctx.measureText(ending.join('') + '…').width > width) ending.pop();
  rows[rows.length - 1] = ending.join('') + '…';
  return { rows, lineHeight, width, shortened: true };
}

// The same painter is used for the editor, reveals, the library and exported files.
export function drawCaptionBoxes(ctx, boxes, lines, preview = false) {
  let shortened = false;
  boxes.forEach((box, index) => {
    const typed = lines[index]?.trim();
    const value = typed || (preview ? 'text' + (index + 1) : '');
    if (!value) return;
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.rotate(box.rotation * Math.PI / 180);
    ctx.beginPath();
    ctx.rect(-box.width / 2, -box.height / 2, box.width, box.height);
    ctx.clip();
    const { rows, lineHeight, width, shortened: trimmed } = fit(ctx, value, box);
    shortened ||= trimmed;
    ctx.textAlign = box.align ?? 'center';
    const x = box.align === 'left' ? -width / 2 : 0;
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = box.outline;
    ctx.fillStyle = box.color;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = typed ? 1 : 0.76;
    rows.forEach((row, i) => {
      const y = (i - (rows.length - 1) / 2) * lineHeight;
      ctx.strokeText(row, x, y, width);
      ctx.fillText(row, x, y, width);
    });
    ctx.restore();
  });
  return shortened;
}
