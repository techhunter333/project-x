import { useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, formatBytes, stripExtension } from '../../utils/fileHelpers';

function encodeWavBuf(buffer: AudioBuffer): Blob {
  const ch = buffer.numberOfChannels, sr = buffer.sampleRate, len = buffer.length;
  const dataSize = len * ch * 2;
  const ab = new ArrayBuffer(44 + dataSize);
  const v = new DataView(ab);
  const ws = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataSize, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true);
  v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, dataSize, true);
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

// 1. AUDIO JOINER + REMOVE SILENCE + EXTRACT AUDIO FROM VIDEO
export function AudioJoinExtractStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [gapMs, setGapMs] = useState(250);
  const [threshold, setThreshold] = useState(0.02);
  const [busy, setBusy] = useState(false);

  const isJoiner = tool.id === 'audio-joiner';
  const isSilence = tool.id === 'remove-silence';

  const run = async () => {
    if (!files.length) return;
    setBusy(true);
    try {
      const ac = new AudioContext();
      if (isJoiner) {
        const bufs = await Promise.all(files.map(async (f) => ac.decodeAudioData(await f.arrayBuffer())));
        const sr = bufs[0].sampleRate;
        const ch = Math.max(...bufs.map((b) => b.numberOfChannels));
        const gapSamples = Math.floor((gapMs / 1000) * sr);
        const totalLen = bufs.reduce((s, b) => s + b.length, 0) + gapSamples * Math.max(0, bufs.length - 1);
        const out = ac.createBuffer(ch, totalLen, sr);
        let cursor = 0;
        bufs.forEach((b) => {
          for (let c = 0; c < ch; c++) {
            const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1));
            out.getChannelData(c).set(src, cursor);
          }
          cursor += b.length + gapSamples;
        });
        downloadBlob(encodeWavBuf(out), 'projectx-joined-audio.wav');
        showToast(`Joined ${bufs.length} audio tracks into WAV`);
      } else {
        const decoded = await ac.decodeAudioData(await files[0].arrayBuffer());
        if (isSilence) {
          const ch0 = decoded.getChannelData(0);
          let first = 0, last = decoded.length - 1;
          while (first < last && Math.abs(ch0[first]) < threshold) first++;
          while (last > first && Math.abs(ch0[last]) < threshold) last--;
          const len = Math.max(1, last - first + 1);
          const out = ac.createBuffer(decoded.numberOfChannels, len, decoded.sampleRate);
          for (let c = 0; c < decoded.numberOfChannels; c++) {
            out.getChannelData(c).set(decoded.getChannelData(c).subarray(first, last + 1));
          }
          downloadBlob(encodeWavBuf(out), `${stripExtension(files[0].name)}-trimmed-silence.wav`);
          showToast('Trimmed leading & trailing silence');
        } else {
          downloadBlob(encodeWavBuf(decoded), `${stripExtension(files[0].name)}-audio.wav`);
          showToast('Extracted WAV audio track locally');
        }
      }
      await ac.close();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Audio decode failed for this container');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop
        accept={tool.id === 'extract-audio' ? 'video/*,audio/*' : 'audio/*'}
        multiple={isJoiner}
        label={isJoiner ? 'Drop 2 or more audio files to merge sequentially' : tool.id === 'extract-audio' ? 'Drop a video file to extract its soundtrack as WAV' : 'Drop an audio file to strip silence'}
        onFiles={(added) => setFiles((p) => (isJoiner ? [...p, ...added] : [added[0]]))}
      />
      {isJoiner && (
        <div className="field-group">
          <label className="field-label"><span>Gap Between Tracks</span><span>{gapMs} ms</span></label>
          <input type="range" className="sxi-range" min={0} max={2000} step={50} value={gapMs} onChange={(e) => setGapMs(Number(e.target.value))} />
        </div>
      )}
      {isSilence && (
        <div className="field-group">
          <label className="field-label"><span>Silence Amplitude Threshold</span><span>{threshold.toFixed(3)}</span></label>
          <input type="range" className="sxi-range" min={0.005} max={0.12} step={0.005} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
        </div>
      )}
      {files.length > 0 && (
        <>
          <div className="file-list">
            {files.map((f, i) => (
              <div key={i} className="file-row">
                <span className="file-row-name">{f.name}</span>
                <div className="toolbar-row">
                  <span className="file-row-meta">{formatBytes(f.size)}</span>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={run}>
              <Download size={14} /> {busy ? 'Processing…' : isJoiner ? `Join ${files.length} Files to WAV` : 'Export WAV'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. VIDEO THUMBNAILS GRID + VIDEO SPEED / ROTATE / MUTE / TRIM RE-ENCODER
export function VideoTransformStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [speed, setSpeed] = useState(tool.id === 'video-speed' ? 1.5 : 1);
  const [rot, setRot] = useState(tool.id === 'video-rotate' ? 90 : 0);
  const [muted, setMuted] = useState(tool.id === 'mute-video');
  const [gridUrl, setGridUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const load = (f: File) => {
    setFile(f);
    setGridUrl('');
    setUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(f); });
  };

  const generateThumbnailGrid = async () => {
    const v = videoRef.current;
    if (!v || !v.duration || !v.videoWidth) return;
    setBusy(true);
    try {
      const cols = 3, rows = 3, count = cols * rows;
      const tw = 320, th = Math.round((v.videoHeight / v.videoWidth) * tw);
      const canvas = document.createElement('canvas');
      canvas.width = cols * tw; canvas.height = rows * th;
      const ctx = canvas.getContext('2d')!;
      for (let i = 0; i < count; i++) {
        const targetTime = (v.duration / (count + 1)) * (i + 1);
        await new Promise<void>((res) => {
          const onSeek = () => { v.removeEventListener('seeked', onSeek); res(); };
          v.addEventListener('seeked', onSeek);
          v.currentTime = targetTime;
        });
        ctx.drawImage(v, (i % cols) * tw, Math.floor(i / cols) * th, tw, th);
      }
      setGridUrl(canvas.toDataURL('image/png'));
      showToast('Generated 3×3 video thumbnail sheet');
    } finally {
      setBusy(false);
    }
  };

  const exportTransformedWebm = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth || !file) return;
    setBusy(true);
    try {
      const swap = rot % 180 !== 0;
      const cw = swap ? v.videoHeight : v.videoWidth;
      const ch = swap ? v.videoWidth : v.videoHeight;
      const canvas = document.createElement('canvas');
      canvas.width = cw; canvas.height = ch;
      const ctx = canvas.getContext('2d')!;
      const stream = canvas.captureStream(30);
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<Blob>((res) => { mr.onstop = () => res(new Blob(chunks, { type: 'video/webm' })); });

      v.currentTime = 0;
      v.playbackRate = speed;
      v.muted = true;
      mr.start();
      await v.play();

      const drawLoop = () => {
        if (v.paused || v.ended) return;
        ctx.save();
        ctx.clearRect(0, 0, cw, ch);
        ctx.translate(cw / 2, ch / 2);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.drawImage(v, -v.videoWidth / 2, -v.videoHeight / 2);
        ctx.restore();
        requestAnimationFrame(drawLoop);
      };
      drawLoop();

      await new Promise<void>((res) => {
        const stop = () => { v.removeEventListener('ended', stop); res(); };
        v.addEventListener('ended', stop);
        window.setTimeout(stop, Math.min(30000, ((v.duration / speed) * 1000) + 500));
      });
      mr.stop();
      const blob = await done;
      downloadBlob(blob, `${stripExtension(file.name)}-${tool.id}.webm`);
      showToast('Exported processed WebM clip');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="video/*" label={file ? file.name : `Drop a video for ${tool.name}`} onFiles={(l) => l[0] && load(l[0])} />
      {url && (
        <>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <video ref={videoRef} src={url} controls muted={muted} style={{ maxWidth: '100%', maxHeight: 340, transform: `rotate(${rot}deg)` }} />
          </div>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label"><span>Playback Speed</span><span>{speed.toFixed(2)}×</span></label>
              <input type="range" className="sxi-range" min={0.5} max={2.5} step={0.25} value={speed} onChange={(e) => { const s = Number(e.target.value); setSpeed(s); if (videoRef.current) videoRef.current.playbackRate = s; }} />
            </div>
            <div className="field-group">
              <label className="field-label">Rotation</label>
              <select className="sxi-select" value={rot} onChange={(e) => setRot(Number(e.target.value))}>
                <option value={0}>0° (Original)</option>
                <option value={90}>90° Clockwise</option>
                <option value={180}>180°</option>
                <option value={270}>270°</option>
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
              <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} /> Mute / Strip Audio
            </label>
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={exportTransformedWebm}>
              <Download size={14} /> {busy ? 'Encoding WebM…' : 'Export Processed WebM'}
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={generateThumbnailGrid}>
              Generate 3×3 Thumbnail Sheet
            </button>
          </div>
          {gridUrl && (
            <div className="panel-box" style={{ textAlign: 'center' }}>
              <img src={gridUrl} alt="Video thumbnails" style={{ maxWidth: '100%', border: '1px solid var(--border)' }} />
              <div style={{ marginTop: '0.6rem' }}>
                <a href={gridUrl} download="video-thumbnails.png" className="btn btn-primary btn-sm"><Download size={12} /> Save Thumbnail Grid PNG</a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
