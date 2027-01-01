import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Play, Square } from 'lucide-react';
import { FileDrop } from '../components/FileDrop';
import { useApp } from '../context/AppContext';
import { downloadBlob, stripExtension } from '../utils/fileHelpers';

function encodeWav(buffer: AudioBuffer, startSec: number, endSec: number, gain: number): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const startOffset = Math.max(0, Math.floor(startSec * sampleRate));
  const endOffset = Math.min(buffer.length, Math.floor(endSec * sampleRate));
  const frameCount = Math.max(1, endOffset - startOffset);
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = frameCount * blockAlign;

  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);
  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < frameCount; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[startOffset + i] * gain));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

// 1. AUDIO WAVEFORM & TRIMMER
export function AudioStudioTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [gain, setGain] = useState(1);
  const waveRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const srcRef = useRef<AudioBufferSourceNode | null>(null);

  const loadAudio = async (f: File) => {
    setFile(f);
    const ac = new AudioContext();
    const decoded = await ac.decodeAudioData(await f.arrayBuffer());
    setAudioBuf(decoded);
    setStartSec(0);
    setEndSec(Number(decoded.duration.toFixed(2)));
    await ac.close();
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('audio/')) void loadAudio(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!audioBuf || !waveRef.current) return;
    const canvas = waveRef.current;
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const data = audioBuf.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / w));
    const startX = (startSec / audioBuf.duration) * w;
    const endX = (endSec / audioBuf.duration) * w;

    ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
    ctx.fillRect(startX, 0, Math.max(0, endX - startX), h);

    ctx.fillStyle = '#3b82f6';
    for (let x = 0; x < w; x++) {
      let min = 1, max = -1;
      for (let j = 0; j < step; j++) {
        const v = data[x * step + j] || 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const y1 = ((1 - max) / 2) * h;
      const y2 = ((1 - min) / 2) * h;
      ctx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
    }
  }, [audioBuf, startSec, endSec]);

  const stop = () => {
    try { srcRef.current?.stop(); } catch { /* ignore */ }
    srcRef.current = null;
  };

  const playTrimmed = () => {
    if (!audioBuf) return;
    stop();
    const ac = ctxRef.current || new AudioContext();
    ctxRef.current = ac;
    const src = ac.createBufferSource();
    const gn = ac.createGain();
    gn.gain.value = gain;
    src.buffer = audioBuf;
    src.connect(gn);
    gn.connect(ac.destination);
    src.start(0, startSec, Math.max(0.05, endSec - startSec));
    srcRef.current = src;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept="audio/*" label={file ? `${file.name} (${audioBuf ? `${audioBuf.duration.toFixed(2)}s · ${audioBuf.sampleRate}Hz` : 'decoding…'})` : 'Drop an MP3, WAV, OGG, or M4A audio file'} onFiles={(l) => l[0] && void loadAudio(l[0])} />
      {audioBuf && (
        <>
          <div className="panel-box">
            <canvas ref={waveRef} width={960} height={140} style={{ width: '100%', height: 140, display: 'block' }} />
          </div>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label"><span>Start</span><span>{startSec.toFixed(2)}s</span></label>
              <input type="range" className="sxi-range" min={0} max={Math.max(0, endSec - 0.1)} step={0.05} value={startSec} onChange={(e) => setStartSec(Number(e.target.value))} />
            </div>
            <div className="field-group">
              <label className="field-label"><span>End</span><span>{endSec.toFixed(2)}s</span></label>
              <input type="range" className="sxi-range" min={Math.min(audioBuf.duration, startSec + 0.1)} max={audioBuf.duration} step={0.05} value={endSec} onChange={(e) => setEndSec(Number(e.target.value))} />
            </div>
            <div className="field-group">
              <label className="field-label"><span>Gain</span><span>{Math.round(gain * 100)}%</span></label>
              <input type="range" className="sxi-range" min={0.1} max={2.5} step={0.05} value={gain} onChange={(e) => setGain(Number(e.target.value))} />
            </div>
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={playTrimmed}><Play size={13} /> Preview Selection</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={stop}><Square size={13} /> Stop</button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (file && audioBuf) {
                  const wav = encodeWav(audioBuf, startSec, endSec, gain);
                  downloadBlob(wav, `${stripExtension(file.name)}-trimmed.wav`);
                  showToast('Exported trimmed WAV');
                }
              }}
            >
              <Download size={13} /> Export Trimmed WAV
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. TONE & NOISE SYNTHESIZER
export function ToneSynthTool() {
  const [mode, setMode] = useState<'sine' | 'square' | 'sawtooth' | 'triangle' | 'white' | 'pink' | 'brown'>('sine');
  const [freq, setFreq] = useState(440);
  const [vol, setVol] = useState(0.2);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodeRef = useRef<AudioNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stop = () => {
    try {
      (nodeRef.current as OscillatorNode | AudioBufferSourceNode | null)?.stop?.();
    } catch { /* ignore */ }
    nodeRef.current?.disconnect();
    nodeRef.current = null;
    setPlaying(false);
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = vol;
    if (nodeRef.current && 'frequency' in nodeRef.current) {
      (nodeRef.current as OscillatorNode).frequency.value = freq;
    }
  }, [freq, vol]);

  const start = () => {
    stop();
    const ac = ctxRef.current || new AudioContext();
    ctxRef.current = ac;
    const gn = ac.createGain();
    gn.gain.value = vol;
    gn.connect(ac.destination);
    gainRef.current = gn;

    if (mode === 'white' || mode === 'pink' || mode === 'brown') {
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (mode === 'white') out[i] = w;
        else if (mode === 'pink') {
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.95 * b2 + w * 0.048;
          out[i] = (b0 + b1 + b2 + w * 0.18) * 1.4;
        } else {
          lastOut = (lastOut + 0.02 * w) / 1.02;
          out[i] = lastOut * 3.5;
        }
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gn);
      src.start();
      nodeRef.current = src;
    } else {
      const osc = ac.createOscillator();
      osc.type = mode;
      osc.frequency.value = freq;
      osc.connect(gn);
      osc.start();
      nodeRef.current = osc;
    }
    setPlaying(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="toolbar-row">
        {(['sine', 'square', 'sawtooth', 'triangle', 'white', 'pink', 'brown'] as const).map((m) => (
          <button key={m} type="button" className={`tab-btn ${mode === m ? 'is-active' : ''}`} onClick={() => { setMode(m); if (playing) stop(); }}>
            {m.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label"><span>Frequency</span><span>{freq} Hz</span></label>
          <input type="range" className="sxi-range" min={40} max={2000} value={freq} onChange={(e) => setFreq(Number(e.target.value))} disabled={mode === 'white' || mode === 'pink' || mode === 'brown'} />
        </div>
        <div className="field-group">
          <label className="field-label"><span>Output Volume</span><span>{Math.round(vol * 100)}%</span></label>
          <input type="range" className="sxi-range" min={0.01} max={0.8} step={0.01} value={vol} onChange={(e) => setVol(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-row">
        {!playing ? (
          <button type="button" className="btn btn-primary" onClick={start}><Play size={14} /> Start Oscillator</button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={stop}><Square size={14} /> Stop Audio</button>
        )}
      </div>
    </div>
  );
}

// 3. VIDEO FRAME EXTRACTOR
export function VideoFramesTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [meta, setMeta] = useState<{ w: number; h: number; dur: number } | null>(null);
  const [shots, setShots] = useState<{ time: number; dataUrl: string }[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const loadVideo = (f: File) => {
    setFile(f);
    setShots([]);
    setVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(f);
    });
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('video/')) loadVideo(staged);
  }, [consumeStagedFile]);

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext('2d')!.drawImage(v, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    setShots((prev) => [{ time: v.currentTime, dataUrl }, ...prev]);
    showToast(`Captured frame at ${v.currentTime.toFixed(2)}s`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept="video/*" label={file ? file.name : 'Drop an MP4, WebM, or MOV video to capture crisp frames'} onFiles={(l) => l[0] && loadVideo(l[0])} />
      {videoUrl && (
        <>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              style={{ maxWidth: '100%', maxHeight: 380, background: '#000' }}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setMeta({ w: v.videoWidth, h: v.videoHeight, dur: v.duration });
              }}
            />
          </div>
          <div className="toolbar-between">
            <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {meta ? `${meta.w}×${meta.h} · ${meta.dur.toFixed(2)}s` : 'Loading metadata…'}
            </div>
            <button type="button" className="btn btn-primary" onClick={captureFrame}>
              <Camera size={14} /> Capture Current Frame (PNG)
            </button>
          </div>
          {shots.length > 0 && (
            <div className="panel-grid-3">
              {shots.map((s, i) => (
                <div key={i} className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <img src={s.dataUrl} alt={`Frame ${s.time.toFixed(2)}s`} style={{ width: '100%', border: '1px solid var(--border)' }} />
                  <div className="toolbar-between">
                    <span className="mono" style={{ fontSize: '0.72rem' }}>{s.time.toFixed(2)}s</span>
                    <a href={s.dataUrl} download={`${stripExtension(file?.name || 'frame')}-${s.time.toFixed(2)}s.png`} className="btn btn-ghost btn-sm">
                      <Download size={12} /> Save
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
