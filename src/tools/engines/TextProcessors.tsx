import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';

// TEXT EXTRACTORS, FIND & REPLACE, PII REDACTOR, THREAD SPLITTER, LOREM IPSUM, WHITESPACE VISUALIZER
export function TextPowerStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [input, setInput] = useState(
    'Reach out to ops@example.com or visit https://example.com #localfirst @projectx — call +1-555-019-2834 for order #40219.'
  );
  const [findStr, setFindStr] = useState('example.com');
  const [replaceStr, setReplaceStr] = useState('projectx.local');
  const [useRegex, setUseRegex] = useState(false);
  const [loremCount, setLoremCount] = useState(3);
  const [maxChars, setMaxChars] = useState(280);

  const output = useMemo(() => {
    const id = tool.id;
    if (id === 'extract-emails') return Array.from(new Set(input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])).join('\n');
    if (id === 'extract-urls') return Array.from(new Set(input.match(/https?:\/\/[^\s"'<>]+/g) || [])).join('\n');
    if (id === 'extract-hashtags') return Array.from(new Set(input.match(/#[a-zA-Z0-9_]+/g) || [])).join('\n');
    if (id === 'extract-mentions') return Array.from(new Set(input.match(/@[a-zA-Z0-9_]+/g) || [])).join('\n');
    if (id === 'extract-numbers') return (input.match(/-?\d+(?:\.\d+)?/g) || []).join('\n');
    if (id === 'extract-phone-numbers') return (input.match(/(?:\+?\d[\d\s\-()]{7,}\d)/g) || []).join('\n');
    if (id === 'text-redactor') {
      return input
        .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
        .replace(/(?:\+?\d[\d\s\-()]{7,}\d)/g, '[REDACTED_PHONE]')
        .replace(/\b(?:\d[ -]*?){13,16}\b/g, '[REDACTED_CARD]')
        .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[REDACTED_IP]');
    }
    if (id === 'find-replace') {
      if (!findStr) return input;
      try {
        return useRegex ? input.replace(new RegExp(findStr, 'g'), replaceStr) : input.split(findStr).join(replaceStr);
      } catch {
        return 'Invalid regex pattern';
      }
    }
    if (id === 'whitespace-visualizer') {
      return input.replace(/ /g, '·').replace(/\t/g, '→   ').replace(/\n/g, '↵\n');
    }
    if (id === 'line-numbers') {
      return input.split('\n').map((l, i) => `${String(i + 1).padStart(3, ' ')} | ${l}`).join('\n');
    }
    if (id === 'lorem-ipsum') {
      const base = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
      return Array.from({ length: loremCount }, (_, i) => `${i + 1}. ${base}`).join('\n\n');
    }
    if (id === 'thread-splitter') {
      const words = input.split(/\s+/).filter(Boolean);
      const chunks: string[] = [];
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > maxChars - 8 && cur) {
          chunks.push(cur.trim());
          cur = w;
        } else {
          cur = `${cur} ${w}`.trim();
        }
      }
      if (cur) chunks.push(cur);
      return chunks.map((c, i) => `${i + 1}/${chunks.length} ${c}`).join('\n\n---\n\n');
    }
    if (id === 'markdown-toc') {
      return input
        .split('\n')
        .filter((l) => /^#{1,6}\s+/.test(l))
        .map((l) => {
          const level = l.match(/^#+/)![0].length;
          const title = l.replace(/^#+\s+/, '').trim();
          const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          return `${'  '.repeat(level - 1)}- [${title}](#${slug})`;
        })
        .join('\n') || 'Paste Markdown headings (# Heading) to generate a Table of Contents.';
    }
    if (id === 'html-to-markdown') {
      return input
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n')
        .replace(/<(strong|b)[^>]*>(.*?)<\/\1>/gi, '**$2**')
        .replace(/<(em|i)[^>]*>(.*?)<\/\1>/gi, '*$2*')
        .replace(/<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
        .replace(/<[^>]+>/g, '');
    }
    return input;
  }, [tool.id, input, findStr, replaceStr, useRegex, loremCount, maxChars]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {tool.id === 'find-replace' && (
        <div className="panel-grid-3">
          <input className="sxi-input mono" value={findStr} onChange={(e) => setFindStr(e.target.value)} placeholder="Find…" />
          <input className="sxi-input mono" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} placeholder="Replace with…" />
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
            <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /> Regex mode
          </label>
        </div>
      )}
      {tool.id === 'lorem-ipsum' && (
        <div className="field-group">
          <label className="field-label"><span>Paragraphs</span><span>{loremCount}</span></label>
          <input type="range" className="sxi-range" min={1} max={15} value={loremCount} onChange={(e) => setLoremCount(Number(e.target.value))} />
        </div>
      )}
      {tool.id === 'thread-splitter' && (
        <div className="field-group">
          <label className="field-label"><span>Max Characters Per Post</span><span>{maxChars}</span></label>
          <input type="range" className="sxi-range" min={140} max={500} step={10} value={maxChars} onChange={(e) => setMaxChars(Number(e.target.value))} />
        </div>
      )}
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Input</label>
          <textarea className="sxi-textarea" style={{ minHeight: 240 }} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Output ({tool.name})</span>
            <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(output); showToast('Copied output'); }}><Copy size={11} /> Copy</button>
          </label>
          <textarea className="sxi-textarea" style={{ minHeight: 240 }} readOnly value={output} />
        </div>
      </div>
    </div>
  );
}
