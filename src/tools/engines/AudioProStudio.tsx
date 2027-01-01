import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, stripExtension } from '../../utils/fileHelpers';

function encodeWavAdvanced(buffer: AudioBuffer, bitDepth: 16 | 24 | 32): Blob {
  const ch = buffer.numberOfChannels;
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const bytesPerSample = bitDepth / 8;
  const dataSize = len * ch * bytesPerSample;
  const ab = new ArrayBuffer(44 + dataSize);
  const v = new DataView(ab);
  const ws = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  ws(0, 'RIFF');
  v.setUint32(4, 36 + dataSize, true);
  ws(8, 'WAVE');
  ws(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, bitDepth === 32 ? 3 : 1, true); // 3 = IEEE float, 1 = PCM
  v.setUint16(22, ch, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * ch * bytesPerSample, true);
  v.setUint16(32, ch * bytesPerSample, true);
  v.setUint16(34, bitDepth, true);
  ws(36, 'data');
  v.setUint32(40, dataSize, true);

  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]));
      if (bitDepth === 16) {
        v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      } else if (bitDepth === 24) {
        const val = Math.round(s < 0 ? s * 0x800000 : s * 0x7fffff);
        v.setUint8(off, val & 0xff);
        v.setUint8(off + 1, (val >> 8) & 0xff);
        v.setUint8(off + 2, (val >> 16) & 0xff);
      } else {
        v.setFloat32(off, s, true);
      }
      off += bytesPerSample;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

function freqToNote(hz: number): string {
  if (!hz || hz < 20) return '—';
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  const octave = Math.floor(midi / 12) - 1;
  return `${notes[((midi % 12) + 12) % 12]}${octave}`;
}

export function AudioProStudio({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Volume + Fade
  const [gainPct, setGainPct] = useState(150);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [limiter, setLimiter] = useState(true);

  // WAV Converter
  const [sampleRate, setSampleRate] = useState(44100);
  const [bitDepth, setBitDepth] = useState<16 | 24 | 32>(16);
  const [channels, setChannels] = useState<'original' | 'mono' | 'stereo'>('original');

  // Waveform & Spectrogram
  const [barColor, setBarColor] = useState('#3b82f6');
  const [bgColor, setBgColor] = useState('#09090b');
  const [dominantHz, setDominantHz] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadAudio = async (f: File) => {
    setBusy(true);
    setError('');
    try {
      const ac = new AudioContext();
      const decoded = await ac.decodeAudioData(await f.arrayBuffer());
      setFile(f);
      setBuf(decoded);
      setSampleRate(decoded.sampleRate);
      await ac.close();
    } catch {
      setError('Could not decode this audio/video file in the browser.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && (staged.type.startsWith('audio/') || staged.type.startsWith('video/'))) {
      void loadAudio(staged);
    }
  }, [consumeStagedFile]);

  // Draw Spectrogram or Waveform PNG
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !buf) return;
    const ctx = c.getContext('2d')!;
    const w = c.width;
    const h = c.height;

    if (tool.id === 'audio-spectrogram') {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, w, h);
      const data = buf.getChannelData(0);
      const cols = 160;
      const bins = 64;
      const fftN = 256;
      const step = Math.max(1, Math.floor((data.length - fftN) / cols));
      let bestBin = 1;
      let bestMag = 0;

      const binTotals = new Float32Array(bins);
      const colW = w / cols;
      const rowH = h / bins;

      for (let col = 0; col < cols; col++) {
        const start = col * step;
        for (let k = 1; k < bins; k++) {
          let re = 0;
          let im = 0;
          const omega = (2 * Math.PI * k) / fftN;
          for (let n = 0; n < fftN; n += 2) {
            const win = 0.5 * (1 - Math.cos((2 * Math.PI * n) / fftN));
            const s = (data[start + n] || 0) * win;
            const ang = omega * n;
            re += s * Math.cos(ang);
            im -= s * Math.sin(ang);
          }
          const mag = Math.sqrt(re * re + im * im) / (fftN / 4);
          binTotals[k] += mag;
          const norm = Math.min(1, Math.log1p(mag * 18) / 3);
          const hue = 240 - norm * 240;
          const lum = 8 + norm * 56;
          ctx.fillStyle = `hsl(${hue}, 90%, ${lum}%)`;
          ctx.fillRect(col * colW, h - (k + 1) * rowH, colW + 0.8, rowH + 0.8);
        }
      }
      for (let k = 1; k < bins; k++) {
        if (binTotals[k] > bestMag) {
          bestMag = binTotals[k];
          bestBin = k;
        }
      }
      setDominantHz(Math.round((bestBin * buf.sampleRate) / fftN));
    } else {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
      const data = buf.getChannelData(0);
      const step = Math.max(1, Math.floor(data.length / w));
      ctx.fillStyle = barColor;
      for (let x = 0; x < w; x += 2) {
        let min = 1;
        let max = -1;
        const base = x * step;
        for (let j = 0; j < step && base + j < data.length; j += Math.max(1, Math.floor(step / 32))) {
          const v = data[base + j];
          if (v < min) min = v;
          if (v > max) max = v;
        }
        const yTop = ((1 - max) * 0.5) * h;
        const barH = Math.max(2, ((max - min) * 0.5) * h);
        ctx.fillRect(x, yTop, 1.6, barH);
      }
    }
  }, [buf, tool.id, barColor, bgColor]);

  const exportVolumeWav = () => {
    if (!buf || !file) return;
    const ac = new AudioContext();
    const out = ac.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
    const gain = gainPct / 100;
    const fiSamples = Math.floor(fadeIn * buf.sampleRate);
    const foSamples = Math.floor(fadeOut * buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const src = buf.getChannelData(c);
      const dst = out.getChannelData(c);
      for (let i = 0; i < src.length; i++) {
        let mult = gain;
        if (fiSamples > 0 && i < fiSamples) mult *= i / fiSamples;
        if (foSamples > 0 && i > src.length - foSamples) mult *= (src.length - i) / foSamples;
        let v = src[i] * mult;
        if (limiter) v = Math.tanh(v);
        dst[i] = Math.max(-1, Math.min(1, v));
      }
    }
    downloadBlob(encodeWavAdvanced(out, 16), `${stripExtension(file.name)}-vol-${gainPct}pct.wav`);
    void ac.close();
    showToast(`Exported WAV at ${gainPct}% volume`);
  };

  const exportConvertedWav = async () => {
    if (!buf || !file) return;
    setBusy(true);
    try {
      const outCh = channels === 'mono' ? 1 : channels === 'stereo' ? 2 : buf.numberOfChannels;
      const outLen = Math.max(1, Math.round(buf.duration * sampleRate));
      const offline = new OfflineAudioContext(outCh, outLen, sampleRate);
      const src = offline.createBufferSource();
      src.buffer = buf;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      const blob = encodeWavAdvanced(rendered, bitDepth);
      downloadBlob(blob, `${stripExtension(file.name)}-${sampleRate}Hz-${bitDepth}bit.wav`);
      showToast(`Converted to ${sampleRate} Hz · ${bitDepth}-bit WAV`);
    } finally {
      setBusy(false);
    }
  };

  const downloadCanvasPng = () => {
    const c = canvasRef.current;
    if (!c || !file) return;
    c.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `${stripExtension(file.name)}-${tool.id}.png`);
      showToast('Downloaded PNG visualization');
    }, 'image/png');
  };

  const dbLabel = gainPct === 0 ? '-∞ dB' : `${(20 * Math.log10(gainPct / 100)).toFixed(1)} dB`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="audio/*,video/*"
        label={file ? `${file.name} (${buf ? `${buf.duration.toFixed(2)}s · ${buf.sampleRate} Hz · ${buf.numberOfChannels}ch` : '…'})` : `Drop an audio or video file for ${tool.name}`}
        onFiles={(l) => l[0] && void loadAudio(l[0])}
      />
      {error && <div className="sxi-alert is-error">{error}</div>}
      {busy && <div className="mono" style={{ fontSize: '0.78rem' }}>Decoding audio locally…</div>}

      {buf && (
        <>
          {(tool.id === 'audio-spectrogram' || tool.id === 'audio-waveform') && (
            <>
              <div className="panel-box" style={{ padding: '0.75rem' }}>
                <canvas ref={canvasRef} width={960} height={260} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 2 }} />
              </div>
              {tool.id === 'audio-spectrogram' ? (
                <div className="stat-strip">
                  <div className="stat-cell"><div className="stat-cell-label">Dominant Frequency</div><div className="stat-cell-value">{dominantHz} Hz</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">Closest Pitch</div><div className="stat-cell-value">{freqToNote(dominantHz)}</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">Sample Rate</div><div className="stat-cell-value">{buf.sampleRate} Hz</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">Duration</div><div className="stat-cell-value">{buf.duration.toFixed(2)} s</div></div>
                </div>
              ) : (
                <div className="panel-grid-2">
                  <div className="field-group"><label className="field-label">Waveform Color</label><input type="color" className="sxi-input" style={{ height: 38, padding: 2 }} value={barColor} onChange={(e) => setBarColor(e.target.value)} /></div>
                  <div className="field-group"><label className="field-label">Background Color</label><input type="color" className="sxi-input" style={{ height: 38, padding: 2 }} value={bgColor} onChange={(e) => setBgColor(e.target.value)} /></div>
                </div>
              )}
              <div className="toolbar-row">
                <button type="button" className="btn btn-primary" onClick={downloadCanvasPng}>
                  <Download size={14} /> Download {tool.id === 'audio-spectrogram' ? 'Spectrogram' : 'Waveform'} PNG
                </button>
              </div>
            </>
          )}

          {tool.id === 'audio-volume' && (
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="field-group">
                <label className="field-label"><span>Volume Gain</span><span>{gainPct}% ({dbLabel})</span></label>
                <input type="range" className="sxi-range" min={0} max={300} step={5} value={gainPct} onChange={(e) => setGainPct(Number(e.target.value))} />
              </div>
              <div className="panel-grid-2">
                <div className="field-group">
                  <label className="field-label"><span>Fade In</span><span>{fadeIn.toFixed(1)}s</span></label>
                  <input type="range" className="sxi-range" min={0} max={Math.min(10, buf.duration / 2)} step={0.1} value={fadeIn} onChange={(e) => setFadeIn(Number(e.target.value))} />
                </div>
                <div className="field-group">
                  <label className="field-label"><span>Fade Out</span><span>{fadeOut.toFixed(1)}s</span></label>
                  <input type="range" className="sxi-range" min={0} max={Math.min(10, buf.duration / 2)} step={0.1} value={fadeOut} onChange={(e) => setFadeOut(Number(e.target.value))} />
                </div>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                <input type="checkbox" checked={limiter} onChange={(e) => setLimiter(e.target.checked)} /> Soft peak limiter (prevent clipping distortion)
              </label>
              <div>
                <button type="button" className="btn btn-primary" onClick={exportVolumeWav}>
                  <Download size={14} /> Export Adjusted WAV
                </button>
              </div>
            </div>
          )}

          {tool.id === 'audio-converter' && (
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="panel-grid-3">
                <div className="field-group">
                  <label className="field-label">Sample Rate</label>
                  <select className="sxi-select" value={sampleRate} onChange={(e) => setSampleRate(Number(e.target.value))}>
                    <option value={8000}>8,000 Hz (Phone)</option>
                    <option value={16000}>16,000 Hz (Voice)</option>
                    <option value={22050}>22,050 Hz</option>
                    <option value={44100}>44,100 Hz (CD Quality)</option>
                    <option value={48000}>48,000 Hz (Studio / Video)</option>
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Bit Depth</label>
                  <select className="sxi-select" value={bitDepth} onChange={(e) => setBitDepth(Number(e.target.value) as 16 | 24 | 32)}>
                    <option value={16}>16-bit PCM</option>
                    <option value={24}>24-bit PCM</option>
                    <option value={32}>32-bit IEEE Float</option>
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Channels</label>
                  <select className="sxi-select" value={channels} onChange={(e) => setChannels(e.target.value as typeof channels)}>
                    <option value="original">Original ({buf.numberOfChannels}ch)</option>
                    <option value="mono">Mono (1ch)</option>
                    <option value="stereo">Stereo (2ch)</option>
                  </select>
                </div>
              </div>
              <div>
                <button type="button" className="btn btn-primary" disabled={busy} onClick={exportConvertedWav}>
                  <Download size={14} /> {busy ? 'Resampling…' : `Convert & Download ${bitDepth}-bit WAV`}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
