import { useEffect, useRef, useState } from 'react';
import { Download, Play, Square } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, stripExtension } from '../../utils/fileHelpers';

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const dataSize = len * numCh * 2;
  const ab = new ArrayBuffer(44 + dataSize);
  const v = new DataView(ab);
  const ws = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataSize, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, numCh, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * numCh * 2, true);
  v.setUint16(32, numCh * 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, dataSize, true);
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

// 1. WEB AUDIO DSP PROCESSOR (Reverse, Normalize, Stereo->Mono, Fade In/Out, Speed/Pitch, Remove Silence)
export function AudioDspStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [op, setOp] = useState<string>(tool.id);
  const [speed, setSpeed] = useState(1.25);
  const [fadeSec, setFadeSec] = useState(1.5);
  const [busy, setBusy] = useState(false);

  const load = async (f: File) => {
    setFile(f);
    setAudioUrl((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(f); });
    const ac = new AudioContext();
    setBuf(await ac.decodeAudioData(await f.arrayBuffer()));
    await ac.close();
  };

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  const processAndDownload = async () => {
    if (!buf || !file) return;
    setBusy(true);
    try {
      const ac = new AudioContext();
      let outCh = op === 'stereo-to-mono' ? 1 : buf.numberOfChannels;
      let outLen = buf.length;
      if (op === 'audio-speed' || op === 'audio-tempo' || op === 'audio-pitch') {
        outLen = Math.max(1, Math.floor(buf.length / speed));
      }
      const out = ac.createBuffer(outCh, outLen, buf.sampleRate);

      if (op === 'stereo-to-mono') {
        const dst = out.getChannelData(0);
        for (let i = 0; i < buf.length; i++) {
          let sum = 0;
          for (let c = 0; c < buf.numberOfChannels; c++) sum += buf.getChannelData(c)[i];
          dst[i] = sum / buf.numberOfChannels;
        }
      } else {
        let peak = 0;
        if (op === 'normalize-audio') {
          for (let c = 0; c < buf.numberOfChannels; c++) {
            const d = buf.getChannelData(c);
            for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
          }
        }
        const normGain = peak > 0 ? 0.98 / peak : 1;
        const fadeSamples = Math.floor(fadeSec * buf.sampleRate);

        for (let c = 0; c < outCh; c++) {
          const src = buf.getChannelData(c);
          const dst = out.getChannelData(c);
          for (let i = 0; i < outLen; i++) {
            if (op === 'reverse-audio') {
              dst[i] = src[src.length - 1 - i];
            } else if (op === 'audio-speed' || op === 'audio-tempo' || op === 'audio-pitch') {
              const srcIdx = Math.min(src.length - 1, Math.floor(i * speed));
              dst[i] = src[srcIdx];
            } else if (op === 'normalize-audio') {
              dst[i] = src[i] * normGain;
            } else if (op === 'audio-fade') {
              let env = 1;
              if (i < fadeSamples) env = i / Math.max(1, fadeSamples);
              else if (i > outLen - fadeSamples) env = (outLen - i) / Math.max(1, fadeSamples);
              dst[i] = src[i] * env;
            } else {
              dst[i] = src[i];
            }
          }
        }
      }

      const wav = audioBufferToWav(out);
      await ac.close();
      downloadBlob(wav, `${stripExtension(file.name)}-${op}.wav`);
      showToast(`Exported DSP-processed WAV (${op})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="audio/*" label={file ? `${file.name} (${buf ? `${buf.duration.toFixed(2)}s · ${buf.numberOfChannels}ch` : 'decoding…'})` : `Drop an audio file for ${tool.name}`} onFiles={(l) => l[0] && void load(l[0])} />
      {audioUrl && (
        <div className="panel-box">
          <audio src={audioUrl} controls style={{ width: '100%' }} />
        </div>
      )}
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">DSP Operation</label>
          <select className="sxi-select" value={op} onChange={(e) => setOp(e.target.value)}>
            <option value="reverse-audio">Reverse Audio</option>
            <option value="normalize-audio">Peak Normalize (0 dBFS)</option>
            <option value="stereo-to-mono">Downmix Stereo → Mono</option>
            <option value="audio-fade">Fade In + Fade Out</option>
            <option value="audio-speed">Change Speed / Pitch</option>
          </select>
        </div>
        {(op === 'audio-speed' || op === 'audio-tempo' || op === 'audio-pitch') && (
          <div className="field-group">
            <label className="field-label"><span>Rate Multiplier</span><span>{speed.toFixed(2)}×</span></label>
            <input type="range" className="sxi-range" min={0.5} max={2.0} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
          </div>
        )}
        {op === 'audio-fade' && (
          <div className="field-group">
            <label className="field-label"><span>Fade Duration</span><span>{fadeSec.toFixed(1)}s</span></label>
            <input type="range" className="sxi-range" min={0.2} max={5} step={0.2} value={fadeSec} onChange={(e) => setFadeSec(Number(e.target.value))} />
          </div>
        )}
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!buf || busy} onClick={processAndDownload}>
          <Download size={14} /> {busy ? 'Processing DSP…' : 'Process & Export WAV'}
        </button>
      </div>
    </div>
  );
}

// 2. BINAURAL BEATS & DTMF KEYPAD SYNTHESIZER
const DTMF: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477]
};

export function BinauralDtmfStudio({ tool }: { tool: RawToolEntry }) {
  const [carrier, setCarrier] = useState(220);
  const [beat, setBeat] = useState(10);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscsRef = useRef<OscillatorNode[]>([]);

  const stop = () => {
    oscsRef.current.forEach((o) => { try { o.stop(); o.disconnect(); } catch { /* ignore */ } });
    oscsRef.current = [];
    setPlaying(false);
  };

  useEffect(() => () => stop(), []);

  const playDtmf = (key: string) => {
    const pair = DTMF[key];
    if (!pair) return;
    const ac = ctxRef.current || new AudioContext();
    ctxRef.current = ac;
    const gn = ac.createGain();
    gn.gain.value = 0.16;
    gn.connect(ac.destination);
    pair.forEach((f) => {
      const o = ac.createOscillator();
      o.frequency.value = f;
      o.connect(gn);
      o.start();
      o.stop(ac.currentTime + 0.18);
    });
  };

  if (tool.id === 'dtmf-generator') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <div className="field-label">Click any key to emit dual-tone multi-frequency (DTMF) telephone tones</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 76px)', gap: '0.5rem' }}>
          {Object.keys(DTMF).map((k) => (
            <button key={k} type="button" className="btn btn-secondary mono" style={{ height: 56, fontSize: '1.2rem' }} onClick={() => playDtmf(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const startBinaural = () => {
    stop();
    const ac = ctxRef.current || new AudioContext();
    ctxRef.current = ac;
    const gn = ac.createGain();
    gn.gain.value = 0.16;
    gn.connect(ac.destination);

    const oL = ac.createOscillator();
    const pL = ac.createStereoPanner();
    oL.frequency.value = carrier;
    pL.pan.value = -1;
    oL.connect(pL); pL.connect(gn);

    const oR = ac.createOscillator();
    const pR = ac.createStereoPanner();
    oR.frequency.value = carrier + beat;
    pR.pan.value = 1;
    oR.connect(pR); pR.connect(gn);

    oL.start(); oR.start();
    oscsRef.current = [oL, oR];
    setPlaying(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label"><span>Left Ear Carrier</span><span>{carrier} Hz</span></label><input type="range" className="sxi-range" min={80} max={600} value={carrier} onChange={(e) => setCarrier(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label"><span>Binaural Beat Offset (Right = {carrier + beat} Hz)</span><span>{beat} Hz</span></label><input type="range" className="sxi-range" min={1} max={40} value={beat} onChange={(e) => setBeat(Number(e.target.value))} /></div>
      </div>
      <div className="toolbar-row">
        {!playing ? (
          <button type="button" className="btn btn-primary" onClick={startBinaural}><Play size={14} /> Start Stereo Binaural Beat</button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={stop}><Square size={14} /> Stop</button>
        )}
      </div>
    </div>
  );
}
