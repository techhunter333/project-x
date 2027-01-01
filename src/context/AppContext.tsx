import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  getTranslations,
  isRtlLocale,
  LOCALES,
  type LocaleCode,
  type LocalePack,
  type TranslationKeys
} from '../i18n/translations';
import type { RawToolEntry } from '../registry/catalogData';
import { downloadText } from '../utils/fileHelpers';
import { idbClearRecentFiles, idbLoadRecentFiles, idbSaveRecentFile } from '../utils/recentFilesDb';

export type ThemeMode = 'dark' | 'light' | 'system';

export interface RecentFileEntry {
  id: string;
  name: string;
  size: number;
  type: string;
  addedAt: number;
  file: File;
}

interface ToastState {
  message: string;
  id: number;
}

interface AppContextValue {
  themeMode: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  locale: LocaleCode;
  setLocale: (loc: LocaleCode) => void;
  localeLoading: boolean;
  t: TranslationKeys;
  phraseMap: Record<string, string>;
  localizeTool: (tool: RawToolEntry) => RawToolEntry;
  isRtl: boolean;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  recentIds: string[];
  recordRecent: (toolId: string) => void;
  trackRecentTools: boolean;
  setTrackRecentTools: (v: boolean) => void;
  keepRecentFiles: boolean;
  setKeepRecentFiles: (v: boolean) => void;
  recentFiles: RecentFileEntry[];
  addRecentFile: (file: File) => void;
  clearRecentFiles: () => void;
  clearRecentTools: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (v: boolean) => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  stagedFile: File | null;
  setStagedFile: (file: File | null) => void;
  consumeStagedFile: () => File | null;
  toast: ToastState | null;
  showToast: (message: string) => void;
  exportLocalData: () => void;
  resetAllLocalData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LS_THEME = 'projectx_theme_mode';
const LS_LOCALE = 'projectx_locale';
const LS_FAVS = 'projectx_favorites';
const LS_RECENT = 'projectx_recent';
const LS_TRACK_RECENT = 'projectx_track_recent';
const LS_KEEP_FILES = 'projectx_keep_files';
const LS_SIDEBAR = 'projectx_sidebar_collapsed';

const packCache = new Map<LocaleCode, LocalePack>();

function readJsonArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    return v === 'true';
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const v = localStorage.getItem(LS_THEME);
      if (v === 'light' || v === 'dark' || v === 'system') return v;
    } catch { /* ignore */ }
    return 'dark';
  });

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );

  const [locale, setLocaleState] = useState<LocaleCode>(() => {
    try {
      const saved = localStorage.getItem(LS_LOCALE) as LocaleCode | null;
      if (saved && LOCALES.some((l) => l.code === saved)) return saved;
    } catch { /* ignore */ }
    return 'en';
  });

  const [localePack, setLocalePack] = useState<LocalePack | null>(null);
  const [localeLoading, setLocaleLoading] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => readJsonArray(LS_FAVS));
  const [recentIds, setRecentIds] = useState<string[]>(() => readJsonArray(LS_RECENT));
  const [trackRecentTools, setTrackRecentToolsState] = useState<boolean>(() => readBool(LS_TRACK_RECENT, true));
  const [keepRecentFiles, setKeepRecentFilesState] = useState<boolean>(() => readBool(LS_KEEP_FILES, true));
  const [recentFiles, setRecentFiles] = useState<RecentFileEntry[]>([]);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() => readBool(LS_SIDEBAR, false));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [stagedFile, setStagedFileState] = useState<File | null>(null);
  const stagedFileRef = useRef<File | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const setStagedFile = useCallback((file: File | null) => {
    stagedFileRef.current = file;
    setStagedFileState(file);
  }, []);

  useEffect(() => {
    if (locale === 'en') {
      setLocalePack(null);
      setLocaleLoading(false);
      return;
    }
    const cached = packCache.get(locale);
    if (cached) {
      setLocalePack(cached);
      setLocaleLoading(false);
      return;
    }
    let cancelled = false;
    setLocaleLoading(true);
    fetch(`/locales/${locale}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: LocalePack | null) => {
        if (!cancelled && data) {
          packCache.set(locale, data);
          setLocalePack(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLocaleLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    if (!keepRecentFiles) return;
    void idbLoadRecentFiles().then((rows) => {
      if (!rows.length) return;
      setRecentFiles(
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          size: r.size,
          type: r.type,
          addedAt: r.addedAt,
          file: new File([r.blob], r.name, { type: r.type, lastModified: r.addedAt })
        }))
      );
    });
  }, [keepRecentFiles]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    document.body.classList.toggle('light-mode', resolvedTheme === 'light');
    document.documentElement.style.colorScheme = resolvedTheme;
    try { localStorage.setItem(LS_THEME, themeMode); } catch { /* ignore */ }
  }, [themeMode, resolvedTheme]);

  const isRtl = useMemo(() => isRtlLocale(locale), [locale]);
  const t = useMemo(() => getTranslations(locale, localePack), [locale, localePack]);
  const phraseMap = useMemo(() => localePack?.phrases || {}, [localePack]);

  const localizedToolCache = useMemo(() => new Map<string, RawToolEntry>(), [localePack]);

  const localizeTool = useCallback(
    (tool: RawToolEntry): RawToolEntry => {
      const hit = localePack?.tools?.[tool.id];
      if (!hit) return tool;
      const cached = localizedToolCache.get(tool.id);
      if (cached) return cached;
      const localized: RawToolEntry = {
        ...tool,
        name: hit[0] || tool.name,
        description: hit[1] || tool.description
      };
      localizedToolCache.set(tool.id, localized);
      return localized;
    },
    [localePack, localizedToolCache]
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    try { localStorage.setItem(LS_LOCALE, locale); } catch { /* ignore */ }
  }, [locale, isRtl]);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ message, id });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2800);
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    showToast(`Theme: ${mode}`);
  }, [showToast]);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      showToast(`Switched to ${next} mode`);
      return next;
    });
  }, [showToast]);

  const setLocale = useCallback((loc: LocaleCode) => {
    setLocaleState(loc);
    const info = LOCALES.find((l) => l.code === loc);
    if (info) showToast(`${info.nativeName}`);
  }, [showToast]);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId) ? prev.filter((x) => x !== toolId) : [toolId, ...prev];
      try { localStorage.setItem(LS_FAVS, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const recordRecent = useCallback((toolId: string) => {
    if (!trackRecentTools) return;
    setRecentIds((prev) => {
      if (prev[0] === toolId) return prev;
      const next = [toolId, ...prev.filter((x) => x !== toolId)].slice(0, 24);
      try { localStorage.setItem(LS_RECENT, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, [trackRecentTools]);

  const setTrackRecentTools = useCallback((v: boolean) => {
    setTrackRecentToolsState(v);
    try { localStorage.setItem(LS_TRACK_RECENT, String(v)); } catch { /* ignore */ }
  }, []);

  const setKeepRecentFiles = useCallback((v: boolean) => {
    setKeepRecentFilesState(v);
    try { localStorage.setItem(LS_KEEP_FILES, String(v)); } catch { /* ignore */ }
    if (!v) {
      setRecentFiles([]);
      void idbClearRecentFiles();
    }
  }, []);

  const addRecentFile = useCallback((file: File) => {
    if (!keepRecentFiles) return;
    const entry: RecentFileEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      addedAt: Date.now(),
      file
    };
    setRecentFiles((prev) => {
      const filtered = prev.filter((x) => !(x.name === file.name && x.size === file.size));
      return [entry, ...filtered].slice(0, 12);
    });
    void idbSaveRecentFile({
      id: entry.id,
      name: entry.name,
      size: entry.size,
      type: entry.type,
      addedAt: entry.addedAt,
      blob: file
    });
  }, [keepRecentFiles]);

  const clearRecentFiles = useCallback(() => {
    setRecentFiles([]);
    void idbClearRecentFiles();
    showToast('Cleared recent files');
  }, [showToast]);

  const clearRecentTools = useCallback(() => {
    setRecentIds([]);
    try { localStorage.removeItem(LS_RECENT); } catch { /* ignore */ }
    showToast('Cleared history');
  }, [showToast]);

  const setSidebarCollapsed = useCallback((v: boolean) => {
    setSidebarCollapsedState(v);
    try { localStorage.setItem(LS_SIDEBAR, String(v)); } catch { /* ignore */ }
  }, []);

  const consumeStagedFile = useCallback(() => {
    const current = stagedFileRef.current;
    if (current) {
      stagedFileRef.current = null;
      setStagedFileState(null);
      addRecentFile(current);
    }
    return current;
  }, [addRecentFile]);

  const exportLocalData = useCallback(() => {
    const payload = {
      app: 'Project X',
      exportedAt: new Date().toISOString(),
      themeMode,
      locale,
      favorites,
      recentIds,
      trackRecentTools,
      keepRecentFiles,
      sidebarCollapsed
    };
    downloadText(JSON.stringify(payload, null, 2), 'project-x-settings.json', 'application/json');
    showToast('Exported settings JSON');
  }, [themeMode, locale, favorites, recentIds, trackRecentTools, keepRecentFiles, sidebarCollapsed, showToast]);

  const resetAllLocalData = useCallback(() => {
    setFavorites([]);
    setRecentIds([]);
    setRecentFiles([]);
    setThemeModeState('dark');
    setLocaleState('en');
    setTrackRecentToolsState(true);
    setKeepRecentFilesState(true);
    setSidebarCollapsedState(false);
    void idbClearRecentFiles();
    try {
      [LS_THEME, LS_LOCALE, LS_FAVS, LS_RECENT, LS_TRACK_RECENT, LS_KEEP_FILES, LS_SIDEBAR].forEach((k) =>
        localStorage.removeItem(k)
      );
    } catch { /* ignore */ }
    showToast('All local data reset');
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(active?.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setMobileSidebarOpen(false);
      } else if (!typing && e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        toggleTheme();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleTheme]);

  const contextValue = useMemo<AppContextValue>(
    () => ({
      themeMode,
      resolvedTheme,
      setThemeMode,
      toggleTheme,
      locale,
      setLocale,
      localeLoading,
      t,
      phraseMap,
      localizeTool,
      isRtl,
      favorites,
      toggleFavorite,
      recentIds,
      recordRecent,
      trackRecentTools,
      setTrackRecentTools,
      keepRecentFiles,
      setKeepRecentFiles,
      recentFiles,
      addRecentFile,
      clearRecentFiles,
      clearRecentTools,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileSidebarOpen,
      setMobileSidebarOpen,
      cmdOpen,
      setCmdOpen,
      stagedFile,
      setStagedFile,
      consumeStagedFile,
      toast,
      showToast,
      exportLocalData,
      resetAllLocalData
    }),
    [
      themeMode,
      resolvedTheme,
      setThemeMode,
      toggleTheme,
      locale,
      setLocale,
      localeLoading,
      t,
      phraseMap,
      localizeTool,
      isRtl,
      favorites,
      toggleFavorite,
      recentIds,
      recordRecent,
      trackRecentTools,
      setTrackRecentTools,
      keepRecentFiles,
      setKeepRecentFiles,
      recentFiles,
      addRecentFile,
      clearRecentFiles,
      clearRecentTools,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileSidebarOpen,
      setMobileSidebarOpen,
      cmdOpen,
      setCmdOpen,
      stagedFile,
      setStagedFile,
      consumeStagedFile,
      toast,
      showToast,
      exportLocalData,
      resetAllLocalData
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
