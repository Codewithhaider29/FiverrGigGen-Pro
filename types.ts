export type NicheType = 
  | 'Real Estate' 
  | 'Business' 
  | 'SaaS' 
  | 'Agency' 
  | 'E-commerce' 
  | 'Personal Portfolio' 
  | 'Crypto/Web3'
  | 'Health & Fitness';

export type FocusMode = 'Tech Focus' | 'Business Focus' | 'Luxury Focus';

export type ThemeType = 'Dark' | 'Light';

export type FontFamily = 'Inter' | 'Roboto' | 'Open Sans' | 'Montserrat' | 'Impact' | 'Futura';

export type GenerationMode = 'structured' | 'custom';

export interface GigConfig {
  mode: GenerationMode;
  customPrompt: string;
  serviceTitle: string;
  niche: NicheType;
  techStack: string[];
  theme: ThemeType;
  includeHuman: boolean;
  focusMode: FocusMode;
  fontFamily: FontFamily;
  referenceImage: string | null; // Base64 string of the uploaded image
}