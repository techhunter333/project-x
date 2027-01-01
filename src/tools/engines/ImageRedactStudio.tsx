import { useEffect, useRef, useState } from 'react';
import { Download, Undo2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, loadImageElement, readFileAsDataURL, stripExtension } from '../../utils/fileHelpers';

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pixelate' | 'black' | 'blur';
}

// INTERACTIVE DRAG-TO-REDACT / PIXELATE / BLUR / WATERMARK COVER TOOL
export function ImageRedactStudio({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [kind, setKind] = useState<'pixelate' | 'black' | 'blur'>(
    tool.id === 'image-pixelate' ? 'pixelate' : tool.id === 'image-watermark-remover' ? 'blur' : 'black'
  );
  const [boxes, setBoxes] = useState<RectBox[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCur, setDragCur] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const load = async (f: File) => {
    setFile(f);
    setBoxes([]);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void load(staged);
  }, [consumeStagedFile]);

  const redraw = async (list: RectBox[], preview?: { x: number; y: number; w: number; h: number } | null) => {
    if (!srcUrl || !canvasRef.current) return;
    const img = await loadImageElement(srcUrl);
    const canvas = canvasRef.current;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);

    for (const b of list) {
      const rx = Math.round(Math.min(b.x, b.x + b.w));
      const ry = Math.round(Math.min(b.y, b.y + b.h));
      const rw = Math.max(4, Math.round(Math.abs(b.w)));
      const rh = Math.max(4, Math.round(Math.abs(b.h)));

      if (b.kind === 'black') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(rx, ry, rw, rh);
      } else if (b.kind === 'blur') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        ctx.filter = 'blur(16px)';
        ctx.drawImage(img, 0, 0);
        ctx.restore();
      } else {
        const block = Math.max(8, Math.round(Math.min(rw, rh) / 8));
        const sw = Math.max(1, Math.floor(rw / block));
        const sh = Math.max(1, Math.floor(rh / block));
        const tmp = document.createElement('canvas');
        tmp.width = sw; tmp.height = sh;
        tmp.getContext('2d')!.drawImage(canvas, rx, ry, rw, rh, 0, 0, sw, sh);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, sw, sh, rx, ry, rw, rh);
        ctx.restore();
      }
    }

    if (preview) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(2, canvas.width / 350);
      ctx.strokeRect(preview.x, preview.y, preview.w, preview.h);
    }
  };

  useEffect(() => {
    void redraw(boxes, dragStart && dragCur ? { x: dragStart.x, y: dragStart.y, w: dragCur.x - dragStart.x, h: dragCur.y - dragStart.y } : null);
  }, [srcUrl, boxes, dragStart, dragCur]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
      y: ((e.clientY - r.top) / r.height) * e.currentTarget.height
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : `Drop an image, then drag boxes over areas to ${kind}`} onFiles={(l) => l[0] && void load(l[0])} />
      {srcUrl && (
        <>
          <div className="toolbar-between">
            <div className="toolbar-row">
              {(['pixelate', 'blur', 'black'] as const).map((k) => (
                <button key={k} type="button" className={`tab-btn ${kind === k ? 'is-active' : ''}`} onClick={() => setKind(k)}>
                  {k === 'black' ? 'Black Redact' : k === 'blur' ? 'Blur Region' : 'Pixelate Region'}
                </button>
              ))}
              <button type="button" className="btn btn-ghost btn-sm" disabled={!boxes.length} onClick={() => setBoxes((p) => p.slice(0, -1))}>
                <Undo2 size={12} /> Undo ({boxes.length})
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => canvasRef.current?.toBlob((b) => { if (b && file) { downloadBlob(b, `${stripExtension(file.name)}-redacted.png`); showToast('Saved redacted PNG'); } })}
            >
              <Download size={13} /> Download PNG
            </button>
          </div>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <div className="field-label" style={{ marginBottom: '0.45rem', justifyContent: 'center' }}>
              Click &amp; drag rectangles on the image below to hide faces, text, or watermarks
            </div>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => { const pt = toCanvasCoords(e); setDragStart(pt); setDragCur(pt); }}
              onPointerMove={(e) => { if (dragStart) setDragCur(toCanvasCoords(e)); }}
              onPointerUp={() => {
                if (dragStart && dragCur && (Math.abs(dragCur.x - dragStart.x) > 4 || Math.abs(dragCur.y - dragStart.y) > 4)) {
                  setBoxes((p) => [...p, { x: dragStart.x, y: dragStart.y, w: dragCur.x - dragStart.x, h: dragCur.y - dragStart.y, kind }]);
                }
                setDragStart(null);
                setDragCur(null);
              }}
              style={{ maxWidth: '100%', maxHeight: 440, cursor: 'crosshair', touchAction: 'none', border: '1px solid var(--border)' }}
            />
          </div>
        </>
      )}
    </div>
  );
}
