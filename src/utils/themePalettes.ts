import { AppThemeMode, BackgroundThemeId } from '../types/game';

export interface BackgroundUiPalette {
  id: AppThemeMode;
  label: string;
  heroBg: string;
  heroOverlay: string;
  heroBorder: string;
  navbar: string;
  drawerBg: string;
  topStripe: string;
  bottomNav: string;
  navActive: string;
  card: string;
  subCard: string;
  doneSubCard: string;
  headingText: string;
  bodyText: string;
  accentText: string;
  linkText: string;
  mutedText: string;
  input: string;
  inactiveTab: string;
  progressTrack: string;
  progressFill: string;
  primaryBtn: string;
  ctaCard: string;
  ctaBtn: string;
  badgeBg: string;
}

export const THEME_MODE_META: {
  id: AppThemeMode;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'light',
    label: 'Sáng (Light)',
    shortLabel: 'Sáng',
    description: 'Tươi sáng, rõ nét, dịu mắt cho học tập ban ngày.'
  },
  {
    id: 'dark',
    label: 'Tối (Dark)',
    shortLabel: 'Tối',
    description: 'Nền tối êm dịu, giảm chói mắt khi học buổi tối.'
  },
  {
    id: 'modern',
    label: 'Hiện đại (Modern)',
    shortLabel: 'Hiện đại',
    description: 'Kính mờ công nghệ cao với viền cyan và indigo tinh tế.'
  }
];

export const THEME_PALETTES: Record<AppThemeMode, BackgroundUiPalette> = {
  light: {
    id: 'light',
    label: 'Sáng',
    heroBg: 'from-sky-500 via-cyan-500 to-teal-500',
    heroOverlay: 'from-sky-900/75 via-teal-800/60 to-emerald-700/45',
    heroBorder: 'border-teal-200/90',
    navbar: 'bg-white/92 border-b-2 border-teal-200/90 text-slate-900',
    drawerBg: 'bg-white/96 border-r-2 border-teal-200/90 text-slate-900',
    topStripe: 'from-sky-400 via-teal-400 to-amber-400',
    bottomNav: 'bg-white/95 border-t-2 border-teal-200/90',
    navActive: 'bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-sm',
    card: 'bg-white/94 backdrop-blur-md border-2 border-teal-200/85 shadow-lg shadow-teal-500/10 text-slate-900',
    subCard: 'bg-slate-50/95 border border-teal-200/80 hover:border-amber-400 text-slate-900',
    doneSubCard: 'bg-gradient-to-br from-emerald-50 to-teal-50/90 border border-emerald-400 text-slate-900',
    headingText: 'text-slate-900',
    bodyText: 'text-slate-800',
    accentText: 'text-teal-700',
    linkText: 'text-sky-600 hover:text-amber-600',
    mutedText: 'text-slate-600',
    input: 'bg-white border-2 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-teal-500',
    inactiveTab: 'text-slate-700 hover:bg-slate-100',
    progressTrack: 'bg-teal-100',
    progressFill: 'bg-gradient-to-r from-sky-400 via-teal-400 to-amber-400',
    primaryBtn: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25',
    ctaCard: 'bg-gradient-to-br from-sky-50 via-teal-50 to-amber-50 border-2 border-teal-300 text-slate-900',
    ctaBtn: 'bg-gradient-to-r from-teal-500 to-sky-600 hover:brightness-105 text-white',
    badgeBg: 'bg-teal-100/90 border-teal-300 text-teal-800'
  },
  dark: {
    id: 'dark',
    label: 'Tối',
    heroBg: 'from-slate-900 via-cyan-950 to-indigo-950',
    heroOverlay: 'from-slate-950/85 via-slate-900/70 to-teal-950/60',
    heroBorder: 'border-slate-700',
    navbar: 'bg-slate-900/94 border-b border-slate-700/90 text-slate-50',
    drawerBg: 'bg-slate-900/98 border-r border-slate-700/90 text-slate-50',
    topStripe: 'from-teal-500 via-cyan-500 to-amber-400',
    bottomNav: 'bg-slate-900/96 border-t border-slate-700/90',
    navActive: 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-sm',
    card: 'bg-slate-900/92 backdrop-blur-md border border-slate-700/90 shadow-xl shadow-black/40 text-slate-50',
    subCard: 'bg-slate-800/90 border border-slate-700 hover:border-cyan-400/70 text-slate-100',
    doneSubCard: 'bg-gradient-to-br from-emerald-950/85 to-teal-950/85 border border-emerald-500/60 text-slate-50',
    headingText: 'text-slate-50',
    bodyText: 'text-slate-200',
    accentText: 'text-cyan-300',
    linkText: 'text-cyan-300 hover:text-amber-300',
    mutedText: 'text-slate-300',
    input: 'bg-slate-800 border-2 border-slate-600 text-slate-50 placeholder:text-slate-400 focus:border-cyan-400',
    inactiveTab: 'text-slate-200 hover:bg-slate-800',
    progressTrack: 'bg-slate-800',
    progressFill: 'bg-gradient-to-r from-cyan-400 via-teal-400 to-amber-400',
    primaryBtn: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 font-extrabold shadow-lg shadow-orange-500/20',
    ctaCard: 'bg-gradient-to-br from-slate-800 via-slate-900 to-teal-950 border border-teal-500/40 text-slate-50',
    ctaBtn: 'bg-gradient-to-r from-cyan-500 to-teal-500 hover:brightness-110 text-slate-950',
    badgeBg: 'bg-slate-800 border-cyan-500/40 text-cyan-300'
  },
  modern: {
    id: 'modern',
    label: 'Hiện đại',
    heroBg: 'from-indigo-600 via-blue-600 to-cyan-500',
    heroOverlay: 'from-slate-950/80 via-indigo-950/65 to-cyan-900/50',
    heroBorder: 'border-indigo-400/45',
    navbar: 'bg-slate-950/88 border-b border-indigo-500/35 text-slate-50',
    drawerBg: 'bg-slate-950/96 border-r border-indigo-500/40 text-slate-50',
    topStripe: 'from-cyan-400 via-indigo-500 to-fuchsia-500',
    bottomNav: 'bg-slate-950/95 border-t border-indigo-500/35',
    navActive: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 text-slate-950 shadow-md shadow-cyan-500/25',
    card: 'bg-slate-950/78 backdrop-blur-xl border border-indigo-400/35 shadow-2xl shadow-indigo-950/45 text-slate-50',
    subCard: 'bg-slate-900/78 border border-indigo-400/25 hover:border-cyan-400/70 text-slate-100',
    doneSubCard: 'bg-gradient-to-br from-indigo-950/85 via-slate-900/85 to-emerald-950/75 border border-cyan-400/55 text-slate-50',
    headingText: 'text-white',
    bodyText: 'text-slate-200',
    accentText: 'text-cyan-300',
    linkText: 'text-cyan-300 hover:text-fuchsia-300',
    mutedText: 'text-slate-300',
    input: 'bg-slate-900/90 border border-indigo-400/45 text-slate-50 placeholder:text-slate-400 focus:border-cyan-400',
    inactiveTab: 'text-slate-200 hover:bg-indigo-950/80',
    progressTrack: 'bg-indigo-950/90',
    progressFill: 'bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400',
    primaryBtn: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/25',
    ctaCard: 'bg-gradient-to-br from-indigo-950/90 via-slate-900/90 to-cyan-950/85 border border-cyan-400/40 text-slate-50',
    ctaBtn: 'bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 hover:brightness-110 text-white',
    badgeBg: 'bg-indigo-950/90 border-indigo-400/45 text-cyan-300'
  }
};

export function getThemePalette(theme?: AppThemeMode): BackgroundUiPalette {
  if (theme && THEME_PALETTES[theme]) {
    return THEME_PALETTES[theme];
  }
  return THEME_PALETTES.light;
}

export function getBackgroundPalette(
  backgroundIdOrTheme?: BackgroundThemeId | AppThemeMode,
  theme?: AppThemeMode
): BackgroundUiPalette {
  if (theme && THEME_PALETTES[theme]) {
    return THEME_PALETTES[theme];
  }
  if (
    backgroundIdOrTheme === 'light' ||
    backgroundIdOrTheme === 'dark' ||
    backgroundIdOrTheme === 'modern'
  ) {
    return THEME_PALETTES[backgroundIdOrTheme];
  }
  return THEME_PALETTES.light;
}
