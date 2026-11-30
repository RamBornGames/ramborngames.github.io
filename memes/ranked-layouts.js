// Imgflip editor text regions, scaled from the full blank to an 800-pixel-wide canvas.
// Each box is centered at (x, y) and rotates clockwise with the underlying sign or panel.
function box(label, x, y, width, height, color = '#fff', outline = '#000', rotation = 0) {
  const size = Math.min(54, Math.max(24, Math.round(height * 0.56)));
  return { label, x, y, width, height, color, outline, rotation, size, face: 'Arial, sans-serif', weight: 'bold' };
}

export const rankedBoxes = {
  'imgflip-30b1gx': [ // Drake Hotline Bling
    box("Reject", 600, 200, 384, 384, '#000', '#fff'),
    box("Approve", 600, 600, 384, 384, '#000', '#fff'),
  ],
  'imgflip-1g8my4': [ // Two Buttons
    box("Left button", 198, 173, 250, 121, '#000', '#fff', -11),
    box("Right button", 460, 127, 191, 108, '#000', '#fff', -8),
    box("Person choosing", 399, 1085, 746, 162),
  ],
  'imgflip-1ur9b0': [ // Distracted Boyfriend
    box("Passerby", 222, 389, 287, 109),
    box("Boyfriend", 487, 272, 213, 106),
    box("Girlfriend", 694, 336, 179, 137),
  ],
  'imgflip-3oevdk': [ // Bernie I Am Once Again Asking For Your Support
    box("Upper left", 164, 167, 312, 226, '#fff', 'transparent'),
    box("Lower center", 400, 734, 784, 89, '#fff', 'transparent'),
  ],
  'imgflip-3lmzyx': [ // UNO Draw 25 Cards
    box("Card", 242, 318, 243, 163, '#222222', 'transparent'),
    box("Player", 606, 56, 372, 98, '#000', 'transparent'),
  ],
  'imgflip-46e43q': [ // Always Has Been
    box("First astronaut", 347, 175, 286, 39, '#fff', 'transparent'),
    box("Second astronaut", 679, 28, 225, 46, '#fff', 'transparent'),
  ],
  'imgflip-5c7lwq': [ // Anakin Padme 4 Panel
    box("Anakin", 202, 343, 389, 112),
    box("Padmé", 598, 344, 392, 109),
    box("Padmé’s question", 599, 744, 402, 112),
  ],
  'imgflip-22bdq6': [ // Left Exit 12 Off Ramp
    box("Left destination", 247, 175, 132, 186, '#fff', '#024646'),
    box("Right destination", 500, 175, 155, 180, '#fff', '#024646'),
    box("Car", 432, 610, 446, 116, '#fff', '#000', -7),
  ],
  'imgflip-26jxvz': [ // Gru's Plan
    box("First panel", 305, 151, 150, 198, '#000', 'transparent'),
    box("Second panel", 708, 156, 149, 192, '#000', 'transparent'),
    box("Third panel", 309, 412, 144, 194, '#000', 'transparent'),
    box("Fourth panel", 709, 412, 145, 194, '#000', 'transparent'),
  ],
  'imgflip-28j0te': [ // Epic Handshake
    box("Handshake", 309, 113, 305, 167, '#fff', 'transparent'),
    box("Left arm", 175, 382, 313, 157, '#fff', 'transparent', 35),
    box("Right arm", 561, 342, 325, 142, '#fff', 'transparent', -30),
  ],
  'imgflip-2odckz': [ // Marked Safe From
    box("Middle center", 396, 391, 780, 143, '#000', '#fff'),
    box("Upper center", 420, 116, 178, 40, '#fff', '#000', -9),
  ],
  'imgflip-261o3j': [ // Running Away Balloon
    box("Person", 194, 401, 346, 130),
    box("Balloon", 650, 218, 284, 258),
    box("Person below", 107, 874, 201, 173),
    box("Obstacle", 393, 874, 256, 104),
    box("Balloon below", 715, 721, 157, 194),
  ],
  'imgflip-1c1uej': [ // Sad Pablo Escobar
    box("Middle center", 398, 329, 784, 112),
    box("Lower left", 199, 698, 382, 137),
    box("Lower right", 600, 698, 380, 137),
  ],
  'imgflip-54hjww': [ // Trade Offer
    box("I receive", 181, 280, 274, 93, '#fff', 'transparent'),
    box("You receive", 584, 282, 291, 93, '#fff', 'transparent'),
    box("Bottom caption", 397, 981, 782, 106),
  ],
  'imgflip-345v97': [ // Woman Yelling At Cat
    box("Woman", 201, 57, 385, 98, '#000', '#fff'),
    box("Cat", 602, 58, 380, 98, '#000', '#fff'),
  ],
  'imgflip-24y43o': [ // Change My Mind
    box("Sign", 521, 428, 343, 144, '#000', '#dddddd', -7),
    box("Mug", 297, 561, 124, 64, '#000', '#dddddd', -8),
  ],
  'imgflip-9ehk': [ // Batman Slapping Robin
    box("Robin", 202, 80, 349, 147, '#000', 'transparent'),
    box("Batman", 613, 82, 335, 144, '#000', 'transparent'),
  ],
  'imgflip-145qvv': [ // Squidward window
    box("Upper left", 189, 177, 278, 354),
    box("Middle right", 569, 346, 446, 144),
  ],
  'imgflip-1otk96': [ // Mocking Spongebob
    box("Upper center", 399, 75, 785, 137),
    box("Lower center", 399, 482, 785, 113),
  ],
  'imgflip-1o00in': [ // Is This A Pigeon
    box("Person", 226, 104, 406, 169),
    box("Butterfly", 621, 309, 312, 142),
    box("Question", 400, 642, 783, 115),
  ],
  'imgflip-72epa9': [ // 0 days without (Lenny, Simpsons)
    box("Middle right", 601, 193, 366, 96),
    box("Lower center", 380, 440, 202, 96),
  ],
  'imgflip-1jwhww': [ // Expanding Brain
    box("First level", 197, 139, 380, 264),
    box("Second level", 197, 424, 380, 273),
    box("Third level", 197, 696, 380, 243),
    box("Fourth level", 197, 968, 380, 258),
  ],
  'imgflip-46hhvr': [ // Mother Ignoring Kid Drowning In A Pool
    box("Child in the water", 206, 545, 206, 107),
    box("Parent", 400, 347, 206, 120),
    box("Child in the air", 689, 414, 186, 104),
    box("Skeleton", 429, 902, 273, 182),
  ],
  'imgflip-1b42wl': [ // Bike Fall
    box("Upper right", 581, 262, 323, 213, '#000', 'transparent'),
    box("Middle left", 207, 634, 289, 182, '#000', 'transparent'),
    box("Lower right", 565, 819, 346, 123, '#000', 'transparent'),
  ],
  'imgflip-43a45p': [ // Buff Doge vs. Cheems
    box("Left heading", 190, 39, 364, 62, '#000', 'transparent'),
    box("Right heading", 625, 53, 336, 88, '#000', 'transparent'),
    box("Doge", 186, 511, 372, 110, '#000', 'transparent'),
    box("Cheems", 629, 511, 327, 110, '#000', 'transparent'),
  ],
  'imgflip-2za3u1': [ // They're The Same Picture
    box("Left picture", 221, 175, 265, 224, '#000', 'transparent', 11),
    box("Right picture", 626, 228, 317, 228, '#000', 'transparent', 9),
    box("Reaction", 526, 779, 483, 104, '#000', '#fff'),
  ],
  'imgflip-wxica': [ // This Is Fine
    box("Upper left", 204, 71, 372, 107, '#000', '#fff'),
    box("Lower right", 549, 341, 276, 63, '#000', '#fff'),
  ],
  'imgflip-2ybua0': [ // Tuxedo Winnie The Pooh
    box("Casual Pooh", 571, 145, 434, 274, '#000', '#fff'),
    box("Formal Pooh", 571, 439, 434, 264, '#000', '#fff'),
  ],
  'imgflip-4pn1an': [ // They don't know
    box("Upper right", 518, 87, 549, 158),
    box("Lower center", 403, 744, 784, 116),
  ],
  'imgflip-gk5el': [ // Hide the Pain Harold
    box("Middle center", 400, 430, 784, 144),
    box("Lower center", 400, 917, 784, 126),
  ],
  'imgflip-8tw3vb': [ // Bell Curve
    box("Left tail", 136, 319, 229, 83, '#000', 'transparent'),
    box("Center", 397, 38, 189, 76, '#000', 'transparent'),
    box("Right tail", 678, 265, 168, 78, '#000', 'transparent'),
  ],
  'imgflip-1tl71a': [ // I Bet He's Thinking About Other Women
    box("Middle left", 218, 249, 420, 93, '#000', '#fff'),
    box("Lower right", 563, 366, 457, 126, '#000', '#fff'),
  ],
  'imgflip-2gnnjh': [ // Monkey Puppet
    box("Upper center", 400, 88, 784, 160, '#000', 'transparent'),
    box("Upper center", 400, 206, 784, 64, '#000', 'transparent'),
  ],
  'imgflip-2tzo2k': [ // Soldier protecting sleeping child
    box("Upper left", 141, 90, 266, 163),
    box("Middle center", 297, 391, 167, 215),
    box("Lower right", 573, 578, 333, 129),
  ],
  'imgflip-38el31': [ // Clown Applying Makeup
    box("First panel", 203, 109, 390, 201, '#000', 'transparent'),
    box("Second panel", 203, 322, 390, 199, '#000', 'transparent'),
    box("Third panel", 203, 535, 390, 201, '#000', 'transparent'),
    box("Fourth panel", 203, 740, 390, 180, '#000', 'transparent'),
  ],
  'imgflip-5v6gwj': [ // Two guys on a bus
    box("Middle left", 171, 338, 323, 109),
    box("Middle right", 611, 268, 328, 143),
  ],
  'imgflip-3eqjd8': [ // Spider Man Triple
    box("Middle left", 159, 370, 224, 179),
    box("Upper center", 441, 244, 193, 158),
    box("Middle right", 660, 402, 196, 166),
  ],
  'imgflip-1w7ygt': [ // Inhaling Seagull
    box("Upper center", 399, 81, 784, 146),
    box("Upper center", 401, 497, 784, 130),
    box("Middle right", 625, 1047, 306, 103),
    box("Lower center", 400, 1685, 782, 161),
  ],
  'imgflip-2oo7h0': [ // Domino Effect
    box("Upper left", 163, 118, 236, 191),
    box("Lower center", 396, 454, 278, 138),
  ],
  'imgflip-29v4rt': [ // Friendship ended
    box("Upper right", 659, 83, 266, 147),
    box("Upper center", 376, 194, 222, 109),
  ],
  'imgflip-1e7ql7': [ // Evil Kermit
    box("Upper left", 237, 42, 464, 73),
    box("Lower right", 528, 315, 531, 91),
  ],
  'imgflip-33e92f': [ // Three-headed Dragon
    box("Upper center", 400, 88, 784, 160),
    box("Lower left", 110, 504, 162, 184),
    box("Lower center", 389, 462, 175, 183),
    box("Lower right", 674, 482, 180, 189),
  ],
  'imgflip-1nck6k': [ // Sleeping Shaq
    box("Upper left", 194, 212, 372, 408, '#000', '#fff'),
    box("Lower left", 194, 602, 372, 322, '#000', '#fff'),
  ],
  'imgflip-m78d': [ // Boardroom Meeting Suggestion
    box("Upper center", 485, 50, 490, 90, '#000', '#fff'),
    box("Middle left", 119, 419, 173, 47, '#000', '#fff'),
    box("Middle center", 327, 431, 142, 46, '#000', '#fff'),
    box("Middle right", 598, 449, 235, 82, '#000', '#fff'),
  ],
  'imgflip-2reqtg': [ // Flex Tape
    box("Upper right", 632, 92, 320, 170),
    box("Lower center", 480, 633, 333, 126),
    box("Upper left", 243, 223, 176, 102),
  ],
  'imgflip-24zoa8': [ // No - Yes
    box("Upper right", 544, 170, 464, 284),
    box("Lower right", 544, 478, 459, 281),
  ],
  'imgflip-1yz6z4': [ // Types of Headaches meme
    box("Lower right", 573, 549, 345, 65, '#000', '#fff'),
    box("Lower center", 391, 765, 209, 73, '#000', '#fff'),
  ],
  'imgflip-2eeunw': [ // Scooby doo mask reveal
    box("Middle left", 161, 405, 302, 203),
    box("Middle right", 638, 455, 294, 156),
    box("Lower left", 158, 893, 292, 174),
    box("Lower right", 638, 907, 287, 227),
  ],
  'imgflip-58eyvu': [ // where monkey
    box("Upper center", 455, 101, 188, 79),
    box("Middle right", 612, 267, 183, 67),
  ],
  'imgflip-434i5j': [ // A train hitting a school bus
    box("Upper center", 494, 242, 580, 194),
    box("Lower left", 242, 683, 274, 344),
  ],
  'imgflip-3qqcim': [ // Panik Kalm Panik
    box("Panik", 196, 188, 356, 360, '#000', 'transparent'),
    box("Kalm", 196, 561, 356, 355, '#000', 'transparent'),
    box("Panik again", 196, 921, 356, 311, '#000', 'transparent'),
  ],
  'imgflip-3po4m7': [ // Anime Girl Hiding from Terminator
    box("Upper left", 172, 109, 344, 218),
    box("Lower right", 534, 613, 372, 249),
  ],
  'imgflip-3vfrmx': [ // AJ Styles & Undertaker
    box("Middle left", 167, 203, 294, 240),
    box("Upper right", 686, 105, 229, 210),
  ],
  'imgflip-2kbn1e': [ // Surprised Pikachu
    box("Upper center", 402, 41, 782, 70, '#000', '#fff'),
    box("Upper center", 402, 152, 782, 68, '#000', '#fff'),
    box("Upper center", 402, 260, 782, 70, '#000', '#fff'),
  ],
  'imgflip-3nx72a': [ // Grant Gustin over grave
    box("Middle left", 202, 342, 194, 205, '#fff', '#000', -2),
    box("Lower left", 237, 667, 330, 143),
  ],
  'imgflip-1tkjq9': [ // spiderman pointing at spiderman
    box("Middle left", 214, 260, 349, 153),
    box("Lower right", 607, 293, 348, 192),
  ],
  'imgflip-27qxmb': [ // You know, I'm something of a scientist myself
    box("Upper center", 400, 60, 780, 100),
    box("Lower center", 400, 324, 780, 100, '#eeee00'),
  ],
  'imgflip-1qg8fp': [ // Grim Reaper Knocking Door
    box("Upper left", 107, 125, 139, 143),
    box("Upper center", 333, 124, 219, 166),
    box("Upper right", 635, 137, 222, 216),
  ],
  'imgflip-28s2gu': [ // Who Killed Hannibal
    box("Middle right", 558, 337, 334, 145),
    box("Middle left", 193, 390, 311, 111),
    box("Lower right", 537, 813, 512, 135),
  ],
  'imgflip-176h0h': [ // say the line bart! simpsons
    box("Upper center", 402, 387, 784, 110),
    box("Middle center", 408, 554, 784, 163),
    box("Lower center", 392, 1243, 784, 146),
  ],
  'imgflip-bwu6w': [ // c'mon do something
    box("Upper center", 489, 121, 606, 225),
    box("Lower right", 549, 680, 503, 183),
  ],
  'imgflip-1yxkcp': [ // Blank Nut Button
    box("Upper center", 399, 82, 783, 148),
    box("Middle left", 213, 373, 289, 187),
  ],
  'imgflip-2cjr7j': [ // is this butterfly
    box("Person", 207, 98, 397, 180),
    box("Butterfly", 663, 314, 274, 122),
    box("Question", 393, 656, 784, 129),
  ],
  'imgflip-5o32tt': [ // Gus Fring we are not the same
    box("Upper center", 400, 151, 784, 286),
    box("Middle center", 407, 665, 784, 286),
    box("Lower center", 405, 998, 784, 286),
  ],
  'imgflip-1iruch': [ // Drake Blank
    box("Reject", 594, 202, 388, 379),
    box("Approve", 594, 602, 388, 351),
  ],
  'imgflip-54d9lj': [ // Two Paths
    box("Upper left", 190, 252, 380, 187),
    box("Upper right", 589, 254, 400, 193),
    box("Lower center", 397, 730, 202, 141),
  ],
  'imgflip-21tqf4': [ // The Scroll Of Truth
    box("Lower left", 219, 526, 140, 167, '#000', '#fff'),
    box("Lower right", 578, 700, 343, 73),
  ],
  'imgflip-grr': [ // The Rock Driving
    box("Upper right", 615, 124, 338, 167, '#000', '#fff'),
    box("Middle right", 627, 444, 323, 150, '#000', '#fff'),
  ],
  'imgflip-5youx3': [ // whe i'm in a competition and my opponent is
    box("Upper center", 404, 142, 792, 125),
    box("Middle right", 624, 352, 353, 143),
  ],
  'imgflip-1ii4oc': [ // Trump Bill Signing
    box("Middle center", 414, 367, 191, 258, '#000', '#beced9'),
    box("Middle right", 642, 340, 193, 196, '#000', '#beced3'),
  ],
  'imgflip-2896ro': [ // American Chopper Argument
    box("First line", 400, 366, 782, 155),
    box("Second line", 534, 816, 512, 155),
    box("Third line", 492, 1271, 594, 149),
    box("Fourth line", 183, 1709, 354, 174),
    box("Last line", 400, 2170, 785, 118),
  ],
  'imgflip-u0pf0': [ // Disappointed Black Guy
    box("Upper left", 236, 123, 456, 230, '#000', 'transparent'),
    box("Lower left", 236, 382, 456, 225, '#000', 'transparent'),
  ],
  'imgflip-2t8r9a': [ // Here it comes
    box("Upper left", 199, 144, 320, 195),
    box("Lower center", 400, 362, 781, 111),
  ],
  'imgflip-s2zxn': [ // Wolverine Remember
    box("Upper left", 273, 81, 529, 145),
    box("Lower center", 435, 762, 325, 274),
  ],
  'imgflip-6l39r2': [ // Goose Chase
    box("Middle right", 630, 322, 274, 181),
    box("Lower left", 146, 716, 269, 119),
  ],
  'imgflip-34eewo': [ // Moe throws Barney
    box("Upper center", 371, 363, 268, 187),
    box("Middle center", 330, 770, 245, 207),
    box("Lower left", 124, 1261, 199, 205),
  ],
  'imgflip-49gdf9': [ // undertaker
    box("Upper right", 669, 185, 261, 220),
    box("Lower left", 220, 484, 441, 279),
  ],
  'imgflip-55ian8': [ // i receive you receive
    box("I receive", 158, 335, 296, 239),
    box("You receive", 624, 338, 304, 254),
  ],
  'imgflip-23znef': [ // Mr. McMahon reaction
    box("First panel", 173, 137, 354, 259),
    box("Second panel", 173, 421, 354, 268),
    box("Third panel", 173, 705, 354, 237),
    box("Fourth panel", 173, 997, 354, 277),
  ],
  'imgflip-39osmx': [ // Kombucha Girl
    box("Upper left", 200, 125, 384, 233),
    box("Upper right", 611, 122, 379, 238),
  ],
  'imgflip-2xytmc': [ // What Gives People Feelings of Power
    box("Middle center", 400, 267, 784, 56),
    box("Lower left", 131, 610, 247, 198),
  ],
  'imgflip-2equ7w': [ // Don't make me tap the sign
    box("Lower center", 411, 860, 596, 289),
    box("Lower right", 602, 1112, 380, 131),
  ],
  'imgflip-2ji8hx': [ // the office congratulations
    box("Middle left", 189, 385, 377, 218),
    box("Middle right", 620, 449, 361, 226),
  ],
  'imgflip-1hhv9m': [ // obama medal
    box("Middle right", 580, 291, 338, 145),
    box("Lower left", 177, 410, 338, 127),
  ],
};
