// Coordinates describe a centered 800 × 600 crop. Rotation is clockwise about the box center.
export const artWidth = 800;
export const artHeight = 600;
export const captionLimit = 120;

const palette = {
  classic: { face: 'Arial, sans-serif', weight: '900', color: '#fff', outline: '#181723' },
  paper: { face: 'Georgia, serif', weight: 'bold', color: '#281d1e', outline: '#fff1da' },
  neon: { face: 'Arial, sans-serif', weight: 'bold', color: '#f9ec81', outline: '#241b3f' },
  ink: { face: 'Arial, sans-serif', weight: 'bold', color: '#22202c', outline: 'transparent' },
  headline: { face: 'Arial, sans-serif', weight: 'italic bold', color: '#22202c', outline: 'transparent' },
  night: { face: 'monospace', weight: 'bold', color: '#a4f9ff', outline: '#081a2e' },
};

const slot = (label, x, y, width, height, size, style, rotation = 0) =>
  ({ label, x, y, width, height, size, rotation, ...palette[style] });

const firstLayouts = {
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

const familiarFormats = {
  'four-step-briefing': {
    base: 'dog-kitchen', title: 'Four-step briefing', file: true, rank: 17, format: "Gru’s Plan · four-panel plan",
    alt: 'Four archival dog photographs next to tilted pastel cards, arranged in two rows.',
    boxes: [
      slot('First note', 303, 149, 142, 196, 36, 'ink', -4),
      slot('Second note', 697, 149, 142, 196, 36, 'ink', -4),
      slot('Third note', 303, 443, 142, 196, 36, 'ink', -4),
      slot('Fourth note', 697, 443, 142, 196, 36, 'ink', -4),
    ],
  },
  'portrait-roll-call': {
    base: 'the-mocker', title: 'Portrait roll call', file: true,
    alt: 'Four figures from public-domain paintings sit above space for their names or dialogue.',
    boxes: [
      slot('First portrait', 200, 254, 348, 73, 38, 'headline'),
      slot('Second portrait', 600, 254, 348, 73, 38, 'headline'),
      slot('Third portrait', 200, 554, 348, 73, 38, 'headline'),
      slot('Fourth portrait', 600, 554, 348, 73, 38, 'headline'),
    ],
  },
  'plan-and-aftermath': {
    base: 'dog-kitchen', title: 'The plan and the aftermath', file: true,
    alt: 'Two stacked photos show a puppy cooking, then a puppy washing another dog in a tub.',
    boxes: [
      slot('The plan', 209, 77, 332, 107, 42, 'classic', -3),
      slot('The aftermath', 195, 527, 298, 99, 40, 'classic', 3),
    ],
  },
  'the-punchline': { base: 'big-laugh', title: 'The punchline', file: true, boxes: [
    slot('Headline', 400, 88, 727, 136, 54, 'headline'),
  ] },
  'reaction-headline': { base: 'bunny-334', title: 'The reaction', file: true, boxes: [
    slot('Headline', 400, 86, 720, 137, 52, 'headline'),
  ] },
  'group-reaction': { base: 'bunny-118', title: 'The group chat', file: true, boxes: [
    { ...slot('Headline', 399, 88, 698, 136, 51, 'ink'), align: 'left' },
  ] },
  'great-wave-scale': { base: 'great-wave', title: 'A matter of scale', boxes: [
    slot('The wave', 285, 166, 347, 118, 47, 'classic', -8),
    slot('The boat', 577, 402, 335, 115, 44, 'paper', 6),
  ] },
  'rink-684-pursuit': { base: 'rink-684', title: 'The pursuit', boxes: [
    slot('By the rail', 207, 107, 313, 121, 45, 'classic', -6),
    slot('On the move', 607, 491, 311, 124, 44, 'neon', 6),
  ] },
  'radio-studio-replies': { base: 'radio-studio', title: 'The three replies', boxes: [
    slot('Opening remark', 209, 72, 322, 124, 41, 'classic', -3),
    slot('Left reply', 192, 484, 278, 110, 36, 'classic', -6),
    slot('Right reply', 620, 492, 268, 110, 36, 'neon', 4),
  ] },
  'the-mocker-formal': { base: 'the-mocker', title: 'A most formal reply', format: 'Joseph Ducreux · Archaic Rap', boxes: [
    slot('The formal reply', 205, 108, 333, 128, 49, 'paper', -4),
  ] },
};

const popularFormats = {
  'pass-or-pick': {
    base: 'desperate-man', title: 'Pass or pick', file: true, rank: 1, format: 'Drake Hotline Bling · reject or prefer',
    alt: 'Two caption cards beside portraits showing alarm above and a cheerful toast below.',
    boxes: [
      slot('Pass', 229, 152, 363, 188, 53, 'ink'),
      slot('Pick', 229, 452, 363, 188, 53, 'ink'),
    ],
  },
  'two-switches': {
    base: 'desperate-man', title: 'Two switches', file: true, rank: 2, format: 'Two Buttons · impossible choice',
    alt: 'A worried painted figure next to an orange switch and a pink switch.',
    boxes: [
      slot('Orange switch', 562, 192, 333, 115, 45, 'ink'),
      slot('Pink switch', 562, 414, 333, 115, 45, 'ink'),
    ],
  },
  'sleight-hand-distraction': {
    base: 'sleight-hand', title: 'Eyes on the trick', rank: 3, format: 'Distracted Boyfriend · three-way attention',
    boxes: [
      slot('Onlookers', 236, 82, 323, 94, 39, 'neon', -5),
      slot('The distraction', 601, 93, 302, 92, 40, 'classic', 6),
      slot('The original plan', 398, 543, 324, 82, 38, 'classic'),
    ],
  },
  'the-shortcut': {
    base: 'earthrise', title: 'The shortcut', file: true, studioArt: true, rank: 4, format: 'Left Exit 12 Off Ramp · change of course',
    alt: 'An illustrated map shows a dot at a fork, with two routes leading to blank destinations.',
    boxes: [
      slot('First destination', 202, 80, 326, 96, 47, 'ink'),
      slot('Second destination', 598, 80, 326, 96, 47, 'ink'),
    ],
  },
  'make-your-case': {
    base: 'waiting-room', title: 'Make your case', file: true, rank: 5, format: 'Change My Mind · opinion sign',
    alt: 'A seated figure in a painting is visible above a blank angled placard.',
    boxes: [slot('Opinion', 399, 458, 573, 155, 56, 'headline', -2)],
  },
  'skeleton-still-waiting': {
    base: 'skeleton-break', title: 'Still waiting', rank: 9, format: 'Waiting Skeleton · waiting forever',
    boxes: [slot('The delay', 585, 492, 358, 136, 49, 'classic', 6)],
  },
  'four-levels-of-realization': {
    base: 'pearl-earring', title: 'Four levels of realization', file: true, rank: 11, format: 'Expanding Brain · escalating realization',
    alt: 'Four portraits progress from bemused to startled beside four empty cards.',
    boxes: [
      slot('First realization', 493, 74, 553, 103, 46, 'ink'),
      slot('Second realization', 493, 224, 553, 103, 46, 'ink'),
      slot('Third realization', 493, 374, 553, 103, 46, 'ink'),
      slot('Final realization', 493, 524, 553, 103, 46, 'ink'),
    ],
  },
};

export const templateLayouts = {
  ...firstLayouts,
  ...Object.fromEntries(Object.entries(familiarFormats).map(([id, layout]) => [id, { ...layout, since: 4 }])),
  ...Object.fromEntries(Object.entries(popularFormats).map(([id, layout]) => [id, { ...layout, since: 5 }])),
};

const legacyBoxes = [{ label: 'Top caption' }, { label: 'Bottom caption' }];
export const captionBoxes = (templateId) => templateLayouts[templateId]?.boxes ?? legacyBoxes;
