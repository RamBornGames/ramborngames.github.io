import { templates, templateById } from './catalog.js?v=4';
import { captionLimit } from './template-layouts.js?v=4';
import { memeCard, paintMeme, captionFields, captionValues, downloadMeme, reportTemplate } from './meme-card.js?v=4';
import { esc } from './ui.js';

const featured = templates.filter((template) => template.boxes).sort((a, b) => b.since - a.since);

export function setupTemplateGallery({ panel, openPanel, notify }) {
  function open() {
    openPanel('Template gallery', `<div class="ms-template-gallery"><div class="ms-gallery">${featured.map((entry) => `
      <article class="ms-entry">
        ${memeCard(entry.id, [], true)}
        <h3>${esc(entry.title)}</h3>
        <button class="btn" type="button" data-try-template="${esc(entry.id)}"
          aria-label="Try ${esc(entry.title)}">Try template</button>
      </article>`).join('')}</div></div>`);
  }

  function tryTemplate(template) {
    openPanel(template.title, `<div class="ms-template-gallery">
      <button class="text-btn" type="button" data-template-back>Back to templates</button>
      <div class="ms-compose ms-template-practice">
        <div class="ms-art">${memeCard(template.id, [], false, true)}${reportTemplate(template.id, 'editor')}</div>
        <form class="ms-writing" data-template-practice="${esc(template.id)}">
          ${captionFields(template.id)}
          <p class="ms-hint" id="ms-caption-rule">Fill any box. Up to ${captionLimit} characters per box.</p>
          <p class="ms-hint" data-fit-note role="status" hidden>Some text runs past its box. Shorten the caption to show the rest.</p>
          <button class="btn lime" type="submit" disabled>Export meme</button>
        </form>
      </div>
    </div>`);
    const form = panel.querySelector('[data-template-practice]');
    const art = panel.querySelector('.ms-template-practice .ms-meme');
    const submit = form.querySelector('button[type="submit"]');
    function preview() {
      const lines = captionValues(form);
      submit.disabled = !lines.some((line) => line.trim());
      form.querySelector('[data-fit-note]').hidden = !paintMeme(art, lines);
      return lines;
    }
    preview();
    form.addEventListener('input', preview);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try { await downloadMeme(template.id, preview()); }
      catch { notify('Could not export this template. Please try again.'); }
    });
    const heading = panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus();
  }

  panel.addEventListener('click', (event) => {
    const control = event.target.closest('[data-try-template], [data-template-back]');
    if (!control) return;
    if (control.hasAttribute('data-template-back')) open();
    else {
      const template = templateById.get(control.dataset.tryTemplate);
      if (template?.boxes) tryTemplate(template);
    }
  });

  return { open };
}
