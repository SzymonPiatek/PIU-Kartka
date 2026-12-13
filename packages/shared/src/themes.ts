export interface CardTheme {
  id: string;
  name: string;
  emoji: string;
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
    background: '#2b1d0e',
    paper: '#fffdf6',
    accent: '#b8860b',
    text: '#2b1d0e',
    greeting: 'Radosnych Świąt!',
  },
] as const satisfies readonly CardTheme[];

export type ThemeId = (typeof THEMES)[number]['id'];

export const THEME_IDS = THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]];

export function getTheme(id: ThemeId): CardTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
