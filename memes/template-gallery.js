import { activeTemplates, templateById } from './catalog.js?v=10';
import { captionLimit } from './template-layouts.js?v=7';
import { memeCard, paintMeme, captionFields, captionValues, downloadMeme, reportTemplate, templateSourceLink } from './meme-card.js?v=10';
import { esc } from './ui.js';
import { galleryOptions } from './template-gallery-options.js';

const mediaKind = (entry) => entry.gifRank || entry.kind === 'gif' || entry.src.endsWith('.gif') ? 'GIF'
  : entry.src.endsWith('.mp4') ? 'Video' : 'Still';
const filters = {
  all: ['All templates', () => true],
  stills: ['Still images', (entry) => mediaKind(entry) === 'Still'],
  gifs: ['GIFs', (entry) => mediaKind(entry) === 'GIF'],
  video: ['Video loops', (entry) => mediaKind(entry) === 'Video'],
  imgflip: ['Imgflip', (entry) => entry.source.startsWith('https://imgflip.com/')],
  reddit: ['Reddit', (entry) => /^https:\/\/(?:www\.)?reddit\.com\//.test(entry.source)],
};
const availableFilters = Object.entries(filters).filter(([, [, matches]]) => activeTemplates.some(matches));
const searchable = (value) => value.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ');
const searchText = new Map(activeTemplates.map((entry) => [entry.id,
  searchable([entry.id, entry.title, entry.alt, entry.author].filter(Boolean).join(' '))]));

export function setupTemplateGallery({ panel, openPanel, notify }) {
  let filter, query, page, selectedPart;
  const { pageSize, order } = galleryOptions;
  const orderedTemplates = order === 'catalog' ? activeTemplates : [...activeTemplates].sort((a, b) =>
    (order === 'title-descending' ? -1 : 1) * a.title.localeCompare(b.title, 'en', { numeric: true }));

  function drawList() {
    const list = panel.querySelector('[data-template-list]');
    const words = searchable(query).trim().split(' ').filter(Boolean);
    const matches = orderedTemplates.filter((entry) =>
      filters[filter][1](entry) && words.every((word) => searchText.get(entry.id).includes(word)));
    const start = page * pageSize;
    const count = panel.querySelector('[data-template-count]');
    const end = Math.min(start + pageSize, matches.length);
    count.textContent = matches.length > pageSize
      ? `${start + 1}–${end} of ${matches.length} templates`
      : matches.length === 1 ? '1 template' : matches.length ? `${matches.length} templates` : 'No templates found.';
    list.innerHTML = matches.slice(start, start + pageSize).map((entry) => galleryCard(entry, galleryOptions)).join('');
    const previous = panel.querySelector('[data-template-page="-1"]');
    const next = panel.querySelector('[data-template-page="1"]');
    previous.disabled = page === 0;
    next.disabled = start + pageSize >= matches.length;
    previous.parentElement.hidden = previous.disabled && next.disabled;
  }

  function browse(returnTo) {
    openPanel('Template gallery', `<div class="ms-template-gallery">
      <div class="ms-template-filters">
        <label>Search templates<input type="search" data-template-search autocomplete="off"></label>
        <label>Filter<select data-template-filter>${availableFilters.map(([id, [name]]) =>
          `<option value="${id}">${name}</option>`).join('')}</select></label>
      </div>
      <p class="ms-template-count" data-template-count role="status"></p>
      <div class="ms-gallery" data-template-list></div>
      <nav class="library-pages" aria-label="Template pages">
        <button class="btn" type="button" data-template-page="-1">Previous</button>
        <button class="btn" type="button" data-template-page="1">Next</button>
      </nav>
    </div>`);
    const search = panel.querySelector('[data-template-search]');
    const select = panel.querySelector('[data-template-filter]');
    search.value = query;
    select.value = filter;
    search.oninput = () => {
      query = search.value;
      page = 0;
      drawList();
    };
    select.onchange = () => {
      filter = select.value;
      page = 0;
      drawList();
    };
    drawList();
    if (returnTo) {
      const controls = [...panel.querySelectorAll(`[data-try-template="${CSS.escape(returnTo)}"]`)];
      (controls.find((control) => control.dataset.galleryPart === selectedPart) ?? controls[0])?.focus();
    }
  }

  function open() {
    filter = availableFilters.some(([key]) => key === galleryOptions.initialFilter) ? galleryOptions.initialFilter : 'all';
    query = '';
    page = 0;
    browse();
  }

  function tryTemplate(template) {
    openPanel(template.title, `<div class="ms-template-gallery">
      <button class="text-btn" type="button" data-template-back="${esc(template.id)}">Back to templates</button>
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
    const control = event.target.closest('[data-try-template], [data-template-back], [data-template-page]');
    if (!control) return;
    if (control.hasAttribute('data-template-back')) {
      browse(control.dataset.templateBack);
    } else if (control.hasAttribute('data-template-page')) {
      page += Number(control.dataset.templatePage);
      drawList();
      // Keep the next set of results in view, including when the pager reached an end.
      const count = panel.querySelector('[data-template-count]');
      count.tabIndex = -1;
      count.focus();
    } else {
      const template = templateById.get(control.dataset.tryTemplate);
      if (template && !template.retired) {
        selectedPart = control.dataset.galleryPart;
        tryTemplate(template);
      }
    }
  });

  return { open };
}

export function galleryCard(entry, options) {
  const id = esc(entry.id);
  const title = esc(entry.title);
  const select = (part, content) => `<button type="button" class="ms-gallery-select"
    data-gallery-part="${part}" data-try-template="${id}" aria-label="Try ${title}">${content}</button>`;
  const image = `<img class="ms-template-thumb" src="${esc(entry.thumbnail || entry.poster || entry.src)}"
    alt="${esc(entry.alt || entry.title)}" width="400" height="300" loading="lazy" decoding="async">`;
  const heading = options.titleAction === 'try-template' ? select('title', title)
    : options.titleAction === 'source' ? templateSourceLink(entry, true) : title;
  const credit = options.titleAction === 'source' ? '' : templateSourceLink(entry);
  return `<article class="ms-entry">
    ${options.thumbnailAction === 'try-template' ? select('thumbnail', image) : image}
    <h3>${heading}</h3>
    <small>${mediaKind(entry)} · ${entry.boxes?.length ?? 2} caption ${entry.boxes?.length === 1 ? 'box' : 'boxes'}${credit ? ' · ' + credit : ''}</small>
    <button class="btn" type="button" data-gallery-part="button" data-try-template="${id}"
      aria-label="Try ${title}">Try template</button>
  </article>`;
}
