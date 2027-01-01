import type { LucideIcon } from 'lucide-react';
import {
  Image,
  FileText,
  Database,
  Code2,
  Type,
  Palette,
  FolderOpen,
  Calculator,
  Briefcase,
  Megaphone,
  Shield,
  Film
} from 'lucide-react';
import { CATALOG_TOOLS, type CategoryId, type RawToolEntry } from './catalogData';
import type { TranslationKeys } from '../i18n/translations';

export type { CategoryId, RawToolEntry };

export interface CategoryMeta {
  id: CategoryId;
  labelKey: keyof TranslationKeys;
  fallbackLabel: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  count: number;
}

const RAW_CATEGORIES: Omit<CategoryMeta, 'count'>[] = [
  { id: 'images', labelKey: 'cat_images', fallbackLabel: 'Images', description: 'Edit, compress, convert, resize, filter, frame & inspect images locally.', icon: Image, accent: '#60a5fa' },
  { id: 'pdf', labelKey: 'cat_pdf', fallbackLabel: 'PDF', description: 'Merge, split, organize, annotate, sign, watermark, inspect & convert PDFs.', icon: FileText, accent: '#f87171' },
  { id: 'data', labelKey: 'cat_data', fallbackLabel: 'Data', description: 'CSV, JSON, YAML, SQL, statistics, charts & mock datasets in browser.', icon: Database, accent: '#a3e635' },
  { id: 'developer', labelKey: 'cat_developer', fallbackLabel: 'Developer', description: 'Formatters, encoders, JWT, RegEx, HTTP, CIDR, Git, SemVer & playgrounds.', icon: Code2, accent: '#a78bfa' },
  { id: 'text', labelKey: 'cat_text', fallbackLabel: 'Text', description: 'Word counters, case converters, Markdown, LaTeX, cleaners & fancy text.', icon: Type, accent: '#facc15' },
  { id: 'design', labelKey: 'cat_design', fallbackLabel: 'Design', description: 'Colors, WCAG contrast, gradients, shadows, SVG tools & layout scales.', icon: Palette, accent: '#f472b6' },
  { id: 'files', labelKey: 'cat_files', fallbackLabel: 'Files', description: 'ZIP archives, magic-byte inspector, hex viewer, batch rename & file crypto.', icon: FolderOpen, accent: '#34d399' },
  { id: 'utilities', labelKey: 'cat_utilities', fallbackLabel: 'Utilities', description: 'Calculators, unit converters, QR/barcodes, timers, dates & randomizers.', icon: Calculator, accent: '#fbbf24' },
  { id: 'business', labelKey: 'cat_business', fallbackLabel: 'Business', description: 'Watermark-free PDF invoices, receipts, quotes, margins, ROI & marketing.', icon: Briefcase, accent: '#c084fc' },
  { id: 'social', labelKey: 'cat_social', fallbackLabel: 'Social', description: 'Social image presets, OG cards, captions, threads, memes & UTM cleaners.', icon: Megaphone, accent: '#fb7185' },
  { id: 'security', labelKey: 'cat_security', fallbackLabel: 'Security', description: 'Passwords, keys, TOTP, AES-GCM encryption, hashing, redaction & EXIF.', icon: Shield, accent: '#38bdf8' },
  { id: 'media', labelKey: 'cat_media', fallbackLabel: 'Media', description: 'Audio waveform & DSP, synthesizers, recorders & video frame/trim tools.', icon: Film, accent: '#c084fc' }
];

export const CATEGORIES: CategoryMeta[] = RAW_CATEGORIES.map((c) => ({
  ...c,
  count: CATALOG_TOOLS.filter((t) => t.categories.includes(c.id)).length
}));

export const TOOLS: RawToolEntry[] = CATALOG_TOOLS;

export function getToolById(id: string): RawToolEntry | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getCategoryMeta(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getToolsByCategory(catId: CategoryId): RawToolEntry[] {
  return TOOLS.filter((t) => t.categories.includes(catId));
}

export function matchToolsForFile(file: File): RawToolEntry[] {
  const name = file.name.toLowerCase();
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot) : '';
  const specific = TOOLS.filter((t) => t.accepts.includes(ext));
  const universal = TOOLS.filter((t) => t.accepts.includes('*'));
  return [...specific, ...universal];
}

export function searchTools(query: string): RawToolEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  const terms = q.split(/\s+/).filter(Boolean);
  return TOOLS.filter((tool) => {
    const hay = `${tool.name} ${tool.description} ${tool.id} ${tool.categories.join(' ')} ${tool.accepts.join(' ')}`.toLowerCase();
    return terms.every((term) => hay.includes(term));
  });
}
