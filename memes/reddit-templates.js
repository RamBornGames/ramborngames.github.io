// Selection from r/MemeTemplatesOfficial's all-time top posts, checked November 29, 2026.
// Rank belongs to the discussion. Its supplied blank can be hosted separately.
function template(rank, post, alt, title, author, mediaSource, width, height, options = {}) {
  const source = `https://www.reddit.com/r/MemeTemplatesOfficial/comments/${post}/`;
  const { imgflip, comment, ...other } = options;
  return {
    id: `reddit-${post}`, rank, alt, title, author,
    source, mediaSource, src: mediaSource, width, height,
    ...(imgflip && {
      blankSource: `https://imgflip.com/memetemplate/${imgflip}`,
      thumbnail: mediaSource.replace(/\/([\w]+)\.\w+$/, '/4/$1.jpg'),
    }),
    ...(comment && { sourceComment: `${source}comment/${comment}/` }),
    ...other,
  };
}

export const redditTemplates = [
  template(1, 'h9rcma', "Gru points at a presentation board", "Gru's Plan GIF", 'Blank posted by u/ChamodFernandoRCB', 'https://i.redd.it/ha2jwcv5c9551.gif', 480, 271, {
    comment: 'fv0268t',
    blankSource: 'https://www.reddit.com/r/MemeTemplatesOfficial/comments/ha25un/grus_plan_blank_gif/',
    poster: './assets/ranked/reddit/h9rcma.webp',
    thumbnail: './assets/ranked/reddit/h9rcma.webp',
  }),
  template(3, 'ikgsge', "Anime girl points a finger gun", 'Cute Anime Girl Finger-Gun', 'Imgflip blank linked by u/Lots42', 'https://i.imgflip.com/4vba53.png', 1200, 1358, {
    comment: 'gks8v47', imgflip: '294459159/Cute-Anime-Girl-Finger-Gun',
  }),
  template(4, 'f6ai90', "Mabel smiles proudly beside Soos", 'Mabel Looking Proud of Soos', 'Gravity Falls · blank shared by u/mowgliman246', 'https://i.imgur.com/Lfk8va2.jpg', 1242, 912, {
    comment: 'fi54vww', src: './assets/ranked/reddit/f6ai90.webp',
  }),
  template(5, 'hasc88', "Child struggles in pool above a submerged skeleton", 'Drowning Kid and Skeleton', 'Reddit blank shared by u/Ai2ar · Imgflip', 'https://i.imgflip.com/473r26.jpg', 640, 845, {
    comment: 'fv4o482', imgflip: '253797054/Drowning-kid-and-skeleton',
  }),
  template(6, 'id6r5k', "Girl watches Keanu Reeves wave to the crowd", 'Girl Staring at Keanu Reeves', 'r/MemeTemplatesOfficial · Imgflip', 'https://i.imgflip.com/6nm520.png', 347, 542, {
    imgflip: '402461208/Girl-staring-at-Keanu-Reeves',
  }),
  template(8, 'hpouux', "Children climb away from a rabbit on the floor", 'Children Scared of a Rabbit', 'Reddit blank shared by u/Ai2ar · Imgflip', 'https://i.imgflip.com/49enmc.png', 848, 993, {
    comment: 'fxtax5d', imgflip: '257665044/Children-scared-of-rabbit',
  }),
  template(11, 'eytwvo', "Russell receives a badge from Carl", 'The Highest Honor', 'Up · requested by u/blainethepaintrain · Imgflip', 'https://i.imgflip.com/3q9uuv.png', 680, 765, {
    imgflip: '225528439/Highest-Honor',
  }),
  template(17, 'hy6cie', "Two paintings show a rider and white horse", 'Charming Horse', 'Imgflip blank linked by u/Ai2ar', 'https://i.imgflip.com/38lko2.jpg', 486, 607, {
    comment: 'fzat6g1', imgflip: '195842018/Charming-Horse',
  }),
  template(18, 'gehg3t', "Cows react to a milking contest", 'Cow Milking Contest', 'Inky Rickshaw · Reddit blank shared by u/EllieDai · Imgflip', 'https://i.imgflip.com/40y7us.jpg', 960, 960, {
    comment: 'fpnfkp8', imgflip: '243461188/cow-milking-contest',
  }),
  template(19, 'ig66p9', "Mr. Krabs grabs Patrick while SpongeBob watches", 'Mr. Krabs Choking Patrick', 'SpongeBob SquarePants · Reddit blank shared by u/MongerNoLonger · Imgflip', 'https://i.imgflip.com/5dgoy3.png', 1401, 846, {
    comment: 'g2s0qra', imgflip: '324944715/Mr-Krabs-choking-Patrick-and-Spongebob-on-the-side',
  }),
  template(20, 'hs8hs1', "Two astronauts stand against a black sky", 'Always Has Been Without Earth or Gun', 'Reddit blank posted by u/HelpMeILostMyAccount · Imgflip', 'https://i.imgflip.com/4n3frr.jpg', 616, 294, {
    comment: 'fy8yw3r', imgflip: '280656279/Always-has-been-template-without-earth-or-gun',
  }),
  template(21, 'gjn9tr', "Wrestler Edge's face shrinks toward its center", "Edge's Shrinking Face", 'WWE · blank shared by u/Ai2ar', 'https://i.imgur.com/hbey7W5.gif', 336, 168, {
    comment: 'fqmlt2c', kind: 'gif', src: './assets/ranked/reddit/gjn9tr.mp4',
    poster: './assets/ranked/reddit/gjn9tr.webp', thumbnail: './assets/ranked/reddit/gjn9tr.webp',
  }),
  template(22, 'irmp6v', "Four posed portraits form a reaction grid", 'Real-Life Wojak Lineup', 'Template by u/That-Rhino-Guy', 'https://i.redd.it/v4fuvvjrrsm51.jpg', 3464, 3464, {
    thumbnail: './assets/ranked/reddit/irmp6v.webp',
  }),
  template(23, 'f2psp8', "One character stands out in each anime crowd", 'Spot the Protagonist', 'Template posted by u/Sahil1200', 'https://i.redd.it/ycl3ia1q9hg41.jpg', 460, 331, {
    thumbnail: './assets/ranked/reddit/f2psp8.webp',
  }),
  template(25, 'iednch', "Joker runs between Flash and Superman", 'Superman, Flash and Joker Running', 'Requested by u/Ya_Boy_Snow · Imgflip', 'https://i.imgflip.com/5c0eeb.png', 300, 168, {
    imgflip: '322504931/Superman-Flash-and-joker-running',
  }),
];
