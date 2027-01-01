import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Mic, Monitor, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob } from '../../utils/fileHelpers';
import { AudioStudioTool, ToneSynthTool, VideoFramesTool } from '../MediaTools';
import { AudioDspStudio, BinauralDtmfStudio } from './MediaDspProcessors';
import { AudioJoinExtractStudio, VideoTransformStudio } from './MediaProcessors2';
import { VideoEditorStudio } from './VideoEditorStudio';
import { AudioProStudio } from './AudioProStudio';

// BROWSER RECORDER STUDIO (WEBCAM PHOTO, WEBCAM VIDEO, SCREEN RECORDER, VOICE RECORDER)
function MediaRecorderEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [active, setActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const [capturedUrl, setCapturedUrl] = useState('');
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopStream = () => {
    try { recRef.current?.stop(); } catch { /* ignore */ }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
    setRecording(false);
  };

  useEffect(() => () => stopStream(), []);

  const startDevice = async () => {
    setError('');
    setRecordedBlob(null);
    try {
      let stream: MediaStream;
      if (tool.id === 'screen-recorder') {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      } else if (tool.id === 'voice-recorder') {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: tool.id === 'webcam-recorder' });
      }
      streamRef.current = stream;
      setActive(true);
      if (videoRef.current && tool.id !== 'voice-recorder') {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      if (tool.id !== 'webcam-photo') {
        chunksRef.current = [];
        const mr = new MediaRecorder(stream);
        mr.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
        mr.onstop = () => {
          const mime = tool.id === 'voice-recorder' ? 'audio/webm' : 'video/webm';
          setRecordedBlob(new Blob(chunksRef.current, { type: mime }));
          showToast('Recording saved locally in memory');
        };
        mr.start();
        recRef.current = mr;
        setRecording(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Permission denied or device unavailable.');
    }
  };

  const snapPhoto = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext('2d')!.drawImage(v, 0, 0);
    setCapturedUrl(canvas.toDataURL('image/png'));
    showToast('Captured webcam photo locally');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="toolbar-row">
        {!active ? (
          <button type="button" className="btn btn-primary" onClick={startDevice}>
            {tool.id === 'voice-recorder' ? <Mic size={14} /> : tool.id === 'screen-recorder' ? <Monitor size={14} /> : <Camera size={14} />}
            Start {tool.name}
          </button>
        ) : (
          <>
            {tool.id === 'webcam-photo' && (
              <button type="button" className="btn btn-primary" onClick={snapPhoto}>
                <Camera size={14} /> Capture Snapshot
              </button>
            )}
            <button type="button" className="btn btn-danger" onClick={stopStream}>
              <Square size={14} /> {recording ? 'Stop Recording' : 'Close Camera'}
            </button>
          </>
        )}
        {recordedBlob && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => downloadBlob(recordedBlob, `${tool.id}-${Date.now()}.webm`)}
          >
            <Download size={14} /> Download WebM Recording
          </button>
        )}
      </div>

      {tool.id !== 'voice-recorder' && (
        <div className="panel-box" style={{ textAlign: 'center', display: active ? 'block' : 'none' }}>
          <video ref={videoRef} muted playsInline style={{ maxWidth: '100%', maxHeight: 380, background: '#000' }} />
        </div>
      )}

      {capturedUrl && (
        <div className="panel-box" style={{ textAlign: 'center' }}>
          <img src={capturedUrl} alt="Snapshot" style={{ maxWidth: '100%', maxHeight: 340, border: '1px solid var(--border)' }} />
          <div style={{ marginTop: '0.75rem' }}>
            <a href={capturedUrl} download="webcam-photo.png" className="btn btn-primary btn-sm">
              <Download size={13} /> Save PNG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function MediaEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (
    id === 'reverse-audio' || id === 'normalize-audio' || id === 'stereo-to-mono' ||
    id === 'audio-fade' || id === 'audio-speed' || id === 'audio-tempo' || id === 'audio-pitch'
  ) {
    return <AudioDspStudio tool={tool} />;
  }
  if (id === 'audio-spectrogram' || id === 'audio-volume' || id === 'audio-converter' || id === 'audio-waveform') {
    return <AudioProStudio tool={tool} />;
  }
  if (id === 'audio-joiner' || id === 'remove-silence' || id === 'extract-audio') {
    return <AudioJoinExtractStudio tool={tool} />;
  }
  if (
    id === 'video-crop' || id === 'video-compress' || id === 'video-resize' || id === 'video-trim' ||
    id === 'video-rotate' || id === 'video-speed' || id === 'mute-video' || id === 'video-converter' ||
    id === 'video-to-gif' || id === 'video-inspector'
  ) {
    return <VideoEditorStudio tool={tool} />;
  }
  if (id === 'video-thumbnails') {
    return <VideoTransformStudio tool={tool} />;
  }
  if (id === 'binaural-beats' || id === 'dtmf-generator' || id === 'frequency-sweep') {
    return <BinauralDtmfStudio tool={tool} />;
  }
  switch (tool.engine) {
    case 'media-audio':
      return <AudioStudioTool />;
    case 'media-synth':
      return <ToneSynthTool />;
    case 'media-video':
      return <VideoFramesTool />;
    default:
      return <MediaRecorderEngine tool={tool} />;
  }
}
