export type AgrumeaAtmosphere =
  | 'parchment'
  | 'marsala'
  | 'smeraldo'
  | 'indigo'
  | 'plum'
  | 'vermilion';

export type AgrumeaTransition =
  | 'citrus-rise'
  | 'arch-glide'
  | 'ribbon-sweep'
  | 'mosaic-drop'
  | 'prism-bloom'
  | 'velvet-curtain'
  | 'folio-turn'
  | 'sunlit-fade';

export type AgrumeaArchetype =
  | 'sicilian-arch-cover'
  | 'chromatic-triad'
  | 'marsala-act-arch'
  | 'murano-totem-gallery'
  | 'smeraldo-corpus-spread'
  | 'four-swatch-disciplines'
  | 'indigo-structures-lab'
  | 'editorial-code-sheet'
  | 'vermilion-poster-act'
  | 'multi-hue-roc-studio'
  | 'indigo-confusion-grid'
  | 'chromatic-sandbox-lab'
  | 'plum-xai-monograph'
  | 'stained-atrium-act'
  | 'smeraldo-hybrid-pipeline'
  | 'four-season-roadmap'
  | 'marsala-grand-finale';

export interface SlideTheme {
  index: number;
  folio: string;
  chapter: string;
  title: string;
  atmosphere: AgrumeaAtmosphere;
  swatchHex: string;
  swatchName: string;
  isDarkSurface: boolean;
  transition: AgrumeaTransition;
  archetype: AgrumeaArchetype;
  isActDivider: boolean;
}

export const SLIDE_THEMES: SlideTheme[] = [
  {
    index: 0,
    folio: '01',
    chapter: 'Intro',
    title: 'The Intro',
    atmosphere: 'parchment',
    swatchHex: '#E94E1B',
    swatchName: 'Arancia',
    isDarkSurface: false,
    transition: 'sunlit-fade',
    archetype: 'sicilian-arch-cover',
    isActDivider: false,
  },
  {
    index: 1,
    folio: '02',
    chapter: 'The Problem',
    title: 'Why Chat Is Cooked',
    atmosphere: 'parchment',
    swatchHex: '#CF1628',
    swatchName: 'Fragola',
    isDarkSurface: false,
    transition: 'citrus-rise',
    archetype: 'chromatic-triad',
    isActDivider: false,
  },
  {
    index: 2,
    folio: '03',
    chapter: 'Part II',
    title: 'Part II · How We Built It',
    atmosphere: 'marsala',
    swatchHex: '#762530',
    swatchName: 'Marsala',
    isDarkSurface: true,
    transition: 'arch-glide',
    archetype: 'marsala-act-arch',
    isActDivider: true,
  },
  {
    index: 3,
    folio: '04',
    chapter: 'The Squad',
    title: 'Six Modules, Zero Stress',
    atmosphere: 'parchment',
    swatchHex: '#D96B16',
    swatchName: 'Mandarino',
    isDarkSurface: false,
    transition: 'mosaic-drop',
    archetype: 'murano-totem-gallery',
    isActDivider: false,
  },
  {
    index: 4,
    folio: '05',
    chapter: 'The Data',
    title: '120K+ Data Stack',
    atmosphere: 'smeraldo',
    swatchHex: '#1D6B42',
    swatchName: 'Smeraldo',
    isDarkSurface: true,
    transition: 'ribbon-sweep',
    archetype: 'smeraldo-corpus-spread',
    isActDivider: false,
  },
  {
    index: 5,
    folio: '06',
    chapter: 'Key Moves',
    title: 'Four Moves That Actually Work',
    atmosphere: 'parchment',
    swatchHex: '#51265C',
    swatchName: 'Barocca',
    isDarkSurface: false,
    transition: 'folio-turn',
    archetype: 'four-swatch-disciplines',
    isActDivider: false,
  },
  {
    index: 6,
    folio: '07',
    chapter: 'Under The Hood',
    title: 'Three Fast Structures',
    atmosphere: 'indigo',
    swatchHex: '#232B52',
    swatchName: 'Gelsi Neri',
    isDarkSurface: true,
    transition: 'prism-bloom',
    archetype: 'indigo-structures-lab',
    isActDivider: false,
  },
  {
    index: 7,
    folio: '08',
    chapter: 'The Code',
    title: 'The 0.53 ms Pipeline',
    atmosphere: 'parchment',
    swatchHex: '#232B52',
    swatchName: 'Indigo Ink',
    isDarkSurface: false,
    transition: 'velvet-curtain',
    archetype: 'editorial-code-sheet',
    isActDivider: false,
  },
  {
    index: 8,
    folio: '09',
    chapter: 'Part III',
    title: 'Part III · The Receipts',
    atmosphere: 'vermilion',
    swatchHex: '#E94E1B',
    swatchName: 'Vermilion',
    isDarkSurface: true,
    transition: 'arch-glide',
    archetype: 'vermilion-poster-act',
    isActDivider: true,
  },
  {
    index: 9,
    folio: '10',
    chapter: 'Receipts',
    title: '7 Models Benchmarked',
    atmosphere: 'parchment',
    swatchHex: '#1D6B42',
    swatchName: 'Pistacchio',
    isDarkSurface: false,
    transition: 'citrus-rise',
    archetype: 'multi-hue-roc-studio',
    isActDivider: false,
  },
  {
    index: 10,
    folio: '11',
    chapter: 'Receipts',
    title: '4×4 Confusion Grid',
    atmosphere: 'indigo',
    swatchHex: '#232B52',
    swatchName: 'Gelsi Neri',
    isDarkSurface: true,
    transition: 'ribbon-sweep',
    archetype: 'indigo-confusion-grid',
    isActDivider: false,
  },
  {
    index: 11,
    folio: '12',
    chapter: 'Live Test',
    title: 'Try It Yourself',
    atmosphere: 'parchment',
    swatchHex: '#E94E1B',
    swatchName: 'Arancia',
    isDarkSurface: false,
    transition: 'prism-bloom',
    archetype: 'chromatic-sandbox-lab',
    isActDivider: false,
  },
  {
    index: 12,
    folio: '13',
    chapter: 'XAI Math',
    title: 'Zero Black-Box Vibes',
    atmosphere: 'plum',
    swatchHex: '#51265C',
    swatchName: 'Barocca',
    isDarkSurface: true,
    transition: 'mosaic-drop',
    archetype: 'plum-xai-monograph',
    isActDivider: false,
  },
  {
    index: 13,
    folio: '14',
    chapter: 'Part IV',
    title: 'Part IV · Shipping It',
    atmosphere: 'marsala',
    swatchHex: '#762530',
    swatchName: 'Marsala',
    isDarkSurface: true,
    transition: 'velvet-curtain',
    archetype: 'stained-atrium-act',
    isActDivider: true,
  },
  {
    index: 14,
    folio: '15',
    chapter: 'The Flow',
    title: 'Edge + Gemini 3.8 Hybrid',
    atmosphere: 'smeraldo',
    swatchHex: '#1D6B42',
    swatchName: 'Smeraldo',
    isDarkSurface: true,
    transition: 'folio-turn',
    archetype: 'smeraldo-hybrid-pipeline',
    isActDivider: false,
  },
  {
    index: 15,
    folio: '16',
    chapter: 'Next Up',
    title: '2026–2027 Roadmap',
    atmosphere: 'parchment',
    swatchHex: '#F5C700',
    swatchName: 'Limone',
    isDarkSurface: false,
    transition: 'citrus-rise',
    archetype: 'four-season-roadmap',
    isActDivider: false,
  },
  {
    index: 16,
    folio: '17',
    chapter: 'Credits',
    title: 'That’s Pretty Much It',
    atmosphere: 'marsala',
    swatchHex: '#762530',
    swatchName: 'Marsala',
    isDarkSurface: true,
    transition: 'sunlit-fade',
    archetype: 'marsala-grand-finale',
    isActDivider: false,
  },
];

export function getSlideTheme(index: number): SlideTheme {
  const clamped = Math.max(0, Math.min(SLIDE_THEMES.length - 1, Math.floor(index)));
  return SLIDE_THEMES[clamped];
}

export function resolveSlideAtmosphere(
  theme: SlideTheme,
  creamMode: boolean
): AgrumeaAtmosphere {
  return creamMode ? 'parchment' : theme.atmosphere;
}

export function isSlideDarkSurface(theme: SlideTheme, creamMode: boolean): boolean {
  return creamMode ? false : theme.isDarkSurface;
}

export function getTransitionClassName(theme: SlideTheme, isActive: boolean): string {
  return `slide-stage tx-${theme.transition} ${isActive ? 'is-active' : 'is-inactive'}`;
}
