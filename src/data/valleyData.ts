export type AtmosphereMood = 'aurora' | 'bluehour' | 'blizzard' | 'starlight';

export interface MoodConfig {
  id: AtmosphereMood;
  label: string;
  tagline: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  moonColor: string;
  moonIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  auroraMult: number;
  snowMult: number;
}

export const MOOD_PRESETS: Record<AtmosphereMood, MoodConfig> = {
  aurora: {
    id: 'aurora',
    label: 'Midnight Aurora',
    tagline: 'Emerald ribbons over deep arctic indigo',
    skyTop: '#030816',
    skyMid: '#08162e',
    skyHorizon: '#10294a',
    fogColor: '#09172d',
    fogNear: 58,
    fogFar: 205,
    moonColor: '#b7d7ff',
    moonIntensity: 1.35,
    ambientColor: '#4d73a8',
    ambientIntensity: 0.42,
    auroraMult: 1.0,
    snowMult: 0.85
  },
  bluehour: {
    id: 'bluehour',
    label: 'Nordic Blue Hour',
    tagline: 'Cobalt twilight and rose-gold horizon',
    skyTop: '#0b1838',
    skyMid: '#1a2f5c',
    skyHorizon: '#4e3b5c',
    fogColor: '#17284b',
    fogNear: 62,
    fogFar: 215,
    moonColor: '#ffd9c2',
    moonIntensity: 1.55,
    ambientColor: '#6d86b8',
    ambientIntensity: 0.56,
    auroraMult: 0.35,
    snowMult: 0.65
  },
  blizzard: {
    id: 'blizzard',
    label: 'Candlelit Blizzard',
    tagline: 'Heavy drifting snow and warm lantern glow',
    skyTop: '#050b18',
    skyMid: '#0c182c',
    skyHorizon: '#182840',
    fogColor: '#0f1c31',
    fogNear: 34,
    fogFar: 130,
    moonColor: '#98bce8',
    moonIntensity: 0.95,
    ambientColor: '#48628a',
    ambientIntensity: 0.38,
    auroraMult: 0.25,
    snowMult: 1.6
  },
  starlight: {
    id: 'starlight',
    label: 'Clear Starlight',
    tagline: 'Crisp Milky Way frost and diamond snow',
    skyTop: '#02040d',
    skyMid: '#060d20',
    skyHorizon: '#0d1b36',
    fogColor: '#060e20',
    fogNear: 75,
    fogFar: 235,
    moonColor: '#d0e6ff',
    moonIntensity: 1.45,
    ambientColor: '#3f5f94',
    ambientIntensity: 0.35,
    auroraMult: 0.6,
    snowMult: 0.45
  }
};

export interface LandmarkDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  cameraPos: [number, number, number];
  target: [number, number, number];
}

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'plaza',
    name: 'Evergreen Square',
    shortName: 'Square',
    subtitle: 'The grand snow-dusted pine and market lanterns at the heart of the valley',
    cameraPos: [0, 7.5, 25],
    target: [0, 5.5, 0]
  },
  {
    id: 'village',
    name: 'Lantern Village',
    shortName: 'Village',
    subtitle: 'Timber Nordic cabins with woodsmoke curling into the midnight air',
    cameraPos: [-12, 8.2, 11],
    target: [-29, 3.6, -5]
  },
  {
    id: 'lake',
    name: 'Mirror Lake & Pier',
    shortName: 'Lake',
    subtitle: 'Still alpine ice, a weathered timber dock, and a crackling shore fire',
    cameraPos: [10, 6.2, 26],
    target: [28, 0.8, 11]
  },
  {
    id: 'waterfall',
    name: 'Frozen Icefall',
    shortName: 'Icefall',
    subtitle: 'Cascading glacial ice over dark basalt cliffs and a stone footbridge',
    cameraPos: [17, 7.2, -13],
    target: [35, 5.8, -28]
  },
  {
    id: 'forest',
    name: 'Whispering Pines',
    shortName: 'Pines',
    subtitle: 'A quiet clearing guarded by a frost stag beneath hanging winter charms',
    cameraPos: [-18, 6.5, -24],
    target: [-32, 4.5, -38]
  },
  {
    id: 'observatory',
    name: 'Starlight Ridge',
    shortName: 'Ridge',
    subtitle: 'The copper dome overlook and wish-lantern brazier high above Wintervale',
    cameraPos: [14, 18.5, -41],
    target: [0, 13.8, -56]
  },
  {
    id: 'aerial',
    name: 'Valley Panorama',
    shortName: 'Overview',
    subtitle: 'A sweeping vista across the entire snow-covered alpine bowl',
    cameraPos: [-46, 34, 48],
    target: [2, 3, -12]
  }
];

export interface Keepsake {
  id: string;
  title: string;
  location: string;
  position: [number, number, number];
  dateLabel: string;
  body: string;
  author: string;
}

export const KEEPSAKES: Keepsake[] = [
  {
    id: 'k-tree-tag',
    title: 'A Ribbon Tied to the Lowest Bough',
    location: 'Evergreen Square',
    position: [4.2, 1.3, 4.8],
    dateLabel: 'December 24 · 21:10',
    body: 'Every year someone ties a fresh gold ribbon here before the square fills up. You never see who does it—only the footprints disappearing toward the bakery.',
    author: 'The Square Keeper'
  },
  {
    id: 'k-market-cocoa',
    title: 'Cardamom & Cinnamon Recipe',
    location: 'Market Stall',
    position: [-9.2, 2.2, 6.5],
    dateLabel: 'December 22 · 18:40',
    body: 'Warm whole milk slowly, crush three green cardamom pods, add dark chocolate and a pinch of sea salt. Drink it outside while snow lands on your coat sleeves.',
    author: 'Maren at the North Stall'
  },
  {
    id: 'k-cabin-1',
    title: 'Note in the Red Mailbox',
    location: 'Hearthstone Cabin',
    position: [-23.5, 2.5, 3.2],
    dateLabel: 'December 23 · 19:15',
    body: 'Left a loaf of saffron bread on your porch rail. The snow is deep tonight—come over once the kettle boils and bring the old vinyl records.',
    author: 'Henrik & Linnea'
  },
  {
    id: 'k-cabin-2',
    title: 'Postcard from the Coast',
    location: 'Birchwood Chalet',
    position: [-34.5, 2.7, -4.5],
    dateLabel: 'December 20 · 14:05',
    body: 'Even from a thousand miles away, I can still hear the crunch of boots on dry valley snow and the bells ringing from the square at midnight.',
    author: 'Soren'
  },
  {
    id: 'k-cabin-3',
    title: 'The Woodcarver’s Ledger',
    location: 'Pine Ridge Cottage',
    position: [-25.0, 2.6, -15.0],
    dateLabel: 'December 24 · 16:50',
    body: 'Twelve wooden stars carved from fallen cedar, sanded smooth by firelight. One for every winter we made it through together.',
    author: 'Old Tomas'
  },
  {
    id: 'k-pier-bell',
    title: 'Brass Bell on the Timber Pier',
    location: 'Mirror Lake',
    position: [20.5, 1.4, 12.2],
    dateLabel: 'December 24 · 22:00',
    body: 'Ring it once when the lake freezes solid. The sound carries cleanly across the ice and bounces back off the waterfall cliffs two seconds later.',
    author: 'Lake Watch'
  },
  {
    id: 'k-firepit-ember',
    title: 'Warmth by the Shore',
    location: 'Lakeside Firepit',
    position: [15.5, 1.5, 19.2],
    dateLabel: 'December 24 · 23:12',
    body: 'Strangers rarely stay strangers around a winter fire. Sit for five minutes, warm your palms, and watch the sparks race the snowflakes upward.',
    author: 'A Passing Traveler'
  },
  {
    id: 'k-rowboat',
    title: 'Frozen Oars',
    location: 'North Shore',
    position: [36.5, 0.9, 17.5],
    dateLabel: 'December 18 · 11:30',
    body: 'Pulled the boat halfway onto the bank before the first deep frost. Until April, it belongs to the snowdrifts and the reflection of the aurora.',
    author: 'Erik'
  },
  {
    id: 'k-bridge-stone',
    title: 'Carved Under the Arch',
    location: 'Stone Footbridge',
    position: [30.5, 1.8, -14.5],
    dateLabel: 'December 24 · 20:30',
    body: 'Look straight north from the crest of the bridge—when the sky clears, the aurora aligns directly above the frozen cascade.',
    author: 'Clara'
  },
  {
    id: 'k-ice-grotto',
    title: 'Echoes Inside the Icefall',
    location: 'Frozen Icefall',
    position: [33.5, 1.4, -24.5],
    dateLabel: 'December 21 · 23:55',
    body: 'Even in midwinter you can still hear a thin thread of water moving behind the blue ice—proof that spring is only resting, never gone.',
    author: 'Winter Solstice Log'
  },
  {
    id: 'k-shrine-charm',
    title: 'Paper Charm in the Wind',
    location: 'Whispering Pines',
    position: [-32.0, 4.4, -36.5],
    dateLabel: 'December 24 · 17:45',
    body: 'May the year ahead be quieter where you need peace, brighter where you felt lost, and filled with people who are genuinely glad you walked in.',
    author: 'Anonymous'
  },
  {
    id: 'k-stag-clearing',
    title: 'The Winter Guardian',
    location: 'Pine Clearing',
    position: [-36.2, 4.3, -41.5],
    dateLabel: 'December 23 · 22:40',
    body: 'Children say if you stand still in the clearing when the snow slows down, you can see your breath turn into tiny floating stars.',
    author: 'Wintervale Folklore'
  },
  {
    id: 'k-ridge-path',
    title: 'Lantern Post #7',
    location: 'Observatory Trail',
    position: [2.8, 6.8, -36.0],
    dateLabel: 'December 24 · 21:55',
    body: 'Halfway up the ridge—pause here and look back over your shoulder. The whole village glows like a handful of embers dropped in fresh snow.',
    author: 'Trail Marker'
  },
  {
    id: 'k-telescope',
    title: 'Astronomer’s Margin Note',
    location: 'Starlight Observatory',
    position: [-4.5, 13.0, -54.5],
    dateLabel: 'December 25 · 00:01',
    body: 'The light reaching this lens tonight left distant stars centuries ago. Funny how a single warm window in the valley still feels brighter than all of them.',
    author: 'Dr. Astrid Lind'
  },
  {
    id: 'k-launch-brazier',
    title: 'The Lantern Tradition',
    location: 'Observatory Deck',
    position: [5.5, 12.8, -51.5],
    dateLabel: 'December 24 · 23:45',
    body: 'Write a wish for someone you love and release it into the valley air. Even if they are far away tonight, the sky connects every roof.',
    author: 'Wintervale Chronicle'
  },
  {
    id: 'k-midnight-wish',
    title: 'Midnight Toast',
    location: 'South Overlook',
    position: [-14.0, 2.2, 22.0],
    dateLabel: 'December 25 · 00:00',
    body: 'Merry Christmas. Wherever you are reading this—take a slow breath, turn the music up a little, and let tonight feel unhurried.',
    author: 'From Wintervale'
  }
];

export interface WishLantern {
  id: string;
  sender: string;
  recipient: string;
  message: string;
  color: string;
  origin: [number, number, number];
  phase: number;
  speed: number;
  isUser?: boolean;
}

export const INITIAL_WISHES: WishLantern[] = [
  {
    id: 'w-1',
    sender: 'Aanya',
    recipient: 'Everyone Far From Home',
    message: 'Wishing you warm tea, peaceful nights, and a year that treats you gently.',
    color: '#ffbe6b',
    origin: [6, 14, -18],
    phase: 0.4,
    speed: 0.35
  },
  {
    id: 'w-2',
    sender: 'Liam',
    recipient: 'Mom & Dad',
    message: 'Thank you for every winter we spent laughing in the kitchen. Merry Christmas.',
    color: '#ffd68a',
    origin: [-14, 17, -12],
    phase: 1.7,
    speed: 0.28
  },
  {
    id: 'w-3',
    sender: 'Nora',
    recipient: 'Old Friends',
    message: 'May our paths cross again in 2027 over late-night coffee and loud music.',
    color: '#ff9e64',
    origin: [22, 13, 6],
    phase: 3.1,
    speed: 0.32
  },
  {
    id: 'w-4',
    sender: 'Kenji',
    recipient: 'The Midnight Builders',
    message: 'Keep crafting things that make people stop and stare in wonder.',
    color: '#ffe0a3',
    origin: [-8, 19, -38],
    phase: 4.5,
    speed: 0.26
  },
  {
    id: 'w-5',
    sender: 'Elena',
    recipient: 'My Little Sister',
    message: 'Never lose the way you light up every room the second you walk in.',
    color: '#ffb076',
    origin: [16, 16, -34],
    phase: 2.3,
    speed: 0.31
  }
];

export function encodeWishToHash(wish: Pick<WishLantern, 'sender' | 'recipient' | 'message'>): string {
  try {
    const json = JSON.stringify(wish);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return `#wish=${b64}`;
  } catch {
    return '';
  }
}

export function decodeWishFromHash(): Pick<WishLantern, 'sender' | 'recipient' | 'message'> | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#wish=')) return null;
    const b64 = hash.slice(6);
    const json = decodeURIComponent(escape(atob(b64)));
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed.message === 'string') {
      return {
        sender: String(parsed.sender || 'A Friend'),
        recipient: String(parsed.recipient || 'You'),
        message: String(parsed.message)
      };
    }
  } catch {
    // ignore invalid hash
  }
  return null;
}
