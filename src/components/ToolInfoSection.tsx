import { CheckCircle2, ChevronDown, HelpCircle, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CategoryMeta, RawToolEntry } from '../registry/tools';

interface ToolInfoSectionProps {
  tool: RawToolEntry;
  localizedTool: RawToolEntry;
  category?: CategoryMeta;
}

export function ToolInfoSection({ tool, localizedTool, category }: ToolInfoSectionProps) {
  const { t } = useApp();
  const catName = category ? t[category.labelKey] : tool.categories[0];
  const acceptsList = tool.accepts.length
    ? tool.accepts.includes('*')
      ? 'Any local file format directly from your device'
      : tool.accepts.map((e) => e.toUpperCase()).join(', ')
    : 'Direct browser input (text, numbers, or interactive form controls)';

  const faqs = [
    {
      q: `How do I use ${localizedTool.name} for free?`,
      a: `1) Drop your local file or enter your data directly into the ${localizedTool.name} workspace above. 2) Adjust any options, presets, or formatting parameters with instant live preview. 3) Click Download, Copy, or Export to save the result straight to your device.`
    },
    {
      q: `Which files or inputs does ${localizedTool.name} accept?`,
      a: `${acceptsList}. All files are opened directly inside your browser memory using native Web APIs without uploading anything.`
    },
    {
      q: `Are my files uploaded to a remote server?`,
      a: `Never. Project X runs 100% client-side in your browser. Zero bytes are sent to external servers, there are no accounts or sign-up walls, and you can verify this in your browser DevTools Network tab.`
    },
    {
      q: `Does ${localizedTool.name} work offline and without watermarks?`,
      a: `Yes. Once Project X is cached by the built-in PWA Service Worker, ${localizedTool.name} works even when disconnected from the internet — with zero ads, zero daily limits, and zero forced watermarks.`
    },
    {
      q: `Can I reuse my files across multiple Project X tools?`,
      a: `Yes. Enable "Keep copies of recent files" in Settings to store temporary copies in your browser's local IndexedDB, then jump straight into related tools from the Recent page or Smart File Router.`
    }
  ];

  return (
    <section className="tool-guide-section" aria-label="Tool Guide and FAQ">
      <div className="tool-guide-eyebrow mono">
        <span>{catName}</span>
        <span>·</span>
        <span>Free</span>
        <span>·</span>
        <span>No upload</span>
        <span>·</span>
        <span>No sign-up</span>
      </div>

      <h2 className="tool-guide-heading">
        How to use {localizedTool.name} for free, with no upload
      </h2>
      <p className="tool-guide-intro">
        {localizedTool.name} runs directly inside your browser: {localizedTool.description}. Every step executes locally on your device — no cloud queues, no file size gates, and full privacy from start to finish.
      </p>

      {/* 3 ARCHITECTURAL FEATURE CARDS */}
      <div className="panel-grid-3" style={{ marginTop: '1.35rem' }}>
        <div className="guide-card">
          <div className="guide-card-title">
            <Sparkles size={14} style={{ color: 'var(--accent-blue-ink)' }} />
            <span>Pro features, free</span>
          </div>
          <p>
            Instant live preview, high-precision controls, and clean watermark-free downloads. Press <kbd className="sxi-kbd">Ctrl+K</kbd> anytime to jump between all 552 tools.
          </p>
        </div>

        <div className="guide-card">
          <div className="guide-card-title">
            <ShieldCheck size={14} style={{ color: 'var(--accent-green)' }} />
            <span>Zero server uploads</span>
          </div>
          <p>
            Files never leave your computer or phone. All processing uses local browser memory, Web Crypto, Canvas, Web Audio, and local IndexedDB storage.
          </p>
        </div>

        <div className="guide-card">
          <div className="guide-card-title">
            <Zap size={14} style={{ color: 'var(--accent-amber)' }} />
            <span>Fast &amp; offline ready</span>
          </div>
          <p>
            Works in 28 languages (with automatic RTL support) and caches locally via Service Worker PWA so your tools stay available even offline.
          </p>
        </div>
      </div>

      {/* STEP-BY-STEP HOW TO USE */}
      <div className="guide-steps-box">
        <div className="field-label" style={{ marginBottom: '0.75rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={13} style={{ color: 'var(--accent-blue-ink)' }} /> Quick Workflow
          </span>
        </div>
        <div className="panel-grid-3">
          <div className="guide-step">
            <span className="guide-step-num mono">01</span>
            <div>
              <strong>Load or enter input</strong>
              <p>Drop a local file ({tool.accepts.length ? tool.accepts.slice(0, 3).join(', ') : 'or paste text/values'}) into the workspace.</p>
            </div>
          </div>
          <div className="guide-step">
            <span className="guide-step-num mono">02</span>
            <div>
              <strong>Configure &amp; preview</strong>
              <p>Fine-tune settings, formats, templates, or options with real-time browser feedback.</p>
            </div>
          </div>
          <div className="guide-step">
            <span className="guide-step-num mono">03</span>
            <div>
              <strong>Export locally</strong>
              <p>Download, print, or copy the result straight to your device with zero watermarks.</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ ACCORDION */}
      <div className="guide-faq-wrap">
        <div className="section-heading-row" style={{ marginTop: 0 }}>
          <div className="section-title">
            <HelpCircle size={14} style={{ color: 'var(--accent-blue-ink)' }} />
            <span>Frequently Asked Questions</span>
          </div>
          <span className="section-meta">{faqs.length} answers</span>
        </div>

        <div className="guide-faq-list">
          {faqs.map((item, idx) => (
            <details key={idx} className="guide-faq-item" open={idx === 0}>
              <summary className="guide-faq-q">
                <span>{item.q}</span>
                <ChevronDown size={14} className="guide-faq-chev" />
              </summary>
              <div className="guide-faq-a">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
