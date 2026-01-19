import { NicheType, FocusMode, ThemeType, FontFamily, GenerationMode } from './types';

export const NICHES: NicheType[] = [
  'Real Estate',
  'Business',
  'SaaS',
  'Agency',
  'E-commerce',
  'Personal Portfolio',
  'Crypto/Web3',
  'Health & Fitness',
];

export const TECH_STACKS = [
  'React.js', 'Next.js', 'Node.js', 'WordPress', 'Shopify', 
  'Webflow', 'Figma', 'Tailwind CSS', 'GraphQL', 'Python', 
  'Flutter', 'Vue.js', 'TypeScript', 'Angular', 'Wix'
];

export const FOCUS_MODES: { value: FocusMode; label: string; desc: string }[] = [
  { value: 'Tech Focus', label: 'Tech Focus', desc: 'Code snippets, terminal views, dev UI' },
  { value: 'Business Focus', label: 'Business Focus', desc: 'Clean, corporate, charts, growth' },
  { value: 'Luxury Focus', label: 'Luxury Focus', desc: 'Elegant, gold/glass accents, premium' },
];

export const FONT_FAMILIES: FontFamily[] = [
  'Montserrat', 
  'Inter', 
  'Roboto', 
  'Open Sans', 
  'Impact', 
  'Futura'
];

export const THEMES: ThemeType[] = ['Dark', 'Light'];

export const DEFAULT_CONFIG = {
  mode: 'structured' as GenerationMode,
  customPrompt: '',
  serviceTitle: 'CUSTOM WEBSITE DESIGN',
  niche: 'Real Estate' as NicheType,
  techStack: ['React.js', 'Tailwind CSS', 'Next.js'],
  theme: 'Dark' as ThemeType,
  includeHuman: false,
  focusMode: 'Business Focus' as FocusMode,
  fontFamily: 'Montserrat' as FontFamily,
  referenceImage: null,
};