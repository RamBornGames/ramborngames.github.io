// Coordinates describe a centered 800 × 600 crop. Rotation is clockwise about the box center.
export const artWidth = 800;
export const artHeight = 600;
export const captionLimit = 120;

const palette = {
  classic: { face: 'Arial, sans-serif', weight: '900', color: '#fff', outline: '#181723' },
  paper: { face: 'Georgia, serif', weight: 'bold', color: '#281d1e', outline: '#fff1da' },
  neon: { face: 'Arial, sans-serif', weight: 'bold', color: '#f9ec81', outline: '#241b3f' },
  night: { face: 'monospace', weight: 'bold', color: '#a4f9ff', outline: '#081a2e' },
};

const slot = (label, x, y, width, height, size, style, rotation = 0) =>
  ({ label, x, y, width, height, size, rotation, ...palette[style] });

export const templateLayouts = {
  'earthrise-signals': { base: 'earthrise', title: 'Signals from orbit', boxes: [
    slot('Upper left', 208, 135, 300, 130, 46, 'night'),
    slot('Upper right', 592, 135, 300, 130, 46, 'night'),
    slot('Lower left', 208, 450, 300, 112, 42, 'classic', -6),
    slot('Lower right', 592, 450, 300, 112, 42, 'classic', 6),
  ] },
  'meeting-table-agenda': { base: 'meeting-table', title: 'The agenda', boxes: [
    slot('Upper left', 209, 103, 310, 102, 40, 'paper', -5),
    slot('Upper right', 591, 103, 310, 102, 40, 'paper', 5),
    slot('Lower left', 209, 527, 310, 93, 36, 'classic'),
    slot('Lower right', 591, 527, 310, 93, 36, 'classic'),
  ] },
  'skeleton-break-thoughts': { base: 'skeleton-break', title: 'A quiet thought', boxes: [
    slot('Upper right', 613, 125, 260, 140, 46, 'neon', 8),
  ] },
  'the-scream-echo': { base: 'the-scream', title: 'The echo', boxes: [
    slot('Sky', 407, 98, 660, 112, 57, 'paper', -6),
  ] },
  'american-gothic-aside': { base: 'american-gothic', title: 'Two opinions', boxes: [
    slot('Left person', 205, 475, 306, 116, 43, 'classic', -4),
    slot('Right person', 595, 475, 306, 116, 43, 'classic', 4),
  ] },
  'needle-drop-broadcast': { base: 'needle-drop', title: 'A special broadcast', boxes: [
    slot('Above the horn', 227, 108, 330, 119, 47, 'paper', -9),
    slot('Along the record player', 290, 512, 445, 106, 43, 'neon'),
  ] },
  'space-float-mission': { base: 'space-float', title: 'Mission control', boxes: [
    slot('Upper left', 193, 102, 310, 106, 43, 'night'),
    slot('Lower left', 193, 403, 310, 116, 43, 'night', -7),
    slot('Lower right', 598, 516, 321, 95, 39, 'classic'),
  ] },
  'vip-tour': { base: 'vip', title: 'On tour', boxes: [
    slot('Headline', 401, 118, 610, 123, 61, 'paper', -5),
    slot('Left of the pup', 174, 363, 257, 113, 40, 'paper', -8),
    slot('Right of the pup', 640, 350, 247, 113, 40, 'paper', 7),
  ] },
  'peace-window': { base: 'peace', title: 'The window seat', boxes: [
    slot('By the window', 573, 115, 345, 131, 51, 'neon', 7),
  ] },
  'close-call-margin': { base: 'close-call', title: 'Construction notes', boxes: [
    slot('Upper left', 180, 92, 280, 105, 43, 'neon', -7),
    slot('Lower right', 605, 505, 295, 103, 40, 'classic'),
  ] },
  'holding-it-in-headline': { base: 'holding-it-in', title: 'Breaking news', boxes: [
    slot('Headline', 420, 66, 650, 90, 50, 'neon'),
  ] },
  'llama-49-bulletin': { base: 'llama-49', title: 'The lookout bulletin', boxes: [
    slot('Upper left', 191, 135, 281, 122, 46, 'night', -8),
    slot('Upper right', 612, 135, 281, 122, 46, 'night', 8),
    slot('Foreground', 400, 526, 639, 88, 42, 'classic'),
  ] },
  'llama-115-nightwatch': { base: 'llama-115', title: 'Night watch', boxes: [
    slot('Left of the llama', 182, 213, 284, 155, 51, 'night', -8),
    slot('Right of the llama', 647, 342, 235, 138, 44, 'neon', 6),
  ] },
  'week-344-fixer': { base: 'week-344', title: 'A fixer-upper', boxes: [
    slot('Headline', 402, 529, 670, 88, 48, 'classic', -4),
  ] },
};

const legacyBoxes = [{ label: 'Top caption' }, { label: 'Bottom caption' }];
export const captionBoxes = (templateId) => templateLayouts[templateId]?.boxes ?? legacyBoxes;
