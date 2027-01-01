import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Download, Pause, Play, RotateCcw } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, formatBytes, stripExtension } from '../../utils/fileHelpers';

type CropPreset = 'original' | '1:1' | '9:16' | '4:5' | '16:9' | '4:3';
type QualityPreset = 'high' | 'medium' | 'small';

const CROP_OPTIONS: { id: CropPreset; label: string; ratio: number | null }[] = [
  { id: 'original', label: 'Original', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 }
];

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00.00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec - Math.floor(sec)) * 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function pickSupportedVideoMime(includeAudio: boolean): { mime: string; ext: string } {
  const candidates = includeAudio
    ? [
        { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
        { mime: 'video/mp4', ext: 'mp4' },
        { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
        { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
        { mime: 'video/webm', ext: 'webm' }
      ]
    : [
        { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
        { mime: 'video/mp4', ext: 'mp4' },
        { mime: 'video/webm;codecs=vp9', ext: 'webm' },
        { mime: 'video/webm;codecs=vp8', ext: 'webm' },
        { mime: 'video/webm', ext: 'webm' }
      ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return { mime: 'video/webm', ext: 'webm' };
}

export function VideoEditorStudio({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Trim
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  // Crop
  const [cropPreset, setCropPreset] = useState<CropPreset>(tool.id === 'video-crop' ? '1:1' : 'original');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);

  // Rotate & Speed
  const [rotate, setRotate] = useState<0 | 90 | 180 | 270>(tool.id === 'video-rotate' ? 90 : 0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [speed, setSpeed] = useState(tool.id === 'video-speed' ? 1.5 : 1);

  // Output
  const [scalePct, setScalePct] = useState(tool.id === 'video-resize' ? 50 : tool.id === 'video-compress' ? 75 : 100);
  const [quality, setQuality] = useState<QualityPreset>(tool.id === 'video-compress' ? 'small' : 'high');
  const [fps, setFps] = useState<24 | 30 | 60>(tool.id === 'video-to-gif' ? 24 : 30);
  const [removeAudio, setRemoveAudio] = useState(tool.id === 'mute-video' || tool.id === 'video-to-gif');

  // Export state
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [lastOutput, setLastOutput] = useState<{ blob: Blob; filename: string } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadVideo = (f: File) => {
    setFile(f);
    setError('');
    setLastOutput(null);
    setProgress(0);
    setPlaying(false);
    setUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('video/')) loadVideo(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  // Compute exact rotated & cropped dimensions
  const geometry = useMemo(() => {
    if (!natW || !natH) {
      return { rotW: 0, rotH: 0, cropW: 0, cropH: 0, cropX: 0, cropY: 0, outW: 0, outH: 0 };
    }
    const swapped = rotate === 90 || rotate === 270;
    const rotW = swapped ? natH : natW;
    const rotH = swapped ? natW : natH;
    const ratio = CROP_OPTIONS.find((c) => c.id === cropPreset)?.ratio ?? null;
    let cropW = rotW;
    let cropH = rotH;
    if (ratio) {
      if (rotW / rotH > ratio) {
        cropW = Math.round(rotH * ratio);
        cropH = rotH;
      } else {
        cropW = rotW;
        cropH = Math.round(rotW / ratio);
      }
    }
    const maxOffsetX = Math.max(0, rotW - cropW);
    const maxOffsetY = Math.max(0, rotH - cropH);
    const cropX = Math.round((maxOffsetX * posX) / 100);
    const cropY = Math.round((maxOffsetY * posY) / 100);
    const s = scalePct / 100;
    const outW = Math.max(2, Math.round((cropW * s) / 2) * 2);
    const outH = Math.max(2, Math.round((cropH * s) / 2) * 2);
    return { rotW, rotH, cropW, cropH, cropX, cropY, outW, outH };
  }, [natW, natH, rotate, cropPreset, posX, posY, scalePct]);

  // Draw live cropped/rotated preview onto canvas while video plays or settings change
  useEffect(() => {
    const v = videoRef.current;
    const c = previewCanvasRef.current;
    if (!v || !c || !geometry.outW || !geometry.outH) return;

    const maxPrevW = 720;
    const prevScale = Math.min(1, maxPrevW / geometry.cropW);
    const pw = Math.max(2, Math.round(geometry.cropW * prevScale));
    const ph = Math.max(2, Math.round(geometry.cropH * prevScale));
    if (c.width !== pw || c.height !== ph) {
      c.width = pw;
      c.height = ph;
    }

    const temp = document.createElement('canvas');
    temp.width = geometry.rotW;
    temp.height = geometry.rotH;
    const tctx = temp.getContext('2d')!;
    const ctx = c.getContext('2d')!;

    let raf = 0;
    const drawFrame = () => {
      if (v.readyState >= 2) {
        tctx.save();
        tctx.clearRect(0, 0, temp.width, temp.height);
        tctx.translate(temp.width / 2, temp.height / 2);
        tctx.rotate((rotate * Math.PI) / 180);
        tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        tctx.drawImage(v, -natW / 2, -natH / 2, natW, natH);
        tctx.restore();

        ctx.clearRect(0, 0, pw, ph);
        ctx.drawImage(temp, geometry.cropX, geometry.cropY, geometry.cropW, geometry.cropH, 0, 0, pw, ph);
      }
      if (!v.paused && !v.ended) {
        if (trimEnd > trimStart && v.currentTime >= trimEnd) {
          v.currentTime = trimStart;
        }
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const onPlay = () => {
      setPlaying(true);
      if (v.currentTime < trimStart || v.currentTime >= trimEnd) v.currentTime = trimStart;
      v.playbackRate = speed;
      raf = requestAnimationFrame(drawFrame);
    };
    const onPause = () => {
      setPlaying(false);
      drawFrame();
    };
    const onSeeked = () => drawFrame();

    v.playbackRate = speed;
    drawFrame();

    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('seeked', onSeeked);
    v.addEventListener('loadeddata', onSeeked);
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('seeked', onSeeked);
      v.removeEventListener('loadeddata', onSeeked);
    };
  }, [geometry, rotate, flipH, flipV, natW, natH, speed, trimStart, trimEnd]);

  const togglePlay = async () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      if (v.currentTime < trimStart || v.currentTime >= trimEnd) v.currentTime = trimStart;
      v.playbackRate = speed;
      v.muted = removeAudio;
      await v.play();
    } else {
      v.pause();
    }
  };

  const captureCurrentFrame = () => {
    const c = previewCanvasRef.current;
    if (!c || !file) return;
    c.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `${stripExtension(file.name)}-frame.png`);
      showToast('Saved cropped video frame as PNG');
    }, 'image/png');
  };

  const resetAll = () => {
    setTrimStart(0);
    setTrimEnd(duration);
    setCropPreset('original');
    setPosX(50);
    setPosY(50);
    setRotate(0);
    setFlipH(false);
    setFlipV(false);
    setSpeed(1);
    setScalePct(100);
    setQuality('high');
    setFps(30);
    setRemoveAudio(false);
    showToast('Reset video adjustments');
  };

  const exportVideo = async () => {
    if (!file || !url || !geometry.outW || !geometry.outH) return;
    setExporting(true);
    setError('');
    setProgress(0);
    setLastOutput(null);

    const startT = Math.max(0, Math.min(trimStart, duration));
    const endT = Math.max(startT + 0.1, Math.min(trimEnd || duration, duration));
    const clipDuration = endT - startT;

    // Create a clean offscreen video element so playback never fights preview UI
    const offVideo = document.createElement('video');
    offVideo.src = url;
    offVideo.playsInline = true;
    offVideo.preload = 'auto';
    offVideo.crossOrigin = 'anonymous';

    let audioCtx: AudioContext | null = null;
    try {
      await new Promise<void>((res, rej) => {
        offVideo.onloadedmetadata = () => res();
        offVideo.onerror = () => rej(new Error('Could not decode video stream in this browser.'));
      });

      const temp = document.createElement('canvas');
      temp.width = geometry.rotW;
      temp.height = geometry.rotH;
      const tctx = temp.getContext('2d')!;

      const outCanvas = document.createElement('canvas');
      outCanvas.width = geometry.outW;
      outCanvas.height = geometry.outH;
      const octx = outCanvas.getContext('2d')!;

      const canvasStream = outCanvas.captureStream(fps);
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      if (!removeAudio) {
        try {
          audioCtx = new AudioContext();
          const srcNode = audioCtx.createMediaElementSource(offVideo);
          const destNode = audioCtx.createMediaStreamDestination();
          srcNode.connect(destNode);
          destNode.stream.getAudioTracks().forEach((t) => tracks.push(t));
          offVideo.muted = false;
        } catch {
          offVideo.muted = true;
        }
      } else {
        offVideo.muted = true;
      }

      const combinedStream = new MediaStream(tracks);
      const { mime, ext } = pickSupportedVideoMime(!removeAudio);
      const bps = quality === 'high' ? 6_000_000 : quality === 'medium' ? 2_500_000 : 1_000_000;

      const chunks: Blob[] = [];
      const mr = new MediaRecorder(combinedStream, { mimeType: mime, videoBitsPerSecond: bps });
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const recordedPromise = new Promise<Blob>((res) => {
        mr.onstop = () => res(new Blob(chunks, { type: mime.split(';')[0] }));
      });

      // Seek to trimStart before recording
      await new Promise<void>((res) => {
        const onSeek = () => { offVideo.removeEventListener('seeked', onSeek); res(); };
        offVideo.addEventListener('seeked', onSeek);
        offVideo.currentTime = startT;
      });

      offVideo.playbackRate = speed;
      mr.start(250);
      await offVideo.play();

      await new Promise<void>((res) => {
        let stopped = false;
        const finish = () => {
          if (stopped) return;
          stopped = true;
          offVideo.pause();
          if (mr.state !== 'inactive') mr.stop();
          res();
        };
        const step = () => {
          if (stopped) return;
          tctx.save();
          tctx.clearRect(0, 0, temp.width, temp.height);
          tctx.translate(temp.width / 2, temp.height / 2);
          tctx.rotate((rotate * Math.PI) / 180);
          tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          tctx.drawImage(offVideo, -natW / 2, -natH / 2, natW, natH);
          tctx.restore();

          octx.clearRect(0, 0, outCanvas.width, outCanvas.height);
          octx.drawImage(
            temp,
            geometry.cropX,
            geometry.cropY,
            geometry.cropW,
            geometry.cropH,
            0,
            0,
            outCanvas.width,
            outCanvas.height
          );

          const pct = Math.min(100, Math.max(0, Math.round(((offVideo.currentTime - startT) / Math.max(0.05, clipDuration)) * 100)));
          setProgress(pct);

          if (offVideo.ended || offVideo.currentTime >= endT) {
            setProgress(100);
            finish();
            return;
          }
          requestAnimationFrame(step);
        };
        offVideo.addEventListener('ended', finish, { once: true });
        requestAnimationFrame(step);
      });

      const blob = await recordedPromise;
      const filename = `${stripExtension(file.name)}-${tool.id}.${ext}`;
      setLastOutput({ blob, filename });
      downloadBlob(blob, filename);
      showToast(`Exported ${geometry.outW}×${geometry.outH} ${ext.toUpperCase()} (${formatBytes(blob.size)})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video export failed in this browser.');
    } finally {
      offVideo.pause();
      offVideo.src = '';
      if (audioCtx) void audioCtx.close();
      setExporting(false);
    }
  };

  const trimmedLen = Math.max(0, (trimEnd || duration) - trimStart);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="video/*"
        label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop an MP4, WebM, or MOV video for ${tool.name}`}
        sublabel="Trim · Crop (1:1, 9:16, 4:5, 16:9, 4:3) · Rotate · Flip · Speed · Resize · Compress · Mute — 100% browser-local"
        onFiles={(l) => l[0] && loadVideo(l[0])}
      />

      {error && <div className="sxi-alert is-error">{error}</div>}

      {url && (
        <>
          {/* Hidden master video source driving live cropped canvas */}
          <video
            ref={videoRef}
            src={url}
            playsInline
            muted={removeAudio}
            style={{ display: 'none' }}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setNatW(v.videoWidth);
              setNatH(v.videoHeight);
              setDuration(v.duration || 0);
              setTrimStart(0);
              setTrimEnd(v.duration || 0);
            }}
          />

          <div className="video-studio-grid">
            {/* LEFT: LIVE CROPPED & TRANSFORMED PREVIEW */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', minWidth: 0 }}>
              <div
                className="panel-box"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#050507',
                  minHeight: 320,
                  padding: '0.75rem'
                }}
              >
                <canvas
                  ref={previewCanvasRef}
                  style={{
                    maxWidth: '100%',
                    maxHeight: 460,
                    border: '1px solid var(--border-strong)',
                    background: '#000'
                  }}
                />
              </div>

              <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div className="toolbar-between">
                  <div className="toolbar-row">
                    <button type="button" className="btn btn-primary btn-sm" onClick={togglePlay}>
                      {playing ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Play Preview</>}
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={captureCurrentFrame}>
                      <Camera size={13} /> Frame PNG
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>
                  <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {natW}×{natH} → <strong style={{ color: 'var(--text-main)' }}>{geometry.outW}×{geometry.outH}</strong> · {fmtTime(trimmedLen)}
                  </span>
                </div>

                {/* Scrubber */}
                {duration > 0 && (
                  <input
                    type="range"
                    className="sxi-range"
                    min={0}
                    max={duration}
                    step={0.05}
                    defaultValue={0}
                    onChange={(e) => {
                      if (videoRef.current) videoRef.current.currentTime = Number(e.target.value);
                    }}
                  />
                )}
              </div>

              {/* Metadata table (highlighted for Video Inspector, useful for all) */}
              <div className="stat-strip">
                <div className="stat-cell"><div className="stat-cell-label">Source</div><div className="stat-cell-value">{natW}×{natH}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">Output</div><div className="stat-cell-value">{geometry.outW}×{geometry.outH}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">Duration</div><div className="stat-cell-value">{fmtTime(trimmedLen / speed)}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">File Size</div><div className="stat-cell-value">{file ? formatBytes(file.size) : '—'}</div></div>
              </div>

              {exporting && (
                <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div className="field-label">
                    <span>Rendering video locally in browser…</span>
                    <span>{progress}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-subtle)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-blue)', transition: 'width 0.15s linear' }} />
                  </div>
                </div>
              )}

              {lastOutput && !exporting && (
                <div className="sxi-alert is-ok toolbar-between">
                  <span>Ready: {lastOutput.filename} ({formatBytes(lastOutput.blob.size)})</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => downloadBlob(lastOutput.blob, lastOutput.filename)}
                  >
                    <Download size={13} /> Download Again
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT: FULL CONTROLS PANEL (TRIM · CROP · ROTATE & SPEED · OUTPUT) */}
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* TRIM */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                <div className="field-label" style={{ color: 'var(--text-main)' }}>Trim</div>
                <div className="field-group">
                  <label className="field-label"><span>Start</span><span>{fmtTime(trimStart)}</span></label>
                  <input
                    type="range"
                    className="sxi-range"
                    min={0}
                    max={Math.max(0.1, duration)}
                    step={0.05}
                    value={trimStart}
                    onChange={(e) => {
                      const v = Math.min(Number(e.target.value), Math.max(0, trimEnd - 0.1));
                      setTrimStart(v);
                      if (videoRef.current) videoRef.current.currentTime = v;
                    }}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label"><span>End</span><span>{fmtTime(trimEnd)}</span></label>
                  <input
                    type="range"
                    className="sxi-range"
                    min={0}
                    max={Math.max(0.1, duration)}
                    step={0.05}
                    value={trimEnd}
                    onChange={(e) => {
                      const v = Math.max(Number(e.target.value), Math.min(duration, trimStart + 0.1));
                      setTrimEnd(v);
                      if (videoRef.current) videoRef.current.currentTime = v;
                    }}
                  />
                </div>
              </div>

              {/* CROP */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                <div className="field-label" style={{ color: 'var(--text-main)' }}>Crop</div>
                <div className="toolbar-row">
                  {CROP_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`tab-btn ${cropPreset === c.id ? 'is-active' : ''}`}
                      onClick={() => setCropPreset(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <div className="field-group">
                  <label className="field-label"><span>Horizontal position</span><span>{posX}%</span></label>
                  <input type="range" className="sxi-range" min={0} max={100} value={posX} onChange={(e) => setPosX(Number(e.target.value))} />
                </div>
                <div className="field-group">
                  <label className="field-label"><span>Vertical position</span><span>{posY}%</span></label>
                  <input type="range" className="sxi-range" min={0} max={100} value={posY} onChange={(e) => setPosY(Number(e.target.value))} />
                </div>
              </div>

              {/* ROTATE & SPEED */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                <div className="field-label" style={{ color: 'var(--text-main)' }}>Rotate &amp; Speed</div>
                <div className="field-group">
                  <label className="field-label">Rotate</label>
                  <div className="toolbar-row">
                    {([
                      [0, '0°'],
                      [90, '90° ↻'],
                      [180, '180°'],
                      [270, '90° ↺']
                    ] as const).map(([deg, lbl]) => (
                      <button
                        key={deg}
                        type="button"
                        className={`tab-btn ${rotate === deg ? 'is-active' : ''}`}
                        onClick={() => setRotate(deg)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="toolbar-row" style={{ gap: '1.1rem' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                    <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} /> Flip horizontal
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                    <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} /> Flip vertical
                  </label>
                </div>
                <div className="field-group">
                  <label className="field-label"><span>Speed</span><span>{speed}×</span></label>
                  <input type="range" className="sxi-range" min={0.25} max={4} step={0.25} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
                </div>
              </div>

              {/* OUTPUT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div className="field-label" style={{ color: 'var(--text-main)' }}>Output</div>
                <div className="field-group">
                  <label className="field-label"><span>Size</span><span>{scalePct}% · {geometry.outW}×{geometry.outH}</span></label>
                  <input type="range" className="sxi-range" min={25} max={100} step={5} value={scalePct} onChange={(e) => setScalePct(Number(e.target.value))} />
                </div>
                <div className="field-group">
                  <label className="field-label">Quality</label>
                  <div className="toolbar-row">
                    {([
                      ['high', 'High'],
                      ['medium', 'Medium'],
                      ['small', 'Small file']
                    ] as const).map(([q, lbl]) => (
                      <button key={q} type="button" className={`tab-btn ${quality === q ? 'is-active' : ''}`} onClick={() => setQuality(q)}>
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field-group">
                  <label className="field-label">Frame rate</label>
                  <div className="toolbar-row">
                    {([24, 30, 60] as const).map((r) => (
                      <button key={r} type="button" className={`tab-btn ${fps === r ? 'is-active' : ''}`} onClick={() => setFps(r)}>
                        {r} fps
                      </button>
                    ))}
                  </div>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                  <input type="checkbox" checked={removeAudio} onChange={(e) => setRemoveAudio(e.target.checked)} /> Remove audio
                </label>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '0.25rem' }}
                  disabled={exporting || !geometry.outW}
                  onClick={exportVideo}
                >
                  <Download size={14} /> {exporting ? `Exporting… ${progress}%` : 'Export & Download Video'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
