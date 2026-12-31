import { createContext, useContext } from 'react';
import type { ThemePalette } from './themeService';

export interface ThemeSkinAssets {
  id: ThemePalette;
  /** Fundo sutil em aquarela (WebP) exibido atrás da interface do app. */
  pageBg: string;
  /** Adesivos transparentes (RGBA WebP) posicionados nos cantos externos. */
  cornerTl?: string;
  cornerTr?: string;
  cornerBl?: string;
  cornerBr?: string;
  /** Fundo A4 pintado (JPEG, zero texto) embutido sob demanda na exportação PDF. */
  pdfBgA4?: string;
  /** Cores de cartão e borda para PDFs pintados. */
  pdfCardBorderRgb: [number, number, number];
  pdfCardBgRgb: [number, number, number];
}

/**
 * Registro central de skins ilustradas (Onda 3 / Onda 4).
 * Enquanto um tema não possui pacote de arte WebP/JPG registrado aqui,
 * ThemeBackdrop exibe automaticamente seu fallback vetorial SVG leve.
 */
export const THEME_SKINS: Partial<Record<ThemePalette, ThemeSkinAssets>> = {};

export function getThemeSkin(palette: ThemePalette | undefined): ThemeSkinAssets | undefined {
  if (!palette) return undefined;
  return THEME_SKINS[palette];
}

export function hasIllustratedSkin(palette: ThemePalette): boolean {
  return Boolean(THEME_SKINS[palette]?.pageBg);
}

export const ThemePaletteContext = createContext<ThemePalette>('pulp');

export function useThemePalette(): ThemePalette {
  return useContext(ThemePaletteContext);
}

export function useThemeSkin(): ThemeSkinAssets | undefined {
  const palette = useContext(ThemePaletteContext);
  return getThemeSkin(palette);
}
