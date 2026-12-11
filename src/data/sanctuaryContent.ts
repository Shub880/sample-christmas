export interface WinterMemory {
  id: string;
  chapter: string;
  title: string;
  body: string;
}

export interface WishLanternData {
  id: string;
  to: string;
  from: string;
  message: string;
  isUserCreated?: boolean;
}

export interface ConstellationDef {
  id: string;
  name: string;
  lore: string;
  stars: [number, number, number][];
  edges: [number, number][];
}

export interface ChapterMeta {
  index: number;
  roman: string;
  shortName: string;
  kicker: string;
  title: string;
  body: string;
  accentClass: string;
  scrollStop: number;
  fogColor: string;
  fogDensity: number;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 0,
    roman: 'I',
    shortName: 'Fjord',
    kicker: 'Chapter I · The Obsidian Fjord',
    title: 'Step through the glass into winter.',
    body: 'Scroll slowly to glide across the mirror-ice fjord and pass straight through the refractive solstice portal.',
    accentClass: 'text-sky-200',
    scrollStop: 0.0,
    fogColor: '#040a18',
    fogDensity: 0.017
  },
  {
    index: 1,
    roman: 'II',
    shortName: 'Cathedral',
    kicker: 'Chapter II · Cathedral of Glass & Sound',
    title: 'A living tree woven from starlight.',
    body: 'Tap the glowing harmonic orbs suspended in the crystal boughs to ring celesta chords and awaken hidden Christmas memories.',
    accentClass: 'text-cyan-200',
    scrollStop: 0.29,
    fogColor: '#051520',
    fogDensity: 0.015
  },
  {
    index: 2,
    roman: 'III',
    shortName: 'Hearth',
    kicker: 'Chapter III · The Hearth Bridge',
    title: 'Warmth suspended above the snow.',
    body: 'Listen to the crackle of the bridge braziers. Click any ascending golden lantern to read its wish — or release your own into the sky.',
    accentClass: 'text-amber-200',
    scrollStop: 0.54,
    fogColor: '#160b0a',
    fogDensity: 0.016
  },
  {
    index: 3,
    roman: 'IV',
    shortName: 'Observatory',
    kicker: 'Chapter IV · The Constellation Sky',
    title: 'Trace the stars to wake the aurora.',
    body: 'Click the bright constellation stars around the golden astrolabe to weave three mythic winter patterns and call a meteor shower.',
    accentClass: 'text-emerald-200',
    scrollStop: 0.77,
    fogColor: '#040c1a',
    fogDensity: 0.011
  },
  {
    index: 4,
    roman: 'V',
    shortName: 'Summit',
    kicker: 'Chapter V · The Starlight Summit',
    title: 'May your year shine as brightly as tonight.',
    body: 'Craft a personal Christmas lantern link for someone you love, open your Sanctuary Journal, or fly back to the fjord.',
    accentClass: 'text-amber-200',
    scrollStop: 0.99,
    fogColor: '#050816',
    fogDensity: 0.012
  }
];

export const WINTER_MEMORIES: WinterMemory[] = [
  {
    id: 'mem-1',
    chapter: 'Cathedral',
    title: 'The First Snowfall',
    body: 'The best Christmas gifts are never wrapped in paper — they are the people who stay until the fireplace fades to embers.'
  },
  {
    id: 'mem-2',
    chapter: 'Cathedral',
    title: 'Cocoa Physics',
    body: 'May your hot chocolate stay warm longer than your phone battery, and your laughs echo well past midnight.'
  },
  {
    id: 'mem-3',
    chapter: 'Cathedral',
    title: 'Untangled Lights',
    body: 'Somewhere tonight, a tangled box of fairy lights just untangled itself on the very first pull. Consider that your good omen.'
  },
  {
    id: 'mem-4',
    chapter: 'Cathedral',
    title: 'North Pole Dispatch',
    body: 'Official verdict from the Winter Council: plot twist, you were on the Nice list the entire year.'
  },
  {
    id: 'mem-5',
    chapter: 'Cathedral',
    title: 'Quiet Wonder',
    body: 'Take a deep breath. You navigated every storm of 2026 and still kept your curiosity alive.'
  },
  {
    id: 'mem-6',
    chapter: 'Cathedral',
    title: 'Streetlamp Snow',
    body: 'Here is to cold noses, warm hands, and that unmistakable hush when snow drifts through amber streetlamp light.'
  },
  {
    id: 'mem-7',
    chapter: 'Cathedral',
    title: 'Second Dessert Clause',
    body: 'This crystal bauble legally clears you for an extra slice of cake or warm pie tonight. No questions asked.'
  },
  {
    id: 'mem-8',
    chapter: 'Cathedral',
    title: 'Same December Sky',
    body: 'Even across oceans and time zones, everyone you miss is looking up at the very same winter stars tonight.'
  },
  {
    id: 'mem-9',
    chapter: 'Cathedral',
    title: 'The Builders’ Toast',
    body: 'May 2027 bring you bold adventures, gentle mornings, and projects that make your eyes light up at 2 AM.'
  },
  {
    id: 'mem-10',
    chapter: 'Cathedral',
    title: 'Harmonic Resonance',
    body: 'Legend says every crystal chime rung inside the Cathedral sends a tiny spark of warmth to someone thinking of you.'
  },
  {
    id: 'mem-11',
    chapter: 'Cathedral',
    title: 'Midnight Pine',
    body: 'Cedar, cinnamon, cold glass, and distant bells — the four ingredients of a December night you never forget.'
  },
  {
    id: 'mem-12',
    chapter: 'Cathedral',
    title: 'The Twelfth Star',
    body: 'You awakened the twelfth solstice memory. May your brightest, quietest wish find its way home this winter.'
  }
];

export const INITIAL_WISHES: WishLanternData[] = [
  {
    id: 'w-1',
    to: 'Everyone Traveling Home',
    from: 'The North Star',
    message: 'May every road tonight be clear, warm, and waiting with open arms and loud laughter.'
  },
  {
    id: 'w-2',
    to: 'Old Friends Far Away',
    from: 'Under the Same Sky',
    message: 'Miles apart, still raising a warm mug to all the memories we have not made yet.'
  },
  {
    id: 'w-3',
    to: 'Dreamers & Night Owls',
    from: 'Solstice Sanctuary',
    message: 'Keep building impossible, luminous things in 2027 — and remember to pause long enough to watch the snow.'
  },
  {
    id: 'w-4',
    to: 'Family Around the Table',
    from: 'With Warmth',
    message: 'Thank you for being the warmth inside every winter.'
  },
  {
    id: 'w-5',
    to: 'Whoever Caught This Lantern',
    from: 'A Passing Stargazer',
    message: 'I hope something unexpectedly wonderful finds you before the year turns.'
  }
];

// 3 Interactive 3D Constellations positioned around Chapter IV (z ≈ -188)
export const CONSTELLATIONS: ConstellationDef[] = [
  {
    id: 'winter-stag',
    name: 'The Winter Stag',
    lore: 'Guardian of the northern pine valleys — said to carry lantern light between distant homes on Christmas Eve.',
    stars: [
      [-11, 14, -188],
      [-8.5, 16.5, -186],
      [-6, 15.2, -189],
      [-4.2, 18.4, -187],
      [-7.2, 19.6, -185]
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 4],
      [2, 3]
    ]
  },
  {
    id: 'north-crown',
    name: 'The North Crown',
    lore: 'Seven frost-diamonds circling the pole star; when illuminated, the aurora swells in celebration.',
    stars: [
      [-2.5, 22.5, -196],
      [0, 24.2, -198],
      [2.6, 22.4, -196],
      [4.2, 19.8, -194],
      [-4.1, 19.9, -194]
    ],
    edges: [
      [4, 0],
      [0, 1],
      [1, 2],
      [2, 3]
    ]
  },
  {
    id: 'starlight-sleigh',
    name: 'The Sleigh of Stars',
    lore: 'A bright arc streaking eastward across the solstice sky — leaving trails of silver stardust in its wake.',
    stars: [
      [7.5, 15.0, -187],
      [9.6, 16.4, -186],
      [11.8, 15.6, -189],
      [13.4, 17.8, -188],
      [10.8, 18.6, -185]
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4]
    ]
  }
];
