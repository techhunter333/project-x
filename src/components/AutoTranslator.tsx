import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

const origTextMap = new WeakMap<Text, string>();
const lastWrittenTextMap = new WeakMap<Text, string>();
const origPlaceholderMap = new WeakMap<HTMLElement, string>();
const lastWrittenPlaceholderMap = new WeakMap<HTMLElement, string>();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT', 'SVG']);

function shouldSkip(node: Node | null): boolean {
  let cur: Node | null = node;
  while (cur && cur !== document.body) {
    if (cur instanceof HTMLElement) {
      if (SKIP_TAGS.has(cur.tagName) || cur.dataset.noTranslate === 'true') return true;
    }
    cur = cur.parentNode;
  }
  return false;
}

function translateString(raw: string, map: Record<string, string>): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 2) return null;
  const direct = map[trimmed];
  if (direct) {
    const lead = raw.match(/^\s*/)?.[0] || '';
    const trail = raw.match(/\s*$/)?.[0] || '';
    return `${lead}${direct}${trail}`;
  }
  const parenMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9 &/·,-]+?)(\s*\([^)]+\))$/);
  if (parenMatch && map[parenMatch[1].trim()]) {
    const lead = raw.match(/^\s*/)?.[0] || '';
    const trail = raw.match(/\s*$/)?.[0] || '';
    return `${lead}${map[parenMatch[1].trim()]}${parenMatch[2]}${trail}`;
  }
  return null;
}

export function AutoTranslator() {
  const { locale, phraseMap } = useApp();

  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    let rafId = 0;

    const applyTree = () => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        if (shouldSkip(textNode.parentNode)) continue;
        const current = textNode.nodeValue || '';
        if (!current.trim()) continue;

        let savedOrig = origTextMap.get(textNode);
        const lastWritten = lastWrittenTextMap.get(textNode);
        // If React updated this text node to brand-new text, refresh our baseline instead of reverting it
        if (savedOrig !== undefined && lastWritten !== undefined && current !== lastWritten && current !== savedOrig) {
          savedOrig = current;
          origTextMap.set(textNode, current);
          lastWrittenTextMap.delete(textNode);
        }

        if (locale === 'en') {
          if (savedOrig !== undefined && lastWritten !== undefined && current === lastWritten && current !== savedOrig) {
            textNode.nodeValue = savedOrig;
            lastWrittenTextMap.delete(textNode);
          }
          continue;
        }

        const sourceText = savedOrig ?? current;
        const translated = translateString(sourceText, phraseMap);
        if (translated) {
          if (savedOrig === undefined) origTextMap.set(textNode, sourceText);
          if (current !== translated) textNode.nodeValue = translated;
          lastWrittenTextMap.set(textNode, translated);
        } else if (savedOrig !== undefined && lastWritten !== undefined && current === lastWritten && current !== savedOrig) {
          textNode.nodeValue = savedOrig;
          lastWrittenTextMap.delete(textNode);
        }
      }

      root.querySelectorAll<HTMLElement>('input[placeholder], textarea[placeholder]').forEach((el) => {
        if (shouldSkip(el)) return;
        const current = el.getAttribute('placeholder') || '';
        if (!current) return;
        let savedOrig = origPlaceholderMap.get(el);
        const lastWritten = lastWrittenPlaceholderMap.get(el);
        if (savedOrig !== undefined && lastWritten !== undefined && current !== lastWritten && current !== savedOrig) {
          savedOrig = current;
          origPlaceholderMap.set(el, current);
          lastWrittenPlaceholderMap.delete(el);
        }
        if (locale === 'en') {
          if (savedOrig !== undefined && lastWritten !== undefined && current === lastWritten && current !== savedOrig) {
            el.setAttribute('placeholder', savedOrig);
            lastWrittenPlaceholderMap.delete(el);
          }
          return;
        }
        const sourceText = savedOrig ?? current;
        const tr = translateString(sourceText, phraseMap);
        if (tr) {
          if (savedOrig === undefined) origPlaceholderMap.set(el, sourceText);
          if (current !== tr) el.setAttribute('placeholder', tr);
          lastWrittenPlaceholderMap.set(el, tr);
        } else if (savedOrig !== undefined && lastWritten !== undefined && current === lastWritten && current !== savedOrig) {
          el.setAttribute('placeholder', savedOrig);
          lastWrittenPlaceholderMap.delete(el);
        }
      });
    };

    applyTree();

    const observer = new MutationObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyTree);
    });

    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [locale, phraseMap]);

  return null;
}
