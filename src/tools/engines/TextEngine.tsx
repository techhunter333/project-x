import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';
import {
  CaseCleanerTool,
  LatexStudioTool,
  MarkdownStudioTool,
  WordCounterTool
} from '../TextTools';
import { TextPowerStudio } from './TextProcessors';
import { DuplicateWordPhraseStudio } from './MissingProStudios';

// UNICODE FANCY TEXT ENGINE (Bold, Italic, Cursive, Strikethrough, Upside-Down, Small Caps, Bubble)
const MAPS: Record<string, Record<string, string>> = {
  smallcaps: Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'[i] || c])),
  upsidedown: Object.fromEntries('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map((c, i) => [c, 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀qƆpƎℲפHIſʞ˥WNOԀQɹS┴∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86'[i] || c]))
};

function mapMathUnicode(text: string, upperStart: number, lowerStart: number): string {
  return Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      return ch;
    })
    .join('');
}

function FancyTextEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [input, setInput] = useState('Project X Local Utility Suite');

  const variants = useMemo(() => {
    const bold = mapMathUnicode(input, 0x1d400, 0x1d41a);
    const italic = mapMathUnicode(input, 0x1d434, 0x1d44e);
    const cursive = mapMathUnicode(input, 0x1d49c, 0x1d4b6);
    const bubble = Array.from(input)
      .map((ch) => {
        const c = ch.charCodeAt(0);
        if (c >= 65 && c <= 90) return String.fromCodePoint(0x24b6 + (c - 65));
        if (c >= 97 && c <= 122) return String.fromCodePoint(0x24d0 + (c - 97));
        return ch;
      })
      .join('');
    const strike = Array.from(input).map((c) => (c === ' ' ? ' ' : `${c}\u0336`)).join('');
    const small = Array.from(input).map((c) => MAPS.smallcaps[c.toLowerCase()] || c).join('');
    const upside = Array.from(input).reverse().map((c) => MAPS.upsidedown[c] || c).join('');
    const plain = input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

    return [
      { id: 'bold-text-generator', label: 'Bold Unicode', val: bold },
      { id: 'italic-text-generator', label: 'Italic Unicode', val: italic },
      { id: 'cursive-text-generator', label: 'Script / Cursive', val: cursive },
      { id: 'strikethrough-text', label: 'Strikethrough', val: strike },
      { id: 'small-caps-text', label: 'Small Caps', val: small },
      { id: 'bubble-text', label: 'Bubble Circled', val: bubble },
      { id: 'upside-down-text', label: 'Upside Down', val: upside },
      { id: 'fancy-to-plain-text', label: 'Plain Normalized', val: plain }
    ];
  }, [input]);

  const ordered = [
    ...variants.filter((v) => v.id === tool.id),
    ...variants.filter((v) => v.id !== tool.id)
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">Input Text</label>
        <input className="sxi-input" value={input} onChange={(e) => setInput(e.target.value)} />
      </div>
      <div className="file-list">
        {ordered.map((v) => (
          <div key={v.id} className="file-row">
            <div style={{ minWidth: 0 }}>
              <div className="field-label">{v.label}</div>
              <div style={{ color: 'var(--text-main)', fontSize: '1rem', marginTop: '0.2rem', wordBreak: 'break-word' }}>{v.val}</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await copyToClipboard(v.val); showToast(`Copied ${v.label}`); }}>
              <Copy size={12} /> Copy
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// SOCIAL CHARACTER LIMITS / WORD ANALYZER
function TextAnalyzeEngine({ tool }: { tool: RawToolEntry }) {
  const [text, setText] = useState('Building Project X with 552 browser-local utilities, 28 languages, and zero uploads.');
  if (tool.id !== 'social-character-counter') return <WordCounterTool />;

  const limits = [
    ['X / Twitter Post', 280],
    ['Instagram Caption', 2200],
    ['LinkedIn Post', 3000],
    ['YouTube Title', 100],
    ['TikTok Caption', 2200],
    ['Meta Description (SEO)', 160]
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <textarea className="sxi-textarea" style={{ minHeight: 160 }} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="stat-strip">
        {limits.map(([name, max]) => {
          const rem = max - text.length;
          return (
            <div key={name} className="stat-cell">
              <div className="stat-cell-label">{name}</div>
              <div className="stat-cell-value" style={{ color: rem < 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                {text.length} / {max}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TextEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (id === 'duplicate-word-finder' || id === 'repeated-phrase-finder') {
    return <DuplicateWordPhraseStudio />;
  }
  if (
    id === 'extract-emails' || id === 'extract-urls' || id === 'extract-hashtags' || id === 'extract-mentions' ||
    id === 'extract-numbers' || id === 'extract-phone-numbers' || id === 'text-redactor' || id === 'find-replace' ||
    id === 'whitespace-visualizer' || id === 'line-numbers' || id === 'lorem-ipsum' || id === 'thread-splitter' ||
    id === 'markdown-toc' || id === 'html-to-markdown'
  ) {
    return <TextPowerStudio tool={tool} />;
  }
  switch (tool.engine) {
    case 'text-analyze':
      return <TextAnalyzeEngine tool={tool} />;
    case 'text-transform':
      return <CaseCleanerTool />;
    case 'text-fancy':
      return <FancyTextEngine tool={tool} />;
    case 'text-markdown':
      return <MarkdownStudioTool />;
    default:
      return <LatexStudioTool />;
  }
}
