export type LocaleCode =
  | 'en' | 'zh' | 'ja' | 'es' | 'fr' | 'de' | 'hi' | 'pt' | 'ru' | 'te'
  | 'ta' | 'pl' | 'nl' | 'kn' | 'vi' | 'id' | 'ur' | 'bho' | 'mai' | 'ko'
  | 'bn' | 'tr' | 'el' | 'ar' | 'fa' | 'gu' | 'mr' | 'it';

export interface LocaleInfo {
  code: LocaleCode;
  name: string;
  nativeName: string;
  rtl?: boolean;
}

export const LOCALES: LocaleInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', rtl: true },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', rtl: true },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'bho', name: 'Bhojpuri', nativeName: 'भोजपुरी' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' }
];

export interface LocalePack {
  ui: Partial<TranslationKeys>;
  tools: Record<string, [string, string]>;
  phrases: Record<string, string>;
}

export type TranslationKeys = {
  home: string;
  allTools: string;
  favorites: string;
  recent: string;
  settings: string;
  toolsHeading: string;
  searchPlaceholder: string;
  commandBar: string;
  zeroUploads: string;
  heroEyebrow: string;
  heroTitle1: string;
  heroTitle2: string;
  heroSub: string;
  dropzoneTitle: string;
  dropzoneSub: string;
  recentlyUsed: string;
  starredTools: string;
  localBadge: string;
  settingsTitle: string;
  themeLabel: string;
  languageLabel: string;
  recentFilesLabel: string;
  sidebarLabel: string;
  localDataLabel: string;
  clearHistory: string;
  exportData: string;
  resetAll: string;
  openTool: string;
  noResults: string;
  allCategoriesTitle: string;
  popularWorkspaces: string;
  browseAllTools: string;
  uniqueToolsLabel: string;
  categoriesLabel: string;
  languagesLabel: string;
  uploadedLabel: string;
  toolsCountSuffix: string;
  localEngineLabel: string;
  moreInLabel: string;
  starLabel: string;
  starredLabel: string;
  viewAllLabel: string;
  historyLabel: string;
  showingLabel: string;
  clearLabel: string;
  searchResultsLabel: string;
  aboutLabel: string;
  privacyLabel: string;
  termsLabel: string;
  contactLabel: string;
  zeroBytesUploaded: string;
  loadingEngine: string;
  cat_images: string;
  cat_pdf: string;
  cat_data: string;
  cat_developer: string;
  cat_text: string;
  cat_design: string;
  cat_files: string;
  cat_utilities: string;
  cat_business: string;
  cat_social: string;
  cat_security: string;
  cat_media: string;
  cat_desc_images: string;
  cat_desc_pdf: string;
  cat_desc_data: string;
  cat_desc_developer: string;
  cat_desc_text: string;
  cat_desc_design: string;
  cat_desc_files: string;
  cat_desc_utilities: string;
  cat_desc_business: string;
  cat_desc_social: string;
  cat_desc_security: string;
  cat_desc_media: string;
};

export const EN_TRANSLATIONS: TranslationKeys = {
  home: 'Home',
  allTools: 'All Tools',
  favorites: 'Favorites',
  recent: 'Recent',
  settings: 'Settings',
  toolsHeading: 'Tools',
  searchPlaceholder: 'Search 552 tools, tasks, or extensions (.pdf, .png, .json)…',
  commandBar: 'Command Bar',
  zeroUploads: 'Zero Uploads',
  heroEyebrow: 'Project X · Browser-Native Utility Engine',
  heroTitle1: 'Every tool you need.',
  heroTitle2: 'Executed locally in your browser.',
  heroSub: '552 precision tools across 12 categories — images, PDF, data, developer, text, design, files, utilities, business, social, security, and media. Zero uploads, 28 languages, offline PWA.',
  dropzoneTitle: 'Smart Local File Router',
  dropzoneSub: 'Drop any PDF, image, CSV, JSON, ZIP, audio or video to jump straight to matching tools',
  recentlyUsed: 'Recently Used',
  starredTools: 'Starred Tools',
  localBadge: 'Processed locally · Nothing leaves your device',
  settingsTitle: 'Settings',
  themeLabel: 'Appearance & Theme',
  languageLabel: 'Language (28 Locales)',
  recentFilesLabel: 'Keep copies of recent files in session',
  sidebarLabel: 'Sidebar Layout',
  localDataLabel: 'Local Data & Backup',
  clearHistory: 'Clear History',
  exportData: 'Export Settings JSON',
  resetAll: 'Reset All Local Data',
  openTool: 'Open',
  noResults: 'No matching tools found.',
  allCategoriesTitle: 'All 12 Categories',
  popularWorkspaces: 'Popular Workspaces',
  browseAllTools: 'Browse all 552 tools',
  uniqueToolsLabel: 'Unique Tools',
  categoriesLabel: 'Categories',
  languagesLabel: 'Languages',
  uploadedLabel: 'Uploaded',
  toolsCountSuffix: 'tools',
  localEngineLabel: 'local engine',
  moreInLabel: 'More in',
  starLabel: 'Star',
  starredLabel: 'Starred',
  viewAllLabel: 'View all',
  historyLabel: 'History',
  showingLabel: 'Showing',
  clearLabel: 'Clear',
  searchResultsLabel: 'Search Results',
  aboutLabel: 'About',
  privacyLabel: 'Privacy',
  termsLabel: 'Terms',
  contactLabel: 'Contact',
  zeroBytesUploaded: '0 bytes uploaded',
  loadingEngine: 'Loading local engine…',
  cat_images: 'Images',
  cat_pdf: 'PDF',
  cat_data: 'Data',
  cat_developer: 'Developer',
  cat_text: 'Text',
  cat_design: 'Design',
  cat_files: 'Files',
  cat_utilities: 'Utilities',
  cat_business: 'Business',
  cat_social: 'Social',
  cat_security: 'Security',
  cat_media: 'Media',
  cat_desc_images: 'Edit, compress, convert, resize, filter, frame and inspect images locally.',
  cat_desc_pdf: 'Merge, split, organize, annotate, sign, watermark, inspect and convert PDFs.',
  cat_desc_data: 'CSV, JSON, YAML, SQL, statistics, charts and mock datasets in browser.',
  cat_desc_developer: 'Formatters, encoders, JWT, RegEx, HTTP, CIDR, Git, SemVer and playgrounds.',
  cat_desc_text: 'Word counters, case converters, Markdown, LaTeX, cleaners and fancy text.',
  cat_desc_design: 'Colors, WCAG contrast, gradients, shadows, SVG tools and layout scales.',
  cat_desc_files: 'ZIP archives, magic-byte inspector, hex viewer, batch rename and file crypto.',
  cat_desc_utilities: 'Calculators, unit converters, QR/barcodes, timers, dates and randomizers.',
  cat_desc_business: 'Watermark-free PDF invoices, receipts, quotes, margins, ROI and marketing.',
  cat_desc_social: 'Social image presets, OG cards, captions, threads, memes and UTM cleaners.',
  cat_desc_security: 'Passwords, keys, TOTP, AES-GCM encryption, hashing, redaction and EXIF.',
  cat_desc_media: 'Audio waveform and DSP, synthesizers, recorders and video frame/trim tools.'
};

export function getTranslations(locale: LocaleCode, pack?: LocalePack | null): TranslationKeys {
  if (locale === 'en' || !pack?.ui) return EN_TRANSLATIONS;
  return { ...EN_TRANSLATIONS, ...pack.ui };
}

export function isRtlLocale(locale: LocaleCode): boolean {
  return Boolean(LOCALES.find((l) => l.code === locale)?.rtl);
}
