// Colour tokens for the beam. Mapped onto this site's own tokens where it matters.

export type BjorkTone = 'dark' | 'light';

export const BJORK_PALETTE: Record<BjorkTone, { accent: string; text: string; surface: string; border: string }> = {
  dark: { accent: '#ec5c13', text: '#eceef1', surface: '#121212', border: '#232323' },
  light: { accent: '#dc4a0c', text: '#0e1013', surface: '#ffffff', border: '#e4e1da' },
};
