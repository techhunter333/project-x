import { lazy } from 'react';
import type { RawToolEntry } from '../registry/tools';

const PdfEngine = lazy(() => import('./engines/PdfEngine').then((m) => ({ default: m.PdfEngine })));
const ImageEngine = lazy(() => import('./engines/ImageEngine').then((m) => ({ default: m.ImageEngine })));
const DataDevEngine = lazy(() => import('./engines/DataDevEngine').then((m) => ({ default: m.DataDevEngine })));
const TextEngine = lazy(() => import('./engines/TextEngine').then((m) => ({ default: m.TextEngine })));
const DesignEngine = lazy(() => import('./engines/DesignEngine').then((m) => ({ default: m.DesignEngine })));
const FilesSecurityEngine = lazy(() => import('./engines/FilesSecurityEngine').then((m) => ({ default: m.FilesSecurityEngine })));
const UtilitiesBusinessEngine = lazy(() => import('./engines/UtilitiesBusinessEngine').then((m) => ({ default: m.UtilitiesBusinessEngine })));
const MediaEngine = lazy(() => import('./engines/MediaEngine').then((m) => ({ default: m.MediaEngine })));

export function ToolEngineRouter({ tool }: { tool: RawToolEntry }) {
  const e = tool.engine;
  if (e.startsWith('pdf-')) return <PdfEngine tool={tool} />;
  if (e.startsWith('image-')) return <ImageEngine tool={tool} />;
  if (e.startsWith('data-') || e.startsWith('dev-')) return <DataDevEngine tool={tool} />;
  if (e.startsWith('text-')) return <TextEngine tool={tool} />;
  if (e.startsWith('design-')) return <DesignEngine tool={tool} />;
  if (e.startsWith('files-') || e.startsWith('sec-')) return <FilesSecurityEngine tool={tool} />;
  if (e.startsWith('biz-') || e.startsWith('util-')) return <UtilitiesBusinessEngine tool={tool} />;
  return <MediaEngine tool={tool} />;
}
