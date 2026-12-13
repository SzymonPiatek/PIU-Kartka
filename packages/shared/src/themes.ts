export type ThemeKind = 'static' | 'interactive';

export interface CardTheme {
  id: string;
  name: string;
  emoji: string;
  /** static: cała kartka jest w mailu; interactive: mail zawiera zaproszenie i link do strony z kartką. */
  kind: ThemeKind;
  background: string;
  paper: string;
  accent: string;
  text: string;
  greeting: string;
}

export const THEMES = [
  {
    id: 'choinka',
    name: 'Choinka',
    emoji: '🎄',
    kind: 'static',
    background: '#0f3d2e',
    paper: '#fffaf0',
    accent: '#c0392b',
    text: '#1f2a24',
    greeting: 'Wesołych Świąt!',
  },
  {
    id: 'snieg',
    name: 'Śnieżna noc',
    emoji: '❄️',
    kind: 'static',
    background: '#1b2a4a',
    paper: '#f4f8ff',
    accent: '#3a6fd8',
    text: '#1b2a4a',
    greeting: 'Spokojnych Świąt!',
  },
  {
    id: 'zloto',
    name: 'Złota gwiazda',
    emoji: '⭐',
    kind: 'static',
    background: '#2b1d0e',
    paper: '#fffdf6',
    accent: '#b8860b',
    text: '#2b1d0e',
    greeting: 'Radosnych Świąt!',
  },
  {
    id: 'mikolaj',
    name: 'Mikołaj',
    emoji: '🎅',
    kind: 'static',
    background: '#9e1b1f',
    paper: '#ffffff',
    accent: '#b3191e',
    text: '#2a1214',
    greeting: 'Ho, ho, ho! Wesołych Świąt!',
  },
  {
    id: 'pierniczki',
    name: 'Pierniczki',
    emoji: '🍪',
    kind: 'static',
    background: '#6b3e26',
    paper: '#fdf3e1',
    accent: '#8b4a1f',
    text: '#3d2416',
    greeting: 'Słodkich Świąt!',
  },
  {
    id: 'las',
    name: 'Zimowy las',
    emoji: '🌲',
    kind: 'static',
    background: '#143029',
    paper: '#f3f7f5',
    accent: '#2f6f5e',
    text: '#14302b',
    greeting: 'Zdrowych Świąt!',
  },
  {
    id: 'swieca',
    name: 'Blask świec',
    emoji: '🕯️',
    kind: 'static',
    background: '#3b1f2b',
    paper: '#fff8f2',
    accent: '#b5523b',
    text: '#3b1f2b',
    greeting: 'Ciepłych, rodzinnych Świąt!',
  },
  {
    id: 'aniol',
    name: 'Aniołek',
    emoji: '👼',
    kind: 'static',
    background: '#e8e4f3',
    paper: '#ffffff',
    accent: '#7a5fb5',
    text: '#2e2640',
    greeting: 'Błogosławionych Świąt!',
  },
  {
    id: 'sylwester',
    name: 'Nowy Rok',
    emoji: '🥂',
    kind: 'static',
    background: '#0b0b12',
    paper: '#fffdf6',
    accent: '#b8901f',
    text: '#17171f',
    greeting: 'Szczęśliwego Nowego Roku!',
  },
  {
    id: 'prezent',
    name: 'Prezent',
    emoji: '🎁',
    kind: 'interactive',
    background: '#7a1022',
    paper: '#fffaf3',
    accent: '#c8102e',
    text: '#2a1015',
    greeting: 'Wesołych Świąt!',
  },
] as const satisfies readonly CardTheme[];

export type ThemeId = (typeof THEMES)[number]['id'];

export const THEME_IDS = THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]];

export function getTheme(id: ThemeId): CardTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function isInteractive(id: ThemeId): boolean {
  return getTheme(id).kind === 'interactive';
}
