export type ThemeMode = 'noturno' | 'diurno';

export type ThemePalette =
  | 'limpo'
  | 'pulp'
  | 'forja'
  | 'fantasia'
  | 'arcano'
  | 'floresta'
  | 'geleira'
  | 'mares'
  | 'horror'
  | 'cosmico'
  | 'noite-mistica'
  | 'deadlands'
  | 'steampunk'
  | 'wuxia'
  | 'dossie'
  | 'noir'
  | 'pos-apocalipse'
  | 'scifi'
  | 'cyberpunk'
  | 'herois';

/** Alias legado preservado para compatibilidade com código/testes anteriores. */
export type AppTheme = ThemePalette;

export type ThemeGroup =
  | 'Padrão & Clássico Pulp'
  | 'Fantasia & Mítico'
  | 'Horror, Oculto & Folclore'
  | 'Cenários Pulp & Históricos'
  | 'Futuros, Caos & Quadrinhos';

export const THEME_GROUPS: ThemeGroup[] = [
  'Padrão & Clássico Pulp',
  'Fantasia & Mítico',
  'Horror, Oculto & Folclore',
  'Cenários Pulp & Históricos',
  'Futuros, Caos & Quadrinhos',
];

export type AppFontFamily = 'classico' | 'rustico' | 'tatico';
export type AppFontSize = 'normal' | 'large' | 'xlarge';

export interface ThemeColorTokens {
  bgApp: string;
  bgSurface: string;
  bgCard: string;
  bgSubtle: string;
  bgHover: string;
  bgInput: string;
  borderBase: string;
  borderSubtle: string;
  borderAccent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDim: string;
  accentTitle: string;
  accentHighlight: string;
  badgeBg: string;
  badgeText: string;
  scrollbarThumb: string;
  modalBackdrop: string;
  glow: string;
}

export interface ThemePaletteMeta {
  id: ThemePalette;
  label: string;
  desc: string;
  group: ThemeGroup;
  settingsHint: string;
  swatch: string;
  swatchSecondary: string;
  pdfAccent: [number, number, number];
  pdfAccentSoft: [number, number, number];
  pdfPaperBg: [number, number, number];
  light: ThemeColorTokens;
  dark: ThemeColorTokens;
}

export interface ThemeSettings {
  followSystem?: boolean;
  mode: ThemeMode;
  palette: ThemePalette;
  /** Mantido sincronizado com `palette` para compatibilidade retroativa. */
  theme: AppTheme;
  /** Campos legados opcionais preservados na migração. */
  nightTheme?: AppTheme;
  dayTheme?: AppTheme;
  fontFamily: AppFontFamily;
  fontSize: AppFontSize;
}

const STORAGE_KEY = 'swade_bestiary_theme_settings';

/** Mapa de migração dos 8 IDs antigos para os 20 temas independentes. */
export const LEGACY_THEME_MAP: Record<string, { palette: ThemePalette; defaultMode?: ThemeMode }> = {
  grimorio: { palette: 'pulp', defaultMode: 'noturno' },
  pergaminho: { palette: 'pulp', defaultMode: 'diurno' },
  floresta: { palette: 'floresta', defaultMode: 'noturno' },
  alvorada: { palette: 'floresta', defaultMode: 'diurno' },
  horror: { palette: 'horror', defaultMode: 'noturno' },
  sertao: { palette: 'deadlands', defaultMode: 'diurno' },
  aco: { palette: 'fantasia', defaultMode: 'noturno' },
  marfim: { palette: 'fantasia', defaultMode: 'diurno' },
};

export const THEME_PALETTES: ThemePaletteMeta[] = [
  // ── 1. Padrão & Clássico Pulp ───────────────────────────────────────────────
  {
    id: 'limpo',
    label: 'Padrão Limpo',
    desc: 'Minimalista, sem ornamentos pesados',
    group: 'Padrão & Clássico Pulp',
    settingsHint: 'Qualquer mesa · Foco em leitura',
    swatch: '#7F1D1D',
    swatchSecondary: '#78716C',
    pdfAccent: [127, 29, 29],
    pdfAccentSoft: [246, 238, 238],
    pdfPaperBg: [255, 255, 255],
    light: {
      bgApp: '#F4F3EF',
      bgSurface: '#FFFFFF',
      bgCard: '#FAF9F6',
      bgSubtle: '#ECEAE4',
      bgHover: '#E4E1D9',
      bgInput: '#FFFFFF',
      borderBase: '#DDD9CE',
      borderSubtle: '#C8C3B6',
      borderAccent: '#7F1D1D',
      textPrimary: '#18181B',
      textSecondary: '#27272A',
      textMuted: '#52525B',
      textDim: '#71717A',
      accentTitle: '#7F1D1D',
      accentHighlight: '#991B1B',
      badgeBg: '#F6E6E6',
      badgeText: '#7F1D1D',
      scrollbarThumb: '#C2BDB1',
      modalBackdrop: 'rgba(24, 24, 27, 0.58)',
      glow: 'rgba(127, 29, 29, 0.08)',
    },
    dark: {
      bgApp: '#0E1014',
      bgSurface: '#14171D',
      bgCard: '#1A1F27',
      bgSubtle: '#252B36',
      bgHover: '#2D3442',
      bgInput: '#14171D',
      borderBase: '#262C36',
      borderSubtle: '#3A4250',
      borderAccent: '#B8322E',
      textPrimary: '#ECEEF2',
      textSecondary: '#D4D8E0',
      textMuted: '#9AA3B2',
      textDim: '#8892A2',
      accentTitle: '#F5B7B1',
      accentHighlight: '#E05A4E',
      badgeBg: '#3A191B',
      badgeText: '#FADBD8',
      scrollbarThumb: '#2D3442',
      modalBackdrop: 'rgba(8, 10, 14, 0.84)',
      glow: 'rgba(224, 90, 78, 0.14)',
    },
  },
  {
    id: 'pulp',
    label: 'Clássico Pulp',
    desc: 'Pergaminho, tinta ferrugem & ouro velho',
    group: 'Padrão & Clássico Pulp',
    settingsHint: 'Livro Básico · Aventura Pulp',
    swatch: '#8C2D19',
    swatchSecondary: '#B47B2B',
    pdfAccent: [140, 45, 25],
    pdfAccentSoft: [246, 234, 214],
    pdfPaperBg: [248, 240, 224],
    light: {
      bgApp: '#F4E9D4',
      bgSurface: '#FBF5E6',
      bgCard: '#F7EFE0',
      bgSubtle: '#EBDCC0',
      bgHover: '#E3D0AC',
      bgInput: '#FFFDF8',
      borderBase: '#D6C09A',
      borderSubtle: '#C1A477',
      borderAccent: '#8C2D19',
      textPrimary: '#23170D',
      textSecondary: '#3C2817',
      textMuted: '#61432A',
      textDim: '#735336',
      accentTitle: '#7C2614',
      accentHighlight: '#9A4E12',
      badgeBg: '#EBD8BA',
      badgeText: '#742212',
      scrollbarThumb: '#B89B6F',
      modalBackdrop: 'rgba(35, 23, 13, 0.62)',
      glow: 'rgba(180, 123, 43, 0.18)',
    },
    dark: {
      bgApp: '#14100C',
      bgSurface: '#1D1711',
      bgCard: '#261E15',
      bgSubtle: '#35291C',
      bgHover: '#413222',
      bgInput: '#1A140E',
      borderBase: '#33281D',
      borderSubtle: '#4E3D2B',
      borderAccent: '#B47B2B',
      textPrimary: '#F6ECD6',
      textSecondary: '#E3D2B4',
      textMuted: '#B9A486',
      textDim: '#9E8A6E',
      accentTitle: '#F5D08A',
      accentHighlight: '#E8A84A',
      badgeBg: '#3E2610',
      badgeText: '#FDE6B8',
      scrollbarThumb: '#433220',
      modalBackdrop: 'rgba(12, 9, 6, 0.86)',
      glow: 'rgba(232, 168, 74, 0.18)',
    },
  },
  {
    id: 'forja',
    label: 'Forja & Bigorna',
    desc: 'Aço escovado, bronze & brasas',
    group: 'Padrão & Clássico Pulp',
    settingsHint: 'Combate tático · Livro Básico',
    swatch: '#9A2B1F',
    swatchSecondary: '#D69E2E',
    pdfAccent: [154, 43, 31],
    pdfAccentSoft: [248, 234, 230],
    pdfPaperBg: [249, 246, 243],
    light: {
      bgApp: '#F1ECE8',
      bgSurface: '#FAF7F5',
      bgCard: '#F5F0EC',
      bgSubtle: '#E6DDD7',
      bgHover: '#DCD0C8',
      bgInput: '#FFFFFF',
      borderBase: '#D1C5BD',
      borderSubtle: '#B7A79E',
      borderAccent: '#9A2B1F',
      textPrimary: '#1F1816',
      textSecondary: '#362B28',
      textMuted: '#5B4B46',
      textDim: '#6E5E59',
      accentTitle: '#89241A',
      accentHighlight: '#B43823',
      badgeBg: '#F0DDD8',
      badgeText: '#7D1E15',
      scrollbarThumb: '#B0A098',
      modalBackdrop: 'rgba(31, 24, 22, 0.62)',
      glow: 'rgba(154, 43, 31, 0.14)',
    },
    dark: {
      bgApp: '#110E0D',
      bgSurface: '#1A1412',
      bgCard: '#241B18',
      bgSubtle: '#322521',
      bgHover: '#3E2E29',
      bgInput: '#16110F',
      borderBase: '#302421',
      borderSubtle: '#4A3833',
      borderAccent: '#C94E35',
      textPrimary: '#F2ECEA',
      textSecondary: '#D8CCC7',
      textMuted: '#AE9D96',
      textDim: '#96857F',
      accentTitle: '#F7B7A3',
      accentHighlight: '#F06449',
      badgeBg: '#3D1B14',
      badgeText: '#FCD5CB',
      scrollbarThumb: '#3D2C26',
      modalBackdrop: 'rgba(10, 8, 7, 0.86)',
      glow: 'rgba(240, 100, 73, 0.18)',
    },
  },

  // ── 2. Fantasia & Mítico ────────────────────────────────────────────────────
  {
    id: 'fantasia',
    label: 'Fantasia Épica',
    desc: 'Marfim iluminado, safira & ouro real',
    group: 'Fantasia & Mítico',
    settingsHint: 'Fantasia · Pathfinder SW',
    swatch: '#1E3A8A',
    swatchSecondary: '#B4842B',
    pdfAccent: [30, 58, 138],
    pdfAccentSoft: [232, 238, 250],
    pdfPaperBg: [250, 247, 239],
    light: {
      bgApp: '#F5F2EA',
      bgSurface: '#FDFBF6',
      bgCard: '#F7F3E9',
      bgSubtle: '#E7E0D0',
      bgHover: '#DDD4C0',
      bgInput: '#FFFFFF',
      borderBase: '#CFC5AE',
      borderSubtle: '#B7AA8F',
      borderAccent: '#1E3A8A',
      textPrimary: '#1C1B22',
      textSecondary: '#2E3140',
      textMuted: '#4D5266',
      textDim: '#62677B',
      accentTitle: '#1E3A8A',
      accentHighlight: '#1D4ED8',
      badgeBg: '#DCE6FA',
      badgeText: '#1E3A8A',
      scrollbarThumb: '#B0A68F',
      modalBackdrop: 'rgba(28, 27, 34, 0.62)',
      glow: 'rgba(30, 58, 138, 0.14)',
    },
    dark: {
      bgApp: '#0D111C',
      bgSurface: '#13192A',
      bgCard: '#192238',
      bgSubtle: '#232F4D',
      bgHover: '#2C3B61',
      bgInput: '#111726',
      borderBase: '#222D48',
      borderSubtle: '#374870',
      borderAccent: '#D4AF37',
      textPrimary: '#F1F5F9',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      textDim: '#7F90A8',
      accentTitle: '#F2D675',
      accentHighlight: '#D4AF37',
      badgeBg: '#1B2A4A',
      badgeText: '#F8E3A3',
      scrollbarThumb: '#2C3B61',
      modalBackdrop: 'rgba(6, 9, 16, 0.86)',
      glow: 'rgba(212, 175, 55, 0.16)',
    },
  },
  {
    id: 'arcano',
    label: 'Grimório Arcano',
    desc: 'Índigo astral, runas & constelações',
    group: 'Fantasia & Mítico',
    settingsHint: 'Arcanistas · Planos Místicos',
    swatch: '#3730A3',
    swatchSecondary: '#0284C7',
    pdfAccent: [55, 48, 163],
    pdfAccentSoft: [233, 235, 252],
    pdfPaperBg: [246, 247, 253],
    light: {
      bgApp: '#F0F1FA',
      bgSurface: '#F9F9FE',
      bgCard: '#F2F3FC',
      bgSubtle: '#E1E4F7',
      bgHover: '#D4D8F2',
      bgInput: '#FFFFFF',
      borderBase: '#C7CCEB',
      borderSubtle: '#A8B0DE',
      borderAccent: '#3730A3',
      textPrimary: '#191833',
      textSecondary: '#2C2A54',
      textMuted: '#4C4B78',
      textDim: '#605F8E',
      accentTitle: '#312E81',
      accentHighlight: '#4338CA',
      badgeBg: '#E0E4FC',
      badgeText: '#312E81',
      scrollbarThumb: '#A5ACDC',
      modalBackdrop: 'rgba(25, 24, 51, 0.62)',
      glow: 'rgba(55, 48, 163, 0.14)',
    },
    dark: {
      bgApp: '#0B0E1D',
      bgSurface: '#12162E',
      bgCard: '#191E3D',
      bgSubtle: '#232B54',
      bgHover: '#2E386C',
      bgInput: '#0F1327',
      borderBase: '#232B52',
      borderSubtle: '#3A447A',
      borderAccent: '#818CF8',
      textPrimary: '#E8EBFF',
      textSecondary: '#CBD1F7',
      textMuted: '#99A3DC',
      textDim: '#818BC4',
      accentTitle: '#C7D2FE',
      accentHighlight: '#818CF8',
      badgeBg: '#23285C',
      badgeText: '#E0E7FF',
      scrollbarThumb: '#313A6E',
      modalBackdrop: 'rgba(6, 8, 18, 0.87)',
      glow: 'rgba(129, 140, 248, 0.20)',
    },
  },
  {
    id: 'floresta',
    label: 'Floresta Silvestre',
    desc: 'Musgo, sálvia, hera & ouro fosco',
    group: 'Fantasia & Mítico',
    settingsHint: 'Havenwood · Folclore · Feras',
    swatch: '#1E5C35',
    swatchSecondary: '#8B6D38',
    pdfAccent: [30, 92, 53],
    pdfAccentSoft: [228, 242, 232],
    pdfPaperBg: [243, 247, 241],
    light: {
      bgApp: '#EEF4EE',
      bgSurface: '#F8FAF5',
      bgCard: '#F1F6EE',
      bgSubtle: '#DCE8DA',
      bgHover: '#CEDFCD',
      bgInput: '#FFFFFF',
      borderBase: '#BCCFBA',
      borderSubtle: '#9EB89C',
      borderAccent: '#1E5C35',
      textPrimary: '#122318',
      textSecondary: '#1E3A28',
      textMuted: '#3B5C47',
      textDim: '#4F705A',
      accentTitle: '#194E2C',
      accentHighlight: '#1E6B3B',
      badgeBg: '#D4E8D7',
      badgeText: '#144425',
      scrollbarThumb: '#94B396',
      modalBackdrop: 'rgba(18, 35, 24, 0.62)',
      glow: 'rgba(30, 92, 53, 0.14)',
    },
    dark: {
      bgApp: '#08130D',
      bgSurface: '#0D1D14',
      bgCard: '#12271B',
      bgSubtle: '#1B3827',
      bgHover: '#234732',
      bgInput: '#0B1810',
      borderBase: '#1B3626',
      borderSubtle: '#2C563D',
      borderAccent: '#52B788',
      textPrimary: '#E9F7EE',
      textSecondary: '#C6E7D1',
      textMuted: '#8FC2A3',
      textDim: '#73A889',
      accentTitle: '#95E1B8',
      accentHighlight: '#52B788',
      badgeBg: '#113A24',
      badgeText: '#B7F0CF',
      scrollbarThumb: '#214732',
      modalBackdrop: 'rgba(4, 10, 7, 0.87)',
      glow: 'rgba(82, 183, 136, 0.18)',
    },
  },
  {
    id: 'geleira',
    label: 'Geleira Ancestral',
    desc: 'Cristais, neve & ardósia polar',
    group: 'Fantasia & Mítico',
    settingsHint: 'Expedições árticas · Nórdico',
    swatch: '#0369A1',
    swatchSecondary: '#64748B',
    pdfAccent: [3, 105, 161],
    pdfAccentSoft: [224, 241, 252],
    pdfPaperBg: [244, 249, 253],
    light: {
      bgApp: '#ECF4F9',
      bgSurface: '#F8FCFF',
      bgCard: '#F0F7FC',
      bgSubtle: '#DAEAF4',
      bgHover: '#CAE0EE',
      bgInput: '#FFFFFF',
      borderBase: '#B7D2E4',
      borderSubtle: '#95B9D1',
      borderAccent: '#0369A1',
      textPrimary: '#0F2230',
      textSecondary: '#1E3A50',
      textMuted: '#3E5E76',
      textDim: '#52728B',
      accentTitle: '#075985',
      accentHighlight: '#0284C7',
      badgeBg: '#D4EBFA',
      badgeText: '#075985',
      scrollbarThumb: '#90B5CE',
      modalBackdrop: 'rgba(15, 34, 48, 0.62)',
      glow: 'rgba(3, 105, 161, 0.14)',
    },
    dark: {
      bgApp: '#07111A',
      bgSurface: '#0C1B28',
      bgCard: '#112536',
      bgSubtle: '#1A344B',
      bgHover: '#224360',
      bgInput: '#0A1722',
      borderBase: '#1A3348',
      borderSubtle: '#2C516F',
      borderAccent: '#5BC0EB',
      textPrimary: '#E6F4FC',
      textSecondary: '#C2E2F5',
      textMuted: '#8BBBD8',
      textDim: '#71A3C2',
      accentTitle: '#B8E8FA',
      accentHighlight: '#5BC0EB',
      badgeBg: '#0D354D',
      badgeText: '#C9EEFC',
      scrollbarThumb: '#224663',
      modalBackdrop: 'rgba(4, 10, 16, 0.87)',
      glow: 'rgba(91, 192, 235, 0.18)',
    },
  },
  {
    id: 'mares',
    label: 'Mares & Pirataria',
    desc: 'Turquesa oceânico, areia & latão',
    group: 'Fantasia & Mítico',
    settingsHint: 'Náutico · Ilhas & Leviatãs',
    swatch: '#0E5A63',
    swatchSecondary: '#B86F2E',
    pdfAccent: [14, 90, 99],
    pdfAccentSoft: [224, 241, 240],
    pdfPaperBg: [246, 248, 244],
    light: {
      bgApp: '#EDF5F4',
      bgSurface: '#FBF8F1',
      bgCard: '#F2F6F4',
      bgSubtle: '#DBEAE7',
      bgHover: '#CBE0DC',
      bgInput: '#FFFFFF',
      borderBase: '#B7CECB',
      borderSubtle: '#95B5B1',
      borderAccent: '#0E5A63',
      textPrimary: '#11282B',
      textSecondary: '#1F4146',
      textMuted: '#3E656A',
      textDim: '#50777C',
      accentTitle: '#0D4E56',
      accentHighlight: '#B86F2E',
      badgeBg: '#D3EAE7',
      badgeText: '#0C4950',
      scrollbarThumb: '#8FB2AE',
      modalBackdrop: 'rgba(17, 40, 43, 0.62)',
      glow: 'rgba(14, 90, 99, 0.15)',
    },
    dark: {
      bgApp: '#071418',
      bgSurface: '#0B1E24',
      bgCard: '#102931',
      bgSubtle: '#183944',
      bgHover: '#204A58',
      bgInput: '#091A20',
      borderBase: '#183842',
      borderSubtle: '#295765',
      borderAccent: '#38B2AC',
      textPrimary: '#E6F5F7',
      textSecondary: '#C2E3E8',
      textMuted: '#89BDC4',
      textDim: '#70A3AB',
      accentTitle: '#9AE6E0',
      accentHighlight: '#E8A85A',
      badgeBg: '#0D363B',
      badgeText: '#B8F0EB',
      scrollbarThumb: '#204C57',
      modalBackdrop: 'rgba(4, 11, 14, 0.87)',
      glow: 'rgba(56, 178, 172, 0.18)',
    },
  },

  // ── 3. Horror, Oculto & Folclore ────────────────────────────────────────────
  {
    id: 'horror',
    label: 'Horror Gótico',
    desc: 'Vinho seco, ardósia & ferro forjado',
    group: 'Horror, Oculto & Folclore',
    settingsHint: 'Compêndio de Horror · Gótico',
    swatch: '#7F1D3A',
    swatchSecondary: '#4B5563',
    pdfAccent: [127, 29, 58],
    pdfAccentSoft: [248, 228, 234],
    pdfPaperBg: [249, 244, 245],
    light: {
      bgApp: '#F4ECEE',
      bgSurface: '#FCF6F7',
      bgCard: '#F7EEF0',
      bgSubtle: '#E8D8DC',
      bgHover: '#DDC7CC',
      bgInput: '#FFFFFF',
      borderBase: '#D1B8BE',
      borderSubtle: '#B7979F',
      borderAccent: '#7F1D3A',
      textPrimary: '#231016',
      textSecondary: '#3E1D27',
      textMuted: '#633846',
      textDim: '#774C59',
      accentTitle: '#7F1D3A',
      accentHighlight: '#9F1239',
      badgeBg: '#F1D6DE',
      badgeText: '#741732',
      scrollbarThumb: '#B3939B',
      modalBackdrop: 'rgba(35, 16, 22, 0.65)',
      glow: 'rgba(127, 29, 58, 0.16)',
    },
    dark: {
      bgApp: '#0D0609',
      bgSurface: '#160B10',
      bgCard: '#201017',
      bgSubtle: '#2F1722',
      bgHover: '#3D1E2C',
      bgInput: '#13090E',
      borderBase: '#311723',
      borderSubtle: '#4E2437',
      borderAccent: '#C23855',
      textPrimary: '#FCEFF2',
      textSecondary: '#E6CCD3',
      textMuted: '#B897A2',
      textDim: '#A17E8A',
      accentTitle: '#F9B4C2',
      accentHighlight: '#E15B72',
      badgeBg: '#3D1120',
      badgeText: '#FCD5DE',
      scrollbarThumb: '#43192A',
      modalBackdrop: 'rgba(8, 3, 5, 0.88)',
      glow: 'rgba(225, 91, 114, 0.20)',
    },
  },
  {
    id: 'cosmico',
    label: 'Cósmico / Aberrante',
    desc: 'Teal abissal, esporos & violeta',
    group: 'Horror, Oculto & Folclore',
    settingsHint: 'Horror cósmico · Aberrações',
    swatch: '#0F766E',
    swatchSecondary: '#7E22CE',
    pdfAccent: [15, 118, 110],
    pdfAccentSoft: [216, 244, 240],
    pdfPaperBg: [243, 249, 248],
    light: {
      bgApp: '#EBF5F3',
      bgSurface: '#F6FBF9',
      bgCard: '#EFF7F5',
      bgSubtle: '#D6EAE6',
      bgHover: '#C5DFDA',
      bgInput: '#FFFFFF',
      borderBase: '#B0CFC9',
      borderSubtle: '#8CB6AE',
      borderAccent: '#0F766E',
      textPrimary: '#0D2426',
      textSecondary: '#1B3D40',
      textMuted: '#365E61',
      textDim: '#4B7275',
      accentTitle: '#0F5E58',
      accentHighlight: '#7E22CE',
      badgeBg: '#CEEBE6',
      badgeText: '#0D524C',
      scrollbarThumb: '#89B0A9',
      modalBackdrop: 'rgba(13, 36, 38, 0.64)',
      glow: 'rgba(15, 118, 110, 0.16)',
    },
    dark: {
      bgApp: '#071014',
      bgSurface: '#0B181E',
      bgCard: '#102229',
      bgSubtle: '#17303A',
      bgHover: '#1F404D',
      bgInput: '#091419',
      borderBase: '#18303A',
      borderSubtle: '#284E5D',
      borderAccent: '#2DD4BF',
      textPrimary: '#E6FBF8',
      textSecondary: '#BCE8E1',
      textMuted: '#83BFB6',
      textDim: '#6DA69E',
      accentTitle: '#99F6E4',
      accentHighlight: '#2DD4BF',
      badgeBg: '#0E3333',
      badgeText: '#BDF9F0',
      scrollbarThumb: '#1E4651',
      modalBackdrop: 'rgba(4, 9, 12, 0.88)',
      glow: 'rgba(192, 132, 252, 0.18)',
    },
  },
  {
    id: 'noite-mistica',
    label: 'Noite Mística',
    desc: 'Ameixa crepuscular, abóbora & lua',
    group: 'Horror, Oculto & Folclore',
    settingsHint: 'Halloween · Bruxaria · Lendas',
    swatch: '#B45309',
    swatchSecondary: '#6B21A8',
    pdfAccent: [146, 64, 14],
    pdfAccentSoft: [250, 234, 218],
    pdfPaperBg: [249, 244, 239],
    light: {
      bgApp: '#F6EFEA',
      bgSurface: '#FDF8F4',
      bgCard: '#F6EEE8',
      bgSubtle: '#E8DBD2',
      bgHover: '#DCCBBF',
      bgInput: '#FFFFFF',
      borderBase: '#CEBBAE',
      borderSubtle: '#B39C8D',
      borderAccent: '#B45309',
      textPrimary: '#231426',
      textSecondary: '#3C2342',
      textMuted: '#634166',
      textDim: '#77567B',
      accentTitle: '#8F3E05',
      accentHighlight: '#6B21A8',
      badgeBg: '#F4DFCC',
      badgeText: '#843904',
      scrollbarThumb: '#B39A8E',
      modalBackdrop: 'rgba(35, 20, 38, 0.64)',
      glow: 'rgba(180, 83, 9, 0.15)',
    },
    dark: {
      bgApp: '#100B17',
      bgSurface: '#181023',
      bgCard: '#221731',
      bgSubtle: '#302045',
      bgHover: '#3D2958',
      bgInput: '#140E1D',
      borderBase: '#2E1F42',
      borderSubtle: '#493168',
      borderAccent: '#F97316',
      textPrimary: '#FAF2E8',
      textSecondary: '#DFCFE8',
      textMuted: '#B39BC4',
      textDim: '#9A83AC',
      accentTitle: '#FDBA74',
      accentHighlight: '#F97316',
      badgeBg: '#3D1E10',
      badgeText: '#FED7AA',
      scrollbarThumb: '#432A5F',
      modalBackdrop: 'rgba(8, 5, 13, 0.88)',
      glow: 'rgba(249, 115, 22, 0.18)',
    },
  },

  // ── 4. Cenários Pulp & Históricos ───────────────────────────────────────────
  {
    id: 'deadlands',
    label: 'Faroeste Sombrio',
    desc: 'Couro gasto, ocre & pedra fantasma',
    group: 'Cenários Pulp & Históricos',
    settingsHint: 'Deadlands: O Oeste Estranho',
    swatch: '#9A3412',
    swatchSecondary: '#3F6212',
    pdfAccent: [154, 52, 18],
    pdfAccentSoft: [248, 232, 214],
    pdfPaperBg: [246, 238, 222],
    light: {
      bgApp: '#F3E7D3',
      bgSurface: '#FBF3E4',
      bgCard: '#F4E9D6',
      bgSubtle: '#E6D4B8',
      bgHover: '#DAC4A1',
      bgInput: '#FFFDF7',
      borderBase: '#CFB58E',
      borderSubtle: '#B59567',
      borderAccent: '#9A3412',
      textPrimary: '#241409',
      textSecondary: '#3E2311',
      textMuted: '#654022',
      textDim: '#78502E',
      accentTitle: '#8A2D0F',
      accentHighlight: '#B44314',
      badgeBg: '#ECD4BC',
      badgeText: '#7C260B',
      scrollbarThumb: '#B39368',
      modalBackdrop: 'rgba(36, 20, 9, 0.64)',
      glow: 'rgba(154, 52, 18, 0.16)',
    },
    dark: {
      bgApp: '#140D08',
      bgSurface: '#1E140C',
      bgCard: '#281A10',
      bgSubtle: '#382518',
      bgHover: '#473020',
      bgInput: '#1A110A',
      borderBase: '#362417',
      borderSubtle: '#543824',
      borderAccent: '#E07A3A',
      textPrimary: '#F7EBDA',
      textSecondary: '#E3CFB3',
      textMuted: '#B89E7E',
      textDim: '#9F8566',
      accentTitle: '#F7BE8F',
      accentHighlight: '#E07A3A',
      badgeBg: '#3D1E0F',
      badgeText: '#FCD5B5',
      scrollbarThumb: '#4A301E',
      modalBackdrop: 'rgba(10, 6, 4, 0.87)',
      glow: 'rgba(103, 232, 249, 0.12)',
    },
  },
  {
    id: 'steampunk',
    label: 'Sol a Vapor',
    desc: 'Latão polido, cobre oxidado & velino',
    group: 'Cenários Pulp & Históricos',
    settingsHint: 'Cidade do Sol & Vapor',
    swatch: '#8C5319',
    swatchSecondary: '#2B6E68',
    pdfAccent: [140, 83, 25],
    pdfAccentSoft: [246, 236, 222],
    pdfPaperBg: [247, 242, 234],
    light: {
      bgApp: '#F3EDE2',
      bgSurface: '#FBF7F0',
      bgCard: '#F4EFE5',
      bgSubtle: '#E6DCCA',
      bgHover: '#DACEB7',
      bgInput: '#FFFDF8',
      borderBase: '#CCC0A7',
      borderSubtle: '#B1A082',
      borderAccent: '#8C5319',
      textPrimary: '#241C13',
      textSecondary: '#3C3021',
      textMuted: '#5E4D36',
      textDim: '#736148',
      accentTitle: '#7A4714',
      accentHighlight: '#2B6E68',
      badgeBg: '#EBDCCB',
      badgeText: '#724110',
      scrollbarThumb: '#AC9C7E',
      modalBackdrop: 'rgba(36, 28, 19, 0.62)',
      glow: 'rgba(140, 83, 25, 0.14)',
    },
    dark: {
      bgApp: '#120F0B',
      bgSurface: '#1B1610',
      bgCard: '#251E15',
      bgSubtle: '#332A1D',
      bgHover: '#423626',
      bgInput: '#17130E',
      borderBase: '#33291C',
      borderSubtle: '#4E3F2B',
      borderAccent: '#DDA15E',
      textPrimary: '#F5EDE0',
      textSecondary: '#DDD0BA',
      textMuted: '#B2A187',
      textDim: '#9A8A70',
      accentTitle: '#F2CC99',
      accentHighlight: '#DDA15E',
      badgeBg: '#3A2812',
      badgeText: '#FBE0B8',
      scrollbarThumb: '#443624',
      modalBackdrop: 'rgba(9, 7, 5, 0.87)',
      glow: 'rgba(95, 168, 160, 0.15)',
    },
  },
  {
    id: 'wuxia',
    label: 'Lótus & Tinta',
    desc: 'Nanquim, papel de arroz, vermelhão & jade',
    group: 'Cenários Pulp & Históricos',
    settingsHint: 'Arte da Guerra · Wuxia',
    swatch: '#B91C1C',
    swatchSecondary: '#2D6A5B',
    pdfAccent: [185, 28, 28],
    pdfAccentSoft: [250, 232, 230],
    pdfPaperBg: [250, 247, 240],
    light: {
      bgApp: '#F6F2E9',
      bgSurface: '#FCF9F3',
      bgCard: '#F5F1E8',
      bgSubtle: '#E7E0D3',
      bgHover: '#DCD3C3',
      bgInput: '#FFFFFF',
      borderBase: '#CEC4B4',
      borderSubtle: '#B3A794',
      borderAccent: '#B91C1C',
      textPrimary: '#1C1917',
      textSecondary: '#342F2A',
      textMuted: '#575049',
      textDim: '#6B635B',
      accentTitle: '#991B1B',
      accentHighlight: '#2D6A5B',
      badgeBg: '#F4DBD8',
      badgeText: '#8C1717',
      scrollbarThumb: '#B0A493',
      modalBackdrop: 'rgba(28, 25, 23, 0.62)',
      glow: 'rgba(185, 28, 28, 0.12)',
    },
    dark: {
      bgApp: '#10100E',
      bgSurface: '#171814',
      bgCard: '#1F201B',
      bgSubtle: '#2C2E26',
      bgHover: '#383A30',
      bgInput: '#141511',
      borderBase: '#2B2C24',
      borderSubtle: '#424438',
      borderAccent: '#E55A4E',
      textPrimary: '#F4EFE6',
      textSecondary: '#D8D1C4',
      textMuted: '#A8A295',
      textDim: '#918B7F',
      accentTitle: '#F5B5AD',
      accentHighlight: '#E55A4E',
      badgeBg: '#3D1916',
      badgeText: '#FAD4CF',
      scrollbarThumb: '#3A3C31',
      modalBackdrop: 'rgba(8, 8, 7, 0.87)',
      glow: 'rgba(104, 184, 162, 0.14)',
    },
  },
  {
    id: 'dossie',
    label: 'Dossiê de Campo',
    desc: 'Verde-oliva tático, kraft & carimbo',
    group: 'Cenários Pulp & Históricos',
    settingsHint: '2ª Guerra · Espionagem',
    swatch: '#4A5D23',
    swatchSecondary: '#8B2626',
    pdfAccent: [74, 93, 35],
    pdfAccentSoft: [234, 238, 222],
    pdfPaperBg: [243, 239, 227],
    light: {
      bgApp: '#ECE6D6',
      bgSurface: '#F6F1E4',
      bgCard: '#EFE9D9',
      bgSubtle: '#DFD7C2',
      bgHover: '#D2C8B0',
      bgInput: '#FCFAF4',
      borderBase: '#C4BBA1',
      borderSubtle: '#A89E82',
      borderAccent: '#4A5D23',
      textPrimary: '#1E2118',
      textSecondary: '#313627',
      textMuted: '#515743',
      textDim: '#666B56',
      accentTitle: '#3B4B1B',
      accentHighlight: '#8B2626',
      badgeBg: '#DDE3CC',
      badgeText: '#354417',
      scrollbarThumb: '#A39A80',
      modalBackdrop: 'rgba(30, 33, 24, 0.64)',
      glow: 'rgba(74, 93, 35, 0.14)',
    },
    dark: {
      bgApp: '#10130E',
      bgSurface: '#171C14',
      bgCard: '#1F261B',
      bgSubtle: '#2B3425',
      bgHover: '#37422F',
      bgInput: '#141811',
      borderBase: '#2A3324',
      borderSubtle: '#414F38',
      borderAccent: '#9DB356',
      textPrimary: '#EAE7DC',
      textSecondary: '#CFCBBF',
      textMuted: '#9EA090',
      textDim: '#888B7B',
      accentTitle: '#C8DA8B',
      accentHighlight: '#9DB356',
      badgeBg: '#273118',
      badgeText: '#DCE8B5',
      scrollbarThumb: '#394530',
      modalBackdrop: 'rgba(7, 9, 6, 0.87)',
      glow: 'rgba(157, 179, 86, 0.14)',
    },
  },
  {
    id: 'noir',
    label: 'Noir / Investigação',
    desc: 'Grafite, jornal, âmbar & carmesim',
    group: 'Cenários Pulp & Históricos',
    settingsHint: 'Wiseguys · Mistério Urbano',
    swatch: '#991B1B',
    swatchSecondary: '#4B5563',
    pdfAccent: [55, 65, 81],
    pdfAccentSoft: [232, 234, 237],
    pdfPaperBg: [244, 244, 242],
    light: {
      bgApp: '#EDEDEB',
      bgSurface: '#F8F8F6',
      bgCard: '#F1F1EF',
      bgSubtle: '#E1E1DE',
      bgHover: '#D4D4D0',
      bgInput: '#FFFFFF',
      borderBase: '#C8C8C4',
      borderSubtle: '#AEAEA9',
      borderAccent: '#991B1B',
      textPrimary: '#141619',
      textSecondary: '#272C33',
      textMuted: '#4B525C',
      textDim: '#606772',
      accentTitle: '#881818',
      accentHighlight: '#991B1B',
      badgeBg: '#EBDADA',
      badgeText: '#7F1515',
      scrollbarThumb: '#A8A8A3',
      modalBackdrop: 'rgba(20, 22, 25, 0.65)',
      glow: 'rgba(153, 27, 27, 0.10)',
    },
    dark: {
      bgApp: '#0B0D11',
      bgSurface: '#12161D',
      bgCard: '#191E28',
      bgSubtle: '#232A38',
      bgHover: '#2E3647',
      bgInput: '#0F1218',
      borderBase: '#232A36',
      borderSubtle: '#384356',
      borderAccent: '#F5B041',
      textPrimary: '#ECEDF0',
      textSecondary: '#CFD3DC',
      textMuted: '#99A0B0',
      textDim: '#828A9C',
      accentTitle: '#F9D38A',
      accentHighlight: '#F5B041',
      badgeBg: '#36270E',
      badgeText: '#FCE3B0',
      scrollbarThumb: '#323B4D',
      modalBackdrop: 'rgba(5, 7, 10, 0.88)',
      glow: 'rgba(245, 176, 65, 0.14)',
    },
  },

  // ── 5. Futuros, Caos & Quadrinhos ───────────────────────────────────────────
  {
    id: 'pos-apocalipse',
    label: 'Ferrugem & Areia',
    desc: 'Pós-apocalipse, aço corroído & alerta',
    group: 'Futuros, Caos & Quadrinhos',
    settingsHint: 'Sobrevivência · Mutantes',
    swatch: '#B45309',
    swatchSecondary: '#57534E',
    pdfAccent: [180, 83, 9],
    pdfAccentSoft: [248, 234, 218],
    pdfPaperBg: [246, 240, 232],
    light: {
      bgApp: '#EFE6DA',
      bgSurface: '#F8F2EA',
      bgCard: '#F2EADE',
      bgSubtle: '#E3D6C4',
      bgHover: '#D6C6B0',
      bgInput: '#FCFAF6',
      borderBase: '#C8B69F',
      borderSubtle: '#AE987D',
      borderAccent: '#B45309',
      textPrimary: '#261A14',
      textSecondary: '#3E2B21',
      textMuted: '#634A3B',
      textDim: '#775D4E',
      accentTitle: '#92400E',
      accentHighlight: '#B45309',
      badgeBg: '#EED8C2',
      badgeText: '#7E370A',
      scrollbarThumb: '#AA967E',
      modalBackdrop: 'rgba(38, 26, 20, 0.64)',
      glow: 'rgba(180, 83, 9, 0.15)',
    },
    dark: {
      bgApp: '#130E0B',
      bgSurface: '#1C1510',
      bgCard: '#261C15',
      bgSubtle: '#35271D',
      bgHover: '#443225',
      bgInput: '#18120E',
      borderBase: '#33251B',
      borderSubtle: '#503A2B',
      borderAccent: '#EA7A2C',
      textPrimary: '#F3E9DE',
      textSecondary: '#DCCAB8',
      textMuted: '#B09985',
      textDim: '#98816E',
      accentTitle: '#F7C18B',
      accentHighlight: '#EA7A2C',
      badgeBg: '#3E210D',
      badgeText: '#FCD5B0',
      scrollbarThumb: '#473324',
      modalBackdrop: 'rgba(9, 7, 5, 0.87)',
      glow: 'rgba(234, 179, 8, 0.12)',
    },
  },
  {
    id: 'scifi',
    label: 'Sci-Fi Estelar',
    desc: 'Azul espacial, ciano HUD & titânio',
    group: 'Futuros, Caos & Quadrinhos',
    settingsHint: 'Compêndio de Sci-Fi · Xenos',
    swatch: '#0267A8',
    swatchSecondary: '#D97706',
    pdfAccent: [2, 103, 168],
    pdfAccentSoft: [224, 240, 250],
    pdfPaperBg: [244, 248, 252],
    light: {
      bgApp: '#EEF3F8',
      bgSurface: '#F9FBFD',
      bgCard: '#F1F5FA',
      bgSubtle: '#DCE6F0',
      bgHover: '#CCDAEA',
      bgInput: '#FFFFFF',
      borderBase: '#B8CBE0',
      borderSubtle: '#95B2CF',
      borderAccent: '#0267A8',
      textPrimary: '#0F1E2E',
      textSecondary: '#1D354D',
      textMuted: '#3E5A75',
      textDim: '#526E8A',
      accentTitle: '#035991',
      accentHighlight: '#0267A8',
      badgeBg: '#D4E9F7',
      badgeText: '#034F80',
      scrollbarThumb: '#90AEC9',
      modalBackdrop: 'rgba(15, 30, 46, 0.64)',
      glow: 'rgba(2, 103, 168, 0.14)',
    },
    dark: {
      bgApp: '#060C16',
      bgSurface: '#0B1525',
      bgCard: '#101E33',
      bgSubtle: '#182C4A',
      bgHover: '#203A61',
      bgInput: '#091220',
      borderBase: '#172B47',
      borderSubtle: '#28466E',
      borderAccent: '#38BDF8',
      textPrimary: '#E6F1FC',
      textSecondary: '#BED7F0',
      textMuted: '#88AECF',
      textDim: '#6F96B8',
      accentTitle: '#A5E1FC',
      accentHighlight: '#38BDF8',
      badgeBg: '#0C2D47',
      badgeText: '#C2E9FD',
      scrollbarThumb: '#213B61',
      modalBackdrop: 'rgba(3, 7, 13, 0.88)',
      glow: 'rgba(56, 189, 248, 0.18)',
    },
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk Neon',
    desc: 'Obsidiana violeta, magenta & ciano',
    group: 'Futuros, Caos & Quadrinhos',
    settingsHint: 'Sprawl · Ciberimplantes',
    swatch: '#B81874',
    swatchSecondary: '#0284C7',
    pdfAccent: [184, 24, 116],
    pdfAccentSoft: [248, 228, 240],
    pdfPaperBg: [247, 245, 252],
    light: {
      bgApp: '#F1EEF8',
      bgSurface: '#FAF8FE',
      bgCard: '#F3EFFB',
      bgSubtle: '#E3DCF2',
      bgHover: '#D6CCEB',
      bgInput: '#FFFFFF',
      borderBase: '#C8BBE4',
      borderSubtle: '#AC99D4',
      borderAccent: '#B81874',
      textPrimary: '#1B102E',
      textSecondary: '#311E50',
      textMuted: '#533B78',
      textDim: '#69508F',
      accentTitle: '#9E1463',
      accentHighlight: '#B81874',
      badgeBg: '#F4D4E7',
      badgeText: '#8E1058',
      scrollbarThumb: '#A896CF',
      modalBackdrop: 'rgba(27, 16, 46, 0.64)',
      glow: 'rgba(184, 24, 116, 0.14)',
    },
    dark: {
      bgApp: '#090612',
      bgSurface: '#110B21',
      bgCard: '#191030',
      bgSubtle: '#251845',
      bgHover: '#31205A',
      bgInput: '#0E091B',
      borderBase: '#241742',
      borderSubtle: '#3D276E',
      borderAccent: '#FF4FA3',
      textPrimary: '#F3EEFF',
      textSecondary: '#D8CEF2',
      textMuted: '#A899CE',
      textDim: '#9181BA',
      accentTitle: '#FFA3CF',
      accentHighlight: '#FF4FA3',
      badgeBg: '#3D102D',
      badgeText: '#FFCBE4',
      scrollbarThumb: '#362261',
      modalBackdrop: 'rgba(5, 3, 10, 0.88)',
      glow: 'rgba(255, 79, 163, 0.18)',
    },
  },
  {
    id: 'herois',
    label: 'Era dos Vilões',
    desc: 'Tinta nanquim, cobalto & amarelo HQ',
    group: 'Futuros, Caos & Quadrinhos',
    settingsHint: 'Superpoderes · Crystal Heart',
    swatch: '#C81E1E',
    swatchSecondary: '#1D4ED8',
    pdfAccent: [200, 30, 30],
    pdfAccentSoft: [252, 232, 232],
    pdfPaperBg: [250, 247, 238],
    light: {
      bgApp: '#F6F2E8',
      bgSurface: '#FFFFFF',
      bgCard: '#FBF8F0',
      bgSubtle: '#EAE3D2',
      bgHover: '#DED5BE',
      bgInput: '#FFFFFF',
      borderBase: '#D0C6B0',
      borderSubtle: '#B3A68A',
      borderAccent: '#1D4ED8',
      textPrimary: '#111827',
      textSecondary: '#1F2937',
      textMuted: '#475569',
      textDim: '#5B6779',
      accentTitle: '#B91C1C',
      accentHighlight: '#1D4ED8',
      badgeBg: '#FCE2E2',
      badgeText: '#991B1B',
      scrollbarThumb: '#ABA08A',
      modalBackdrop: 'rgba(17, 24, 39, 0.64)',
      glow: 'rgba(29, 78, 216, 0.14)',
    },
    dark: {
      bgApp: '#0B0E18',
      bgSurface: '#121726',
      bgCard: '#192035',
      bgSubtle: '#242D4B',
      bgHover: '#2E3A5F',
      bgInput: '#0F1422',
      borderBase: '#232C47',
      borderSubtle: '#3A4770',
      borderAccent: '#FACC15',
      textPrimary: '#F8FAFC',
      textSecondary: '#D8E0EE',
      textMuted: '#9BA9C4',
      textDim: '#8493B0',
      accentTitle: '#FDE047',
      accentHighlight: '#FACC15',
      badgeBg: '#3B181A',
      badgeText: '#FECACA',
      scrollbarThumb: '#334066',
      modalBackdrop: 'rgba(6, 8, 14, 0.88)',
      glow: 'rgba(250, 204, 21, 0.15)',
    },
  },
];

export const THEME_PALETTE_MAP: Record<ThemePalette, ThemePaletteMeta> = Object.fromEntries(
  THEME_PALETTES.map((p) => [p.id, p]),
) as Record<ThemePalette, ThemePaletteMeta>;

export const THEME_PALETTE_IDS = new Set<ThemePalette>(THEME_PALETTES.map((p) => p.id));

export function isValidThemePalette(value: unknown): value is ThemePalette {
  return typeof value === 'string' && THEME_PALETTE_IDS.has(value as ThemePalette);
}

export function resolveThemePalette(raw: unknown): { palette: ThemePalette; inferredMode?: ThemeMode } {
  if (isValidThemePalette(raw)) return { palette: raw };
  if (typeof raw === 'string' && raw in LEGACY_THEME_MAP) {
    const mapped = LEGACY_THEME_MAP[raw];
    return { palette: mapped.palette, inferredMode: mapped.defaultMode };
  }
  return { palette: 'pulp' };
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  followSystem: true,
  mode: 'noturno',
  palette: 'pulp',
  theme: 'pulp',
  fontFamily: 'classico',
  fontSize: 'normal',
};

export const getSystemThemeMode = (): ThemeMode => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'noturno' : 'diurno';
  }
  return 'noturno';
};

export const subscribeToSystemTheme = (callback: (mode: ThemeMode) => void): (() => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = (e: MediaQueryListEvent) => {
    callback(e.matches ? 'noturno' : 'diurno');
  };

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }
  if ((mediaQuery as unknown as { addListener?: (cb: typeof listener) => void }).addListener) {
    const legacy = mediaQuery as unknown as {
      addListener: (cb: typeof listener) => void;
      removeListener: (cb: typeof listener) => void;
    };
    legacy.addListener(listener);
    return () => legacy.removeListener(listener);
  }
  return () => {};
};

export function migrateThemeSettings(
  raw: unknown,
  systemMode: ThemeMode = getSystemThemeMode(),
): ThemeSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_THEME_SETTINGS, mode: systemMode };
  }
  const parsed = raw as Record<string, unknown>;
  const followSystem = parsed.followSystem !== false;
  const candidatePalette = parsed.palette ?? parsed.theme ?? (systemMode === 'diurno' ? parsed.dayTheme : parsed.nightTheme);
  const { palette, inferredMode } = resolveThemePalette(candidatePalette);

  const savedMode = parsed.mode === 'diurno' || parsed.mode === 'noturno' ? parsed.mode : undefined;
  const mode: ThemeMode = followSystem ? systemMode : (savedMode ?? inferredMode ?? systemMode);

  const fontFamily: AppFontFamily =
    parsed.fontFamily === 'classico' || parsed.fontFamily === 'rustico' || parsed.fontFamily === 'tatico'
      ? parsed.fontFamily
      : 'classico';
  const fontSize: AppFontSize =
    parsed.fontSize === 'normal' || parsed.fontSize === 'large' || parsed.fontSize === 'xlarge'
      ? parsed.fontSize
      : 'normal';

  return {
    followSystem,
    mode,
    palette,
    theme: palette,
    nightTheme: palette,
    dayTheme: palette,
    fontFamily,
    fontSize,
  };
}

export const getThemeSettings = (): ThemeSettings => {
  const systemMode = getSystemThemeMode();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return migrateThemeSettings(JSON.parse(saved), systemMode);
    }
  } catch {
    // fallback seguro caso localStorage esteja indisponível ou corrompido
  }
  return { ...DEFAULT_THEME_SETTINGS, mode: systemMode };
};

export function applyThemePaletteVars(palette: ThemePalette, mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const meta = THEME_PALETTE_MAP[palette] ?? THEME_PALETTE_MAP.pulp;
  const tokens = mode === 'diurno' ? meta.light : meta.dark;
  const root = document.documentElement;

  root.setAttribute('data-palette', meta.id);
  // Mantém data-theme sincronizado para compatibilidade com seletores e testes legados.
  root.setAttribute('data-theme', meta.id);
  root.setAttribute('data-mode', mode);
  root.classList.toggle('dark', mode === 'noturno');
  root.style.colorScheme = mode === 'noturno' ? 'dark' : 'light';

  root.style.setProperty('--bg-app', tokens.bgApp);
  root.style.setProperty('--bg-surface', tokens.bgSurface);
  root.style.setProperty('--bg-card', tokens.bgCard);
  root.style.setProperty('--bg-subtle', tokens.bgSubtle);
  root.style.setProperty('--bg-hover', tokens.bgHover);
  root.style.setProperty('--bg-input', tokens.bgInput);
  root.style.setProperty('--border-base', tokens.borderBase);
  root.style.setProperty('--border-subtle', tokens.borderSubtle);
  root.style.setProperty('--border-accent', tokens.borderAccent);
  root.style.setProperty('--text-primary', tokens.textPrimary);
  root.style.setProperty('--text-secondary', tokens.textSecondary);
  root.style.setProperty('--text-muted', tokens.textMuted);
  root.style.setProperty('--text-dim', tokens.textDim);
  root.style.setProperty('--accent-title', tokens.accentTitle);
  root.style.setProperty('--accent-highlight', tokens.accentHighlight);
  root.style.setProperty('--badge-bg', tokens.badgeBg);
  root.style.setProperty('--badge-text', tokens.badgeText);
  root.style.setProperty('--scrollbar-thumb', tokens.scrollbarThumb);
  root.style.setProperty('--modal-backdrop', tokens.modalBackdrop);
  root.style.setProperty('--swade-glow', tokens.glow);

  let metaTheme = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  metaTheme.content = tokens.bgApp;
}

export const applyThemeToDOM = (settings: ThemeSettings): void => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const palette = resolveThemePalette(settings.palette ?? settings.theme).palette;
  applyThemePaletteVars(palette, settings.mode);

  root.setAttribute('data-font', settings.fontFamily);
  root.setAttribute('data-size', settings.fontSize);

  if (settings.fontSize === 'large') {
    root.style.fontSize = '17.5px';
  } else if (settings.fontSize === 'xlarge') {
    root.style.fontSize = '19px';
  } else {
    root.style.fontSize = '16px';
  }
};

export const saveThemeSettings = (settings: ThemeSettings): void => {
  const palette = resolveThemePalette(settings.palette ?? settings.theme).palette;
  const normalized: ThemeSettings = {
    ...settings,
    palette,
    theme: palette,
    nightTheme: palette,
    dayTheme: palette,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // sem bloqueio se armazenamento estiver indisponível
  }
  applyThemeToDOM(normalized);
};

export const FONT_OPTIONS: { id: AppFontFamily; name: string; description: string }[] = [
  { id: 'classico', name: 'Grimório Épico', description: 'Cinzel + Crimson Pro (Clássico de Fantasia & Pulp)' },
  { id: 'rustico', name: 'Crônicas Rústicas', description: 'Cinzel Decorativo + Crimson Pro Itálico' },
  { id: 'tatico', name: 'Tático & Nítido', description: 'Inter + JetBrains Mono (Alta Legibilidade na Mesa)' },
];

export const FONT_SIZE_OPTIONS: { id: AppFontSize; name: string; scale: string }[] = [
  { id: 'normal', name: 'Normal', scale: '100%' },
  { id: 'large', name: 'Grande (+10%)', scale: '110%' },
  { id: 'xlarge', name: 'Mesa / TV (+19%)', scale: '119%' },
];
