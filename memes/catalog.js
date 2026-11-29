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
export const templates = photos.map(([id, title, photo, author]) => ({
  id,
  title,
  author,
  src: `./assets/${id}.webp`,
  source: `https://www.pexels.com/photo/${photo}/`,
}));
