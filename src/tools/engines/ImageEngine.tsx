import { useEffect, useRef, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import {
  copyToClipboard,
  downloadBlob,
  loadImageElement,
  readFileAsDataURL,
  stripExtension
} from '../../utils/fileHelpers';
import {
  ImageCompressTool,
  ImageConvertTool,
  ImageCropRotateTool,
  ImageExifTool,
  ImageFiltersTool,
  ImageGridSplitTool,
  ImagePaletteTool
} from '../ImageTools';
import {
  ImageBgRemover,
  ImageCombineEngine,
  ImageCompareEngine,
  ImageFaviconIcoEngine,
  ImagePixelShaderEngine,
  ImageShapeEngine
} from './ImageProcessors';
import { ImageRedactStudio } from './ImageRedactStudio';
import { AnimatedLoopMakerStudio, ImageResizerStudio, ProPhotoEditorStudio } from './ImageProStudios';
import { BatchImageTransformStudio, ColorBlindnessStudio, ImageViewerStudio } from './MissingProStudios';
import { PlaceholderGenTool } from '../DesignTools';

const SOCIAL_PRESETS: Record<string, { w: number; h: number; label: string }> = {
  'instagram-post-image': { w: 1080, h: 1080, label: 'Instagram Square 1080×1080' },
  'instagram-story-image': { w: 1080, h: 1920, label: 'Instagram Story 1080×1920' },
  'x-post-image': { w: 1200, h: 675, label: 'X / Twitter Post 1200×675' },
  'x-header-image': { w: 1500, h: 500, label: 'X / Twitter Header 1500×500' },
  'linkedin-post-image': { w: 1200, h: 627, label: 'LinkedIn Post 1200×627' },
  'linkedin-banner-image': { w: 1584, h: 396, label: 'LinkedIn Banner 1584×396' },
  'youtube-thumbnail-image': { w: 1280, h: 720, label: 'YouTube Thumbnail 1280×720' },
  'youtube-banner-image': { w: 2560, h: 1440, label: 'YouTube Banner 2560×1440' },
  'profile-picture-maker': { w: 800, h: 800, label: 'Profile Avatar 800×800' },
  'og-image-maker': { w: 1200, h: 630, label: 'Open Graph Card 1200×630' },
  'text-favicon': { w: 512, h: 512, label: 'Icon / Favicon 512×512' }
};

// SOCIAL / MOCKUP / MEME / CODE-TO-IMAGE / SCREENSHOT STUDIO
function ImageStudioSocial({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const preset = SOCIAL_PRESETS[tool.id] || { w: 1200, h: 675, label: tool.name };
  const [width, setWidth] = useState(preset.w);
  const [height, setHeight] = useState(preset.h);
  const [bg1, setBg1] = useState('#09090b');
  const [bg2, setBg2] = useState('#2563eb');
  const [topText, setTopText] = useState(tool.id === 'meme-generator' ? 'WHEN IT RUNS LOCALLY' : tool.id === 'code-to-image' ? 'const uploads = 0;\nconsole.log("Project X");' : preset.label);
  const [bottomText, setBottomText] = useState(tool.id === 'meme-generator' ? 'ZERO SERVER UPLOADS' : 'Built with Project X');
  const [frameStyle, setFrameStyle] = useState<'none' | 'macos' | 'browser' | 'phone'>(
    tool.id.includes('macos') ? 'macos' : tool.id.includes('browser') || tool.id.includes('screenshot') ? 'browser' : tool.id.includes('phone') ? 'phone' : 'none'
  );
  const [imgUrl, setImgUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) {
      readFileAsDataURL(staged).then(setImgUrl).catch(() => {});
    }
  }, [consumeStagedFile]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, bg1);
      grad.addColorStop(1, bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const pad = Math.round(Math.min(width, height) * 0.08);
      if (imgUrl) {
        const img = await loadImageElement(imgUrl);
        if (cancelled) return;
        const maxW = width - pad * 2;
        const maxH = height - pad * 2 - (frameStyle !== 'none' ? 36 : 0);
        const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
        const dw = img.naturalWidth * s;
        const dh = img.naturalHeight * s;
        const dx = (width - dw) / 2;
        const dy = (height - dh) / 2 + (frameStyle !== 'none' ? 16 : 0);

        if (frameStyle !== 'none') {
          ctx.fillStyle = '#141418';
          ctx.fillRect(dx - 8, dy - 34, dw + 16, dh + 42);
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(dx + 8, dy - 17, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(dx + 24, dy - 17, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(dx + 40, dy - 17, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        // Architectural frame + code/title card
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(pad + 28, pad + 28, 34, 4);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      const fontPx = Math.max(24, Math.round(Math.min(width, height) * 0.068));
      ctx.font = `700 ${fontPx}px ${tool.id === 'code-to-image' ? 'monospace' : 'Inter, sans-serif'}`;
      if (topText.trim()) {
        const lines = topText.split('\n');
        lines.forEach((ln, i) => {
          const y = imgUrl ? pad + fontPx + i * (fontPx * 1.2) : height * 0.46 + i * (fontPx * 1.25);
          ctx.strokeStyle = 'rgba(0,0,0,0.75)';
          ctx.lineWidth = Math.max(3, fontPx * 0.08);
          ctx.strokeText(ln, width / 2, y);
          ctx.fillText(ln, width / 2, y);
        });
      }
      if (bottomText.trim()) {
        ctx.font = `500 ${Math.round(fontPx * 0.52)}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fillText(bottomText, width / 2, height - pad * 0.7);
      }
    })();
    return () => { cancelled = true; };
  }, [width, height, bg1, bg2, topText, bottomText, frameStyle, imgUrl, tool.id]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={imgUrl ? 'Replace background / screenshot image' : 'Optional: drop an image or screenshot to frame/annotate'} onFiles={async (l) => l[0] && setImgUrl(await readFileAsDataURL(l[0]))} />
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Width (px)</label><input type="number" className="sxi-input mono" value={width} onChange={(e) => setWidth(Math.max(120, Number(e.target.value)))} /></div>
        <div className="field-group"><label className="field-label">Height (px)</label><input type="number" className="sxi-input mono" value={height} onChange={(e) => setHeight(Math.max(120, Number(e.target.value)))} /></div>
        <div className="field-group">
          <label className="field-label">Window Frame</label>
          <select className="sxi-select" value={frameStyle} onChange={(e) => setFrameStyle(e.target.value as typeof frameStyle)}>
            <option value="none">Clean / None</option>
            <option value="macos">macOS Window</option>
            <option value="browser">Browser Chrome</option>
            <option value="phone">Mobile Frame</option>
          </select>
        </div>
      </div>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Primary Text / Code / Top Caption</label><textarea className="sxi-textarea" style={{ minHeight: 72 }} value={topText} onChange={(e) => setTopText(e.target.value)} /></div>
        <div className="field-group">
          <label className="field-label">Bottom Caption &amp; Gradient</label>
          <input className="sxi-input" value={bottomText} onChange={(e) => setBottomText(e.target.value)} />
          <div className="toolbar-row" style={{ marginTop: '0.45rem' }}>
            <input type="color" value={bg1} onChange={(e) => setBg1(e.target.value)} style={{ width: 42, height: 32 }} />
            <input type="color" value={bg2} onChange={(e) => setBg2(e.target.value)} style={{ width: 42, height: 32 }} />
          </div>
        </div>
      </div>
      <div className="panel-box" style={{ textAlign: 'center' }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 380, border: '1px solid var(--border)' }} />
      </div>
      <div className="toolbar-row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            canvasRef.current?.toBlob((blob) => {
              if (blob) {
                downloadBlob(blob, `${tool.id}-${width}x${height}.png`);
                showToast(`Exported ${width}×${height} PNG`);
              }
            }, 'image/png');
          }}
        >
          <Download size={14} /> Download PNG ({width}×{height})
        </button>
      </div>
    </div>
  );
}

// IMAGE -> BASE64 / ASCII ART
function ImageEncodeEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [output, setOutput] = useState('');
  const [cols, setCols] = useState(76);

  const run = async (f: File, widthCols = cols) => {
    setFile(f);
    const dataUrl = await readFileAsDataURL(f);
    setPreviewUrl(dataUrl);
    if (tool.id === 'image-to-base64') {
      setOutput(dataUrl);
      return;
    }
    const img = await loadImageElement(dataUrl);
    const rows = Math.max(10, Math.round((img.naturalHeight / img.naturalWidth) * widthCols * 0.5));
    const canvas = document.createElement('canvas');
    canvas.width = widthCols;
    canvas.height = rows;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, widthCols, rows);
    const { data } = ctx.getImageData(0, 0, widthCols, rows);
    const ramp = '@%#*+=-:. ';
    let ascii = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < widthCols; x++) {
        const i = (y * widthCols + x) * 4;
        const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        ascii += ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))];
      }
      ascii += '\n';
    }
    setOutput(ascii);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void run(staged);
  }, [consumeStagedFile]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : `Drop an image for ${tool.name}`} onFiles={(l) => l[0] && void run(l[0])} />
      {previewUrl && (
        <div className="panel-box" style={{ textAlign: 'center' }}>
          <img src={previewUrl} alt="Source preview" style={{ maxWidth: '100%', maxHeight: 240, objectFit: 'contain', border: '1px solid var(--border)' }} />
        </div>
      )}
      {tool.id === 'image-to-ascii' && (
        <div className="field-group">
          <label className="field-label"><span>ASCII Columns</span><span>{cols}</span></label>
          <input type="range" className="sxi-range" min={32} max={140} value={cols} onChange={(e) => { const n = Number(e.target.value); setCols(n); if (file) void run(file, n); }} />
        </div>
      )}
      {output && (
        <>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied output'); }}>
              <Copy size={12} /> Copy {tool.id === 'image-to-ascii' ? 'ASCII Art' : 'Data URI'}
            </button>
          </div>
          <textarea className="sxi-textarea" style={{ minHeight: 280, fontSize: tool.id === 'image-to-ascii' ? '0.62rem' : '0.78rem', lineHeight: tool.id === 'image-to-ascii' ? 1.05 : 1.5 }} readOnly value={output} />
        </>
      )}
    </div>
  );
}

export function ImageEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (id === 'photo-editor') {
    return <ProPhotoEditorStudio />;
  }
  if (id === 'batch-crop' || id === 'batch-rotate' || id === 'batch-compress' || id === 'batch-images') {
    return <BatchImageTransformStudio tool={tool} />;
  }
  if (id === 'image-viewer') {
    return <ImageViewerStudio />;
  }
  if (id === 'image-color-blindness') {
    return <ColorBlindnessStudio />;
  }
  if (id === 'placeholder-image') {
    return <PlaceholderGenTool />;
  }
  if (id === 'image-resize' || id === 'batch-resize') {
    return <ImageResizerStudio tool={tool} />;
  }
  if (id === 'gif-maker' || id === 'gif-maker-media') {
    return <AnimatedLoopMakerStudio />;
  }
  if (id === 'remove-background' || id === 'remove-white-background' || id === 'green-screen-remover' || id === 'signature-extractor') {
    return <ImageBgRemover tool={tool} />;
  }
  if (id === 'image-compare') {
    return <ImageCompareEngine />;
  }
  if (id === 'image-combine' || id === 'screenshot-stitch-vertical' || id === 'screenshot-stitch-horizontal' || id === 'contact-sheet' || id === 'sprite-sheet-generator') {
    return <ImageCombineEngine tool={tool} />;
  }
  if (id === 'favicon-generator' || id === 'app-icon-generator' || id === 'image-to-ico') {
    return <ImageFaviconIcoEngine tool={tool} />;
  }
  if (id === 'image-redact' || id === 'image-pixelate' || id === 'image-watermark-remover') {
    return <ImageRedactStudio tool={tool} />;
  }
  if (id === 'circle-crop' || id === 'rounded-corners' || id === 'image-border') {
    return <ImageShapeEngine tool={tool} />;
  }
  if (
    id === 'grayscale-image' || id === 'sepia-filter' || id === 'invert-image' || id === 'duotone-generator' ||
    id === 'posterize-image' || id === 'threshold-image' || id === 'emboss-image' || id === 'edge-detection' ||
    id === 'photo-to-sketch' || id === 'halftone-generator' || id === 'vignette-effect' || id === 'film-grain' ||
    id === 'sharpen-image' || id === 'solarize-image' || id === 'image-color-blindness' || id === 'colorize-image' ||
    id === 'image-watermark'
  ) {
    return <ImagePixelShaderEngine tool={tool} />;
  }

  switch (tool.engine) {
    case 'image-compress':
      return <ImageCompressTool />;
    case 'image-convert': {
      const def = id.endsWith('-to-png') ? 'image/png' : id.endsWith('-to-jpg') ? 'image/jpeg' : 'image/webp';
      return <ImageConvertTool defaultTarget={def} />;
    }
    case 'image-transform':
      return <ImageCropRotateTool />;
    case 'image-filters':
      return <ImageFiltersTool />;
    case 'image-exif':
      return <ImageExifTool />;
    case 'image-palette':
      return <ImagePaletteTool />;
    case 'image-grid-stitch':
      return <ImageGridSplitTool />;
    case 'image-studio-social':
      return <ImageStudioSocial tool={tool} />;
    default:
      return <ImageEncodeEngine tool={tool} />;
  }
}

export { stripExtension };
