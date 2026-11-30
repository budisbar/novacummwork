export interface AvatarOption {
  id: string;
  name: string;
  emoji: string;
  bgGradient: string;
  ringColor: string;
  svgDataUri: string;
}

function makeAvatarSvg(opts: {
  bg1: string;
  bg2: string;
  face: string;
  accColor: string;
  eyeStyle: 'cool' | 'wide' | 'happy' | 'sleepy' | 'wink' | 'laser' | 'star';
  mouthStyle: 'smile' | 'grin' | 'cat' | 'sip' | 'o' | 'smirk';
  hat?: 'crown' | 'headphones' | 'beanie' | 'ears' | 'halo' | 'sprout' | 'horns' | 'cap';
  glasses?: 'shades' | 'round' | 'cyber' | 'none';
}): string {
  const { bg1, bg2, face, accColor, eyeStyle, mouthStyle, hat, glasses } = opts;

  let eyes = '';
  if (eyeStyle === 'cool') {
    eyes = `<circle cx="38" cy="52" r="4.5" fill="#111318"/><circle cx="62" cy="52" r="4.5" fill="#111318"/><circle cx="39.5" cy="50.5" r="1.5" fill="#FFF"/><circle cx="63.5" cy="50.5" r="1.5" fill="#FFF"/>`;
  } else if (eyeStyle === 'wide') {
    eyes = `<circle cx="38" cy="52" r="6" fill="#FFF"/><circle cx="62" cy="52" r="6" fill="#FFF"/><circle cx="38" cy="52" r="3.2" fill="#111318"/><circle cx="62" cy="52" r="3.2" fill="#111318"/>`;
  } else if (eyeStyle === 'happy') {
    eyes = `<path d="M32 53 Q38 46 44 53" stroke="#111318" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M56 53 Q62 46 68 53" stroke="#111318" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  } else if (eyeStyle === 'sleepy') {
    eyes = `<line x1="32" y1="52" x2="44" y2="52" stroke="#111318" stroke-width="3.5" stroke-linecap="round"/><line x1="56" y1="52" x2="68" y2="52" stroke="#111318" stroke-width="3.5" stroke-linecap="round"/><path d="M33 56 Q38 59 43 56" stroke="#64748B" stroke-width="1.8" fill="none"/><path d="M57 56 Q62 59 67 56" stroke="#64748B" stroke-width="1.8" fill="none"/>`;
  } else if (eyeStyle === 'wink') {
    eyes = `<circle cx="38" cy="52" r="4.5" fill="#111318"/><path d="M56 52 Q62 46 68 52" stroke="#111318" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  } else if (eyeStyle === 'laser') {
    eyes = `<circle cx="38" cy="52" r="5" fill="#EF4444"/><circle cx="62" cy="52" r="5" fill="#EF4444"/><circle cx="38" cy="52" r="2" fill="#FEF08A"/><circle cx="62" cy="52" r="2" fill="#FEF08A"/>`;
  } else {
    eyes = `<polygon points="38,45 40,50 45,50 41,53 42,58 38,55 34,58 35,53 31,50 36,50" fill="#F59E0B"/><polygon points="62,45 64,50 69,50 65,53 66,58 62,55 58,58 59,53 55,50 60,50" fill="#F59E0B"/>`;
  }

  let mouth = '';
  if (mouthStyle === 'smile') {
    mouth = `<path d="M40 65 Q50 74 60 65" stroke="#111318" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  } else if (mouthStyle === 'grin') {
    mouth = `<path d="M38 63 Q50 76 62 63 Z" fill="#111318"/><path d="M43 69 Q50 73 57 69" stroke="#F43F5E" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  } else if (mouthStyle === 'cat') {
    mouth = `<path d="M41 65 Q45.5 70 50 65 Q54.5 70 59 65" stroke="#111318" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
  } else if (mouthStyle === 'sip') {
    mouth = `<circle cx="50" cy="67" r="4" fill="#111318"/><rect x="52" y="58" width="12" height="15" rx="2" fill="#FFF" stroke="#111318" stroke-width="2"/><line x1="50" y1="66" x2="55" y2="59" stroke="${accColor}" stroke-width="2.5"/>`;
  } else if (mouthStyle === 'o') {
    mouth = `<ellipse cx="50" cy="67" rx="5" ry="6" fill="#111318"/>`;
  } else {
    mouth = `<path d="M42 67 Q53 67 60 62" stroke="#111318" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  }

  let hatSvg = '';
  if (hat === 'crown') {
    hatSvg = `<polygon points="28,30 35,14 50,24 65,14 72,30" fill="#FBBF24" stroke="#111318" stroke-width="2.5" stroke-linejoin="round"/>`;
  } else if (hat === 'headphones') {
    hatSvg = `<path d="M22 52 A28 28 0 0 1 78 52" stroke="${accColor}" stroke-width="6" fill="none"/><rect x="16" y="44" width="9" height="18" rx="4" fill="${accColor}"/><rect x="75" y="44" width="9" height="18" rx="4" fill="${accColor}"/>`;
  } else if (hat === 'beanie') {
    hatSvg = `<path d="M25 36 Q50 12 75 36 Z" fill="${accColor}" stroke="#111318" stroke-width="2.5"/><circle cx="50" cy="16" r="5" fill="${accColor}"/>`;
  } else if (hat === 'ears') {
    hatSvg = `<polygon points="24,38 20,16 38,26" fill="${face}" stroke="#111318" stroke-width="2.5"/><polygon points="76,38 80,16 62,26" fill="${face}" stroke="#111318" stroke-width="2.5"/>`;
  } else if (hat === 'halo') {
    hatSvg = `<ellipse cx="50" cy="15" rx="20" ry="5" fill="none" stroke="#FDE047" stroke-width="4"/>`;
  } else if (hat === 'sprout') {
    hatSvg = `<path d="M50 26 L50 14" stroke="#22C55E" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="43" cy="14" rx="7" ry="4" transform="rotate(-20 43 14)" fill="#22C55E"/><ellipse cx="57" cy="14" rx="7" ry="4" transform="rotate(20 57 14)" fill="#4ADE80"/>`;
  } else if (hat === 'horns') {
    hatSvg = `<path d="M28 30 Q20 14 34 22" fill="#EF4444" stroke="#111318" stroke-width="2.5"/><path d="M72 30 Q80 14 66 22" fill="#EF4444" stroke="#111318" stroke-width="2.5"/>`;
  } else if (hat === 'cap') {
    hatSvg = `<path d="M24 34 Q50 15 76 34 Z" fill="${accColor}"/><rect x="22" y="31" width="58" height="6" rx="3" fill="${accColor}"/>`;
  }

  let glassesSvg = '';
  if (glasses === 'shades') {
    glassesSvg = `<rect x="27" y="45" width="20" height="13" rx="3" fill="#111318"/><rect x="53" y="45" width="20" height="13" rx="3" fill="#111318"/><line x1="47" y1="50" x2="53" y2="50" stroke="#111318" stroke-width="3"/><line x1="30" y1="48" x2="36" y2="48" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>`;
  } else if (glasses === 'round') {
    glassesSvg = `<circle cx="38" cy="52" r="10" fill="none" stroke="${accColor}" stroke-width="3"/><circle cx="62" cy="52" r="10" fill="none" stroke="${accColor}" stroke-width="3"/><line x1="48" y1="52" x2="52" y2="52" stroke="${accColor}" stroke-width="3"/>`;
  } else if (glasses === 'cyber') {
    glassesSvg = `<rect x="26" y="46" width="48" height="11" rx="4" fill="${accColor}" fill-opacity="0.85" stroke="#FFF" stroke-width="2"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="50" fill="url(#g)"/>
    <circle cx="50" cy="55" r="28" fill="${face}" stroke="#111318" stroke-width="3"/>
    <circle cx="31" cy="60" r="4" fill="#F43F5E" fill-opacity="0.35"/>
    <circle cx="69" cy="60" r="4" fill="#F43F5E" fill-opacity="0.35"/>
    ${hatSvg}
    ${eyes}
    ${glassesSvg}
    ${mouth}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const WORKSHOP_AVATARS: AvatarOption[] = [
  {
    id: 'av-1',
    name: 'Espresso King',
    emoji: '☕',
    bgGradient: 'from-amber-500 to-orange-600',
    ringColor: 'ring-amber-400',
    svgDataUri: makeAvatarSvg({ bg1: '#F59E0B', bg2: '#EA580C', face: '#FDE68A', accColor: '#78350F', eyeStyle: 'wide', mouthStyle: 'sip', hat: 'crown' }),
  },
  {
    id: 'av-2',
    name: 'Zen Guru',
    emoji: '🧘',
    bgGradient: 'from-emerald-500 to-teal-600',
    ringColor: 'ring-emerald-400',
    svgDataUri: makeAvatarSvg({ bg1: '#10B981', bg2: '#0D9488', face: '#A7F3D0', accColor: '#065F46', eyeStyle: 'happy', mouthStyle: 'smile', hat: 'halo' }),
  },
  {
    id: 'av-3',
    name: 'CEO of Naps',
    emoji: '😴',
    bgGradient: 'from-indigo-500 to-purple-600',
    ringColor: 'ring-indigo-400',
    svgDataUri: makeAvatarSvg({ bg1: '#6366F1', bg2: '#9333EA', face: '#DDD6FE', accColor: '#312E81', eyeStyle: 'sleepy', mouthStyle: 'o', hat: 'beanie' }),
  },
  {
    id: 'av-4',
    name: 'Office Cat',
    emoji: '🐱',
    bgGradient: 'from-pink-500 to-rose-600',
    ringColor: 'ring-pink-400',
    svgDataUri: makeAvatarSvg({ bg1: '#EC4899', bg2: '#E11D48', face: '#FBCFE8', accColor: '#831843', eyeStyle: 'wink', mouthStyle: 'cat', hat: 'ears' }),
  },
  {
    id: 'av-5',
    name: 'Cyber Coder',
    emoji: '🕶️',
    bgGradient: 'from-cyan-500 to-blue-600',
    ringColor: 'ring-cyan-400',
    svgDataUri: makeAvatarSvg({ bg1: '#06B6D4', bg2: '#2563EB', face: '#BAE6FD', accColor: '#22D3EE', eyeStyle: 'cool', mouthStyle: 'smirk', glasses: 'cyber', hat: 'headphones' }),
  },
  {
    id: 'av-6',
    name: 'Fern Parent',
    emoji: '🪴',
    bgGradient: 'from-lime-500 to-green-600',
    ringColor: 'ring-lime-400',
    svgDataUri: makeAvatarSvg({ bg1: '#84CC16', bg2: '#16A34A', face: '#D9F99D', accColor: '#15803D', eyeStyle: 'happy', mouthStyle: 'grin', hat: 'sprout' }),
  },
  {
    id: 'av-7',
    name: 'Chaos Goblin',
    emoji: '😈',
    bgGradient: 'from-red-500 to-rose-700',
    ringColor: 'ring-rose-400',
    svgDataUri: makeAvatarSvg({ bg1: '#EF4444', bg2: '#BE123C', face: '#FECDD3', accColor: '#991B1B', eyeStyle: 'laser', mouthStyle: 'grin', hat: 'horns' }),
  },
  {
    id: 'av-8',
    name: 'Lo-Fi Beats',
    emoji: '🎧',
    bgGradient: 'from-violet-500 to-fuchsia-600',
    ringColor: 'ring-violet-400',
    svgDataUri: makeAvatarSvg({ bg1: '#8B5CF6', bg2: '#C026D3', face: '#F5D0FE', accColor: '#F43F5E', eyeStyle: 'cool', mouthStyle: 'smile', hat: 'headphones' }),
  },
  {
    id: 'av-9',
    name: '5 PM Sprinter',
    emoji: '🏃',
    bgGradient: 'from-sky-500 to-indigo-600',
    ringColor: 'ring-sky-400',
    svgDataUri: makeAvatarSvg({ bg1: '#0EA5E9', bg2: '#4F46E5', face: '#E0F2FE', accColor: '#1D4ED8', eyeStyle: 'star', mouthStyle: 'grin', glasses: 'shades' }),
  },
  {
    id: 'av-10',
    name: 'Rubber Duck',
    emoji: '🦆',
    bgGradient: 'from-yellow-400 to-amber-500',
    ringColor: 'ring-yellow-300',
    svgDataUri: makeAvatarSvg({ bg1: '#FACC15', bg2: '#F59E0B', face: '#FEF08A', accColor: '#EA580C', eyeStyle: 'wide', mouthStyle: 'o', hat: 'cap' }),
  },
  {
    id: 'av-11',
    name: 'Slack Ghost',
    emoji: '👻',
    bgGradient: 'from-slate-500 to-zinc-700',
    ringColor: 'ring-slate-300',
    svgDataUri: makeAvatarSvg({ bg1: '#64748B', bg2: '#3F3F46', face: '#F8FAFC', accColor: '#94A3B8', eyeStyle: 'wide', mouthStyle: 'o', hat: 'halo' }),
  },
  {
    id: 'av-12',
    name: 'Matcha Lover',
    emoji: '🍵',
    bgGradient: 'from-teal-400 to-emerald-600',
    ringColor: 'ring-teal-300',
    svgDataUri: makeAvatarSvg({ bg1: '#2DD4BF', bg2: '#059669', face: '#CCFBF1', accColor: '#0F766E', eyeStyle: 'wink', mouthStyle: 'sip', glasses: 'round' }),
  },
  {
    id: 'av-13',
    name: 'Crocs Boss',
    emoji: '🐊',
    bgGradient: 'from-fuchsia-500 to-pink-600',
    ringColor: 'ring-fuchsia-400',
    svgDataUri: makeAvatarSvg({ bg1: '#D946EF', bg2: '#DB2777', face: '#FCE7F3', accColor: '#A21CAF', eyeStyle: 'star', mouthStyle: 'smirk', glasses: 'shades', hat: 'crown' }),
  },
  {
    id: 'av-14',
    name: 'Excel Wizard',
    emoji: '🧙',
    bgGradient: 'from-blue-600 to-violet-700',
    ringColor: 'ring-blue-400',
    svgDataUri: makeAvatarSvg({ bg1: '#2563EB', bg2: '#6D28D9', face: '#DBEAFE', accColor: '#FBBF24', eyeStyle: 'cool', mouthStyle: 'grin', glasses: 'round', hat: 'beanie' }),
  },
  {
    id: 'av-15',
    name: 'Mouse Jiggler',
    emoji: '🐭',
    bgGradient: 'from-orange-400 to-rose-500',
    ringColor: 'ring-orange-300',
    svgDataUri: makeAvatarSvg({ bg1: '#FB923C', bg2: '#F43F5E', face: '#FFEDD5', accColor: '#EA580C', eyeStyle: 'wink', mouthStyle: 'cat', hat: 'ears' }),
  },
  {
    id: 'av-16',
    name: 'Disco Panda',
    emoji: '🐼',
    bgGradient: 'from-purple-500 to-indigo-600',
    ringColor: 'ring-purple-400',
    svgDataUri: makeAvatarSvg({ bg1: '#A855F7', bg2: '#4F46E5', face: '#FFFFFF', accColor: '#111318', eyeStyle: 'cool', mouthStyle: 'smile', hat: 'ears', glasses: 'round' }),
  },
  {
    id: 'av-17',
    name: '7th Espresso',
    emoji: '⚡',
    bgGradient: 'from-amber-400 to-red-600',
    ringColor: 'ring-amber-300',
    svgDataUri: makeAvatarSvg({ bg1: '#FBBF24', bg2: '#DC2626', face: '#FEF3C7', accColor: '#EF4444', eyeStyle: 'laser', mouthStyle: 'sip', hat: 'horns' }),
  },
  {
    id: 'av-18',
    name: 'Lunch Protector',
    emoji: '🥪',
    bgGradient: 'from-emerald-400 to-cyan-600',
    ringColor: 'ring-emerald-300',
    svgDataUri: makeAvatarSvg({ bg1: '#34D399', bg2: '#0891B2', face: '#ECFDF5', accColor: '#059669', eyeStyle: 'happy', mouthStyle: 'grin', hat: 'cap' }),
  },
  {
    id: 'av-19',
    name: 'Out of Office',
    emoji: '🏖️',
    bgGradient: 'from-cyan-400 to-sky-600',
    ringColor: 'ring-cyan-300',
    svgDataUri: makeAvatarSvg({ bg1: '#22D3EE', bg2: '#0284C7', face: '#FDE68A', accColor: '#0369A1', eyeStyle: 'cool', mouthStyle: 'smile', glasses: 'shades' }),
  },
  {
    id: 'av-20',
    name: 'Night Owl',
    emoji: '🦉',
    bgGradient: 'from-indigo-600 to-slate-800',
    ringColor: 'ring-indigo-400',
    svgDataUri: makeAvatarSvg({ bg1: '#4F46E5', bg2: '#1E293B', face: '#E2E8F0', accColor: '#F59E0B', eyeStyle: 'wide', mouthStyle: 'cat', glasses: 'round', hat: 'ears' }),
  },
  {
    id: 'av-21',
    name: 'Smooth Fox',
    emoji: '🦊',
    bgGradient: 'from-orange-500 to-amber-600',
    ringColor: 'ring-orange-400',
    svgDataUri: makeAvatarSvg({ bg1: '#F97316', bg2: '#D97706', face: '#FED7AA', accColor: '#9A3412', eyeStyle: 'wink', mouthStyle: 'smirk', hat: 'ears' }),
  },
  {
    id: 'av-22',
    name: 'Vibe Setter',
    emoji: '✨',
    bgGradient: 'from-rose-400 to-purple-600',
    ringColor: 'ring-rose-300',
    svgDataUri: makeAvatarSvg({ bg1: '#FB7185', bg2: '#9333EA', face: '#FFE4E6', accColor: '#E11D48', eyeStyle: 'star', mouthStyle: 'smile', hat: 'headphones' }),
  },
  {
    id: 'av-23',
    name: 'Chill Capybara',
    emoji: '🍊',
    bgGradient: 'from-amber-600 to-yellow-600',
    ringColor: 'ring-amber-400',
    svgDataUri: makeAvatarSvg({ bg1: '#D97706', bg2: '#CA8A04', face: '#FDE68A', accColor: '#22C55E', eyeStyle: 'sleepy', mouthStyle: 'smile', hat: 'sprout' }),
  },
  {
    id: 'av-24',
    name: 'Rocket Intern',
    emoji: '🚀',
    bgGradient: 'from-blue-500 to-cyan-500',
    ringColor: 'ring-blue-400',
    svgDataUri: makeAvatarSvg({ bg1: '#3B82F6', bg2: '#06B6D4', face: '#E0F2FE', accColor: '#F43F5E', eyeStyle: 'star', mouthStyle: 'grin', glasses: 'cyber' }),
  },
  {
    id: 'av-25',
    name: 'Boundary Boss',
    emoji: '👑',
    bgGradient: 'from-emerald-500 to-amber-500',
    ringColor: 'ring-amber-300',
    svgDataUri: makeAvatarSvg({ bg1: '#10B981', bg2: '#F59E0B', face: '#FEF3C7', accColor: '#047857', eyeStyle: 'cool', mouthStyle: 'grin', hat: 'crown', glasses: 'shades' }),
  },
];

export function getAvatarById(id: string | null | undefined): AvatarOption {
  return WORKSHOP_AVATARS.find((a) => a.id === id) || WORKSHOP_AVATARS[0];
}
