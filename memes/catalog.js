import { imgflipTemplates } from './imgflip-templates.js?v=10';
import { redditTemplates } from './reddit-templates.js?v=10';
import { rankedBoxes } from './ranked-layouts.js';
import { templateLayouts } from './template-layouts.js?v=7';
import { reactions } from './reactions.js';
import { stills as archiveStills } from './stills.js';

export const catalogVersion = 6;

const photos = [
  ['unbothered', 'Absolutely unbothered', 4588035, 'Anna Shvets'],
  ['big-feelings', 'Big feelings', 34970033, 'Büşra Cünt'],
  ['nosey', 'Personal space', 7317516, 'Meruyert Gonullu'],
  ['headliner', 'The headliner', 1629781, 'Ilargian Faus'],
  ['side-eye', 'Through the fence', 7590531, 'Ellie Burgin'],
  ['poker-face', 'Poker face', 6760266, 'Leonardo Rojas Magallanes'],
  ['heart-eyes', 'Love at first sight', 2607544, 'Simona Kidrič'],
  ['deep-thought', 'A lot on my mind', 32272447, 'Eyyüp Erten'],
  ['lunch-break', 'Lunch break', 5873731, 'Anna Hinckel'],
  ['disguise', 'Undercover', 29209426, '3 pedro furtado'],
  ['vip', 'Very important pup', 4588436, 'Anna Shvets'],
  ['peace', 'Inner peace', 21175709, 'Berna'],
];
const stills = photos.map(([id, title, photo, author]) => ({
  id,
  title,
  author,
  since: 1,
  src: `./assets/${id}.webp`,
  source: `https://www.pexels.com/photo/${photo}/`,
}));

const filmGifs = [
  {
    id: 'close-call',
    title: 'That was close',
    alt: 'A house front falls around Buster Keaton, leaving him standing in its window opening.',
    author: 'Steamboat Bill, Jr. (1928) · Charles Reisner, Joseph Schenck and Buster Keaton',
    source: 'https://commons.wikimedia.org/wiki/File:GIF_of_Buster_Keaton_in_%22Steamboat_Bill_Jr%22_1928.gif',
  },
  {
    id: 'holding-it-in',
    title: 'Trying to hold it in',
    alt: 'Fred Ott tips his mustache up, squeezes his eyes shut and sneezes.',
    author: 'Fred Ott’s Sneeze (1894) · W. K. L. Dickson, remaster by Alexis Jazz (CC0)',
    source: 'https://commons.wikimedia.org/wiki/File:Fred_Ott_Sneeze_1894_remastered.gif',
  },
  {
    id: 'gotta-go',
    title: 'Gotta go',
    alt: 'Sallie Gardner stretches into a gallop as her rider leans forward.',
    author: 'The Horse in Motion (1878) · Eadweard Muybridge, animation by Nevit Dilmen',
    source: 'https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion-anim.gif',
  },
].map((clip) => ({
  ...clip,
  src: `./assets/${clip.id}.gif`,
  poster: `./assets/${clip.id}.webp`,
  exportVideo: `./assets/${clip.id}.mp4`,
}));

const originals = [
  ...stills,
  ...[...filmGifs, ...reactions].map((template) => ({ ...template, since: 2 })),
  ...archiveStills.map((template) => ({ ...template, since: 2, retired: true })),
];

const archive = [...originals, ...Object.entries(templateLayouts).map(([id, layout]) => {
  const original = originals.find((template) => template.id === layout.base);
  const asset = './assets/formats/' + id;
  const media = layout.file ? {
    src: asset + (original.poster ? '.mp4' : '.webp'),
    ...(original.poster && { poster: asset + '.webp' }),
  } : {};
  const credit = layout.studioArt
    ? { author: 'Ramsey Fireborn Games', source: 'https://ramseyfireborngames.com/', studioArt: true }
    : {};
  return { ...original, ...media, ...credit, id, title: layout.title, alt: layout.alt || original.alt || original.title,
    since: layout.since ?? 3, boxes: layout.boxes, retired: true };
})];

export const activeTemplates = [...imgflipTemplates, ...redditTemplates].map((entry) => ({
  ...entry, since: 6, boxes: rankedBoxes[entry.id],
}));

// Keep the same artwork and caption counts for saved IDs and version-pinned rooms.
export const templates = [...activeTemplates, ...archive.map((entry) => ({
  ...entry, retired: true, lastDealVersion: entry.retired ? 0 : 5,
}))];
export const templateById = new Map(templates.map((entry) => [entry.id, entry]));

export function templateDescription(template) {
  const labels = template.boxes?.map(box => box.label).join(', ') || 'top and bottom';
  return (template.alt || `${template.poster ? 'Animated' : 'Still'} template with caption positions for ${labels}.`).slice(0, 240);
}

export function templateReference(id) {
  const template = templateById.get(id);
  return template ? `${template.title} (${template.id}) · ${templateDescription(template)}` : 'Unknown template';
}
