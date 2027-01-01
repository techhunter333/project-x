import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

interface FileDropProps {
  accept?: string;
  multiple?: boolean;
  label: string;
  sublabel?: string;
  onFiles: (files: File[]) => void;
}

export function FileDrop({ accept, multiple = false, label, sublabel, onFiles }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [over, setOver] = useState(false);

  const handleList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      className={`file-drop-box ${over ? 'is-over' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handleList(e.dataTransfer.files);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={(e) => {
          handleList(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="dropzone-icon-box">
        <Upload size={17} />
      </div>
      <div className="dropzone-title">{label}</div>
      {sublabel && <div className="dropzone-sub">{sublabel}</div>}
    </div>
  );
}
