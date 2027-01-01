import { useEffect, useMemo, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import { ArrowDown, ArrowUp, Copy, Download, FilePlus2, Plus, Printer, Save, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadBlob, downloadText, readFileAsDataURL } from '../utils/fileHelpers';

// 1. PRO 3-COLUMN LIVE-PREVIEW VECTOR PDF INVOICE / RECEIPT / QUOTE / PO BUILDER
interface LineItem {
  desc: string;
  qty: number;
  rate: number;
}

interface TaxLine {
  name: string;
  rate: number;
}

interface SavedDoc {
  id: string;
  savedAt: string;
  docHeading: string;
  invoiceNo: string;
  toName: string;
  totalFormatted: string;
  state: Record<string, unknown>;
}

const DOC_PRESETS: Record<string, { heading: string; prefix: string; hidePrices?: boolean }> = {
  'invoice-generator': { heading: 'INVOICE', prefix: 'INV-2027-001' },
  'receipt-generator': { heading: 'PAYMENT RECEIPT', prefix: 'REC-2027-001' },
  'quote-generator': { heading: 'PRICE QUOTE', prefix: 'QT-2027-001' },
  'bill-generator': { heading: 'BILL OF CHARGES', prefix: 'BILL-2027-001' },
  'expense-report': { heading: 'EXPENSE REPORT', prefix: 'EXP-2027-001' },
  'packing-slip': { heading: 'PACKING SLIP', prefix: 'PS-2027-001', hidePrices: true },
  'purchase-order': { heading: 'PURCHASE ORDER', prefix: 'PO-2027-001' },
  'proforma-invoice': { heading: 'PROFORMA INVOICE', prefix: 'PI-2027-001' },
  'credit-note': { heading: 'CREDIT NOTE', prefix: 'CN-2027-001' },
  'invoice-hours': { heading: 'TIMESHEET INVOICE', prefix: 'TS-2027-001' }
};

const POPULAR_CURRENCIES = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SGD', 'AED', 'BRL', 'KRW', 'MXN', 'ZAR', 'SAR', 'TRY', 'PLN', 'IDR', 'VND', 'RUB'];

function getAllIsoCurrencies(): string[] {
  try {
    const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
    if (typeof intl.supportedValuesOf === 'function') {
      const all = intl.supportedValuesOf('currency');
      const rest = all.filter((c) => !POPULAR_CURRENCIES.includes(c));
      return [...POPULAR_CURRENCIES, ...rest];
    }
  } catch { /* ignore */ }
  return POPULAR_CURRENCIES;
}

const LS_SAVED_DOCS = 'projectx_saved_invoices_v1';

export function InvoiceGeneratorTool({ toolId = 'invoice-generator' }: { toolId?: string } = {}) {
  const { showToast } = useApp();
  const preset = DOC_PRESETS[toolId] || DOC_PRESETS['invoice-generator'];
  const currencies = useMemo(() => getAllIsoCurrencies(), []);

  const [template, setTemplate] = useState<'architectural' | 'minimal' | 'bold'>('architectural');
  const [accent, setAccent] = useState('#2563eb');
  const [logoUrl, setLogoUrl] = useState('');
  const [docHeading, setDocHeading] = useState(preset.heading);
  const [invoiceNo, setInvoiceNo] = useState(preset.prefix);
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));

  const [fromName, setFromName] = useState('Your Studio LLC');
  const [fromAddr, setFromAddr] = useState('123 Market Street\nSan Francisco, CA 94103\nhello@yourstudio.com');
  const [fromTaxId, setFromTaxId] = useState('');

  const [toName, setToName] = useState('Client Company Inc.');
  const [toAddr, setToAddr] = useState('500 Oak Avenue\nAustin, TX 78701');
  const [toTaxId, setToTaxId] = useState('');

  const [currencyCode, setCurrencyCode] = useState('USD');
  const [qtyLabel, setQtyLabel] = useState(toolId === 'invoice-hours' ? 'Hours' : 'Qty');
  const [items, setItems] = useState<LineItem[]>([
    { desc: 'Website design & architecture', qty: 1, rate: 2400 },
    { desc: 'Logo & brand assets', qty: 1, rate: 900 },
    { desc: 'Hosting (12 months)', qty: 12, rate: 15 }
  ]);

  const [taxes, setTaxes] = useState<TaxLine[]>(preset.hidePrices ? [] : [{ name: 'Tax', rate: 8.5 }]);
  const [taxInclusive, setTaxInclusive] = useState(false);
  const [discountVal, setDiscountVal] = useState(0);
  const [discountType, setDiscountType] = useState<'pct' | 'amt'>('pct');
  const [shipping, setShipping] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [stamp, setStamp] = useState<'none' | 'PAID' | 'UNPAID' | 'DRAFT'>('none');

  const [paymentDetails, setPaymentDetails] = useState('Bank transfer: Example Bank\nIBAN XX00 0000 0000 0000 · SWIFT EXAMXX00');
  const [qrMode, setQrMode] = useState<'none' | 'upi' | 'link'>('none');
  const [upiId, setUpiId] = useState('merchant@upi');
  const [payLink, setPayLink] = useState('https://pay.example.com/inv-001');
  const [qrDataUrl, setQrDataUrl] = useState('');

  const [notes, setNotes] = useState('Thank you for your business!');
  const [terms, setTerms] = useState('Payment due within 14 days of the invoice date.');

  const [savedList, setSavedList] = useState<SavedDoc[]>(() => {
    try {
      const raw = localStorage.getItem(LS_SAVED_DOCS);
      return raw ? (JSON.parse(raw) as SavedDoc[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setDocHeading(preset.heading);
    setInvoiceNo(preset.prefix);
  }, [preset.heading, preset.prefix]);

  const fmtMoney = (n: number) => {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(n);
    } catch {
      return `${currencyCode} ${n.toFixed(2)}`;
    }
  };

  // Safe ASCII money string for pdf-lib Helvetica StandardFonts (keeps INR / JPY / etc. readable!)
  const fmtPdfMoney = (n: number) => {
    const formatted = fmtMoney(n);
    if (/^[\x20-\x7E]+$/.test(formatted)) return formatted;
    return `${currencyCode} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const subtotal = items.reduce((s, it) => s + it.qty * it.rate, 0);
  const discountAmt = discountType === 'pct' ? (subtotal * discountVal) / 100 : discountVal;
  const taxableBase = Math.max(0, subtotal - discountAmt);
  const taxLinesCalc = taxes.map((tx) => ({
    ...tx,
    amount: taxInclusive ? taxableBase - taxableBase / (1 + tx.rate / 100) : (taxableBase * tx.rate) / 100
  }));
  const totalTax = taxLinesCalc.reduce((s, tx) => s + tx.amount, 0);
  const grandTotal = (taxInclusive ? taxableBase : taxableBase + totalTax) + shipping;
  const balanceDue = Math.max(0, grandTotal - amountPaid);

  useEffect(() => {
    if (qrMode === 'none') {
      setQrDataUrl('');
      return;
    }
    const payload =
      qrMode === 'upi'
        ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(fromName)}&am=${balanceDue.toFixed(2)}&cu=${currencyCode}&tn=${encodeURIComponent(invoiceNo)}`
        : payLink;
    if (!payload.trim()) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(payload, { width: 160, margin: 1 }).then(setQrDataUrl).catch(() => setQrDataUrl(''));
  }, [qrMode, upiId, payLink, fromName, balanceDue, currencyCode, invoiceNo]);

  const updateItem = (idx: number, patch: Partial<LineItem>) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const moveItem = (idx: number, dir: -1 | 1) => {
    const tgt = idx + dir;
    if (tgt < 0 || tgt >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[tgt]] = [copy[tgt], copy[idx]];
    setItems(copy);
  };

  const duplicateItem = (idx: number) => {
    const copy = [...items];
    copy.splice(idx + 1, 0, { ...items[idx] });
    setItems(copy);
  };

  const saveDraft = () => {
    const doc: SavedDoc = {
      id: `${Date.now()}`,
      savedAt: new Date().toLocaleDateString(),
      docHeading,
      invoiceNo,
      toName,
      totalFormatted: fmtMoney(grandTotal),
      state: { docHeading, invoiceNo, issueDate, dueDate, fromName, fromAddr, fromTaxId, toName, toAddr, toTaxId, currencyCode, items, taxes, discountVal, discountType, shipping, amountPaid, paymentDetails, notes, terms, accent, template }
    };
    const next = [doc, ...savedList].slice(0, 20);
    setSavedList(next);
    try { localStorage.setItem(LS_SAVED_DOCS, JSON.stringify(next)); } catch { /* ignore */ }
    showToast(`Saved ${invoiceNo} locally`);
  };

  const loadDraft = (d: SavedDoc) => {
    const s = d.state as Record<string, unknown>;
    if (typeof s.docHeading === 'string') setDocHeading(s.docHeading);
    if (typeof s.invoiceNo === 'string') setInvoiceNo(s.invoiceNo);
    if (typeof s.fromName === 'string') setFromName(s.fromName);
    if (typeof s.fromAddr === 'string') setFromAddr(s.fromAddr);
    if (typeof s.toName === 'string') setToName(s.toName);
    if (typeof s.toAddr === 'string') setToAddr(s.toAddr);
    if (typeof s.currencyCode === 'string') setCurrencyCode(s.currencyCode);
    if (Array.isArray(s.items)) setItems(s.items as LineItem[]);
    if (Array.isArray(s.taxes)) setTaxes(s.taxes as TaxLine[]);
    showToast(`Loaded ${d.invoiceNo}`);
  };

  const resetNew = () => {
    const nextNum = String(savedList.length + 2).padStart(3, '0');
    setInvoiceNo(`${preset.prefix.replace(/\d+$/, '')}${nextNum}`);
    setItems([{ desc: 'New Service Item', qty: 1, rate: 100 }]);
    setDiscountVal(0);
    setShipping(0);
    setAmountPaid(0);
    showToast('Started fresh document');
  };

  const hexToRgbPdf = (hex: string) => {
    const c = hex.replace('#', '');
    return rgb(
      parseInt(c.slice(0, 2), 16) / 255,
      parseInt(c.slice(2, 4), 16) / 255,
      parseInt(c.slice(4, 6), 16) / 255
    );
  };

  const safePdfText = (s: string) => s.replace(/[^\x20-\x7E]/g, ' ');

  const generatePdf = async () => {
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595.28, 841.89]);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const accentColor = hexToRgbPdf(accent);

    page.drawRectangle({ x: 0, y: 834, width: 595.28, height: 8, color: accentColor });
    page.drawText(safePdfText(docHeading), { x: 44, y: 785, size: 22, font: bold, color: rgb(0.05, 0.05, 0.07) });

    // Seller block right
    let sy = 795;
    page.drawText(safePdfText(fromName), { x: 345, y: sy, size: 10.5, font: bold, color: rgb(0.08, 0.08, 0.1) });
    sy -= 14;
    fromAddr.split('\n').slice(0, 4).forEach((ln) => {
      page.drawText(safePdfText(ln), { x: 345, y: sy, size: 8.8, font: regular, color: rgb(0.35, 0.37, 0.42) });
      sy -= 12;
    });
    if (fromTaxId) {
      page.drawText(safePdfText(`Tax ID: ${fromTaxId}`), { x: 345, y: sy, size: 8.5, font: regular, color: rgb(0.35, 0.37, 0.42) });
    }

    // Divider
    page.drawLine({ start: { x: 44, y: 728 }, end: { x: 551, y: 728 }, thickness: 1, color: rgb(0.12, 0.12, 0.15) });

    // Bill To left + Invoice meta right
    let by = 708;
    page.drawText('BILL TO', { x: 44, y: by, size: 7.5, font: bold, color: rgb(0.45, 0.48, 0.54) });
    by -= 14;
    page.drawText(safePdfText(toName), { x: 44, y: by, size: 10.5, font: bold, color: rgb(0.08, 0.08, 0.1) });
    by -= 13;
    toAddr.split('\n').slice(0, 4).forEach((ln) => {
      page.drawText(safePdfText(ln), { x: 44, y: by, size: 8.8, font: regular, color: rgb(0.35, 0.37, 0.42) });
      by -= 12;
    });
    if (toTaxId) page.drawText(safePdfText(`Tax ID: ${toTaxId}`), { x: 44, y: by, size: 8.5, font: regular, color: rgb(0.35, 0.37, 0.42) });

    page.drawText(`DOC NO. ${safePdfText(invoiceNo)}`, { x: 375, y: 706, size: 9, font: bold, color: rgb(0.08, 0.08, 0.1) });
    page.drawText(`DATE: ${issueDate}`, { x: 375, y: 692, size: 8.8, font: regular, color: rgb(0.35, 0.37, 0.42) });
    page.drawText(`DUE DATE: ${dueDate}`, { x: 375, y: 678, size: 8.8, font: regular, color: rgb(0.35, 0.37, 0.42) });

    // Items Header
    let y = 626;
    page.drawRectangle({ x: 44, y: y - 7, width: 507, height: 22, color: rgb(0.07, 0.07, 0.09) });
    page.drawText('DESCRIPTION', { x: 52, y, size: 8, font: bold, color: rgb(1, 1, 1) });
    page.drawText(safePdfText(qtyLabel.toUpperCase()), { x: 345, y, size: 8, font: bold, color: rgb(1, 1, 1) });
    if (!preset.hidePrices) {
      page.drawText('PRICE', { x: 400, y, size: 8, font: bold, color: rgb(1, 1, 1) });
      page.drawText('AMOUNT', { x: 472, y, size: 8, font: bold, color: rgb(1, 1, 1) });
    }

    y -= 26;
    items.forEach((it) => {
      page.drawText(safePdfText(it.desc.slice(0, 52)), { x: 52, y, size: 9.5, font: regular, color: rgb(0.1, 0.1, 0.12) });
      page.drawText(String(it.qty), { x: 345, y, size: 9.5, font: regular, color: rgb(0.1, 0.1, 0.12) });
      if (!preset.hidePrices) {
        page.drawText(fmtPdfMoney(it.rate), { x: 400, y, size: 9.5, font: regular, color: rgb(0.1, 0.1, 0.12) });
        page.drawText(fmtPdfMoney(it.qty * it.rate), { x: 472, y, size: 9.5, font: bold, color: rgb(0.1, 0.1, 0.12) });
      }
      page.drawLine({ start: { x: 44, y: y - 8 }, end: { x: 551, y: y - 8 }, thickness: 0.5, color: rgb(0.88, 0.9, 0.92) });
      y -= 24;
    });

    if (!preset.hidePrices) {
      y -= 10;
      const drawSummary = (label: string, val: string, isBold = false) => {
        page.drawText(safePdfText(label), { x: 350, y, size: isBold ? 11 : 9.2, font: isBold ? bold : regular, color: rgb(0.12, 0.14, 0.18) });
        page.drawText(val, { x: 465, y, size: isBold ? 11 : 9.2, font: bold, color: rgb(0.05, 0.05, 0.07) });
        y -= isBold ? 22 : 16;
      };
      drawSummary('Subtotal', fmtPdfMoney(subtotal));
      if (discountAmt > 0) drawSummary('Discount', `-${fmtPdfMoney(discountAmt)}`);
      taxLinesCalc.forEach((tx) => drawSummary(`${tx.name} (${tx.rate}%)`, fmtPdfMoney(tx.amount)));
      if (shipping > 0) drawSummary('Shipping', fmtPdfMoney(shipping));

      page.drawRectangle({ x: 344, y: y - 5, width: 207, height: 24, color: accentColor, opacity: 0.14 });
      drawSummary('Total', fmtPdfMoney(grandTotal), true);
      if (amountPaid > 0) {
        drawSummary('Amount Paid', `-${fmtPdfMoney(amountPaid)}`);
        drawSummary('Balance Due', fmtPdfMoney(balanceDue), true);
      }
    }

    // Optional QR embed
    if (qrDataUrl) {
      try {
        const qrBytes = await fetch(qrDataUrl).then((r) => r.arrayBuffer());
        const qrImg = await pdf.embedPng(qrBytes);
        page.drawImage(qrImg, { x: 468, y: Math.max(54, y - 92), width: 76, height: 76 });
      } catch { /* ignore */ }
    }

    // Footer blocks
    let fy = Math.min(200, y - 16);
    if (paymentDetails.trim()) {
      page.drawText('PAYMENT DETAILS', { x: 44, y: fy, size: 7.5, font: bold, color: rgb(0.45, 0.48, 0.54) });
      fy -= 13;
      paymentDetails.split('\n').slice(0, 3).forEach((ln) => {
        page.drawText(safePdfText(ln), { x: 44, y: fy, size: 8.5, font: regular, color: rgb(0.25, 0.27, 0.32) });
        fy -= 11;
      });
      fy -= 8;
    }
    if (notes.trim()) {
      page.drawText('NOTES', { x: 44, y: fy, size: 7.5, font: bold, color: rgb(0.45, 0.48, 0.54) });
      fy -= 12;
      page.drawText(safePdfText(notes.slice(0, 95)), { x: 44, y: fy, size: 8.5, font: regular, color: rgb(0.25, 0.27, 0.32) });
      fy -= 18;
    }
    if (terms.trim()) {
      page.drawText('TERMS', { x: 44, y: fy, size: 7.5, font: bold, color: rgb(0.45, 0.48, 0.54) });
      fy -= 12;
      page.drawText(safePdfText(terms.slice(0, 95)), { x: 44, y: fy, size: 8.5, font: regular, color: rgb(0.25, 0.27, 0.32) });
    }

    const out = await pdf.save();
    downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${invoiceNo}.pdf`);
    showToast(`Downloaded ${invoiceNo}.pdf (${currencyCode})`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* TOP STUDIO TOOLBAR */}
      <div className="toolbar-between" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
        <div className="toolbar-row">
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetNew}><FilePlus2 size={13} /> New</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={saveDraft}><Save size={13} /> Save ({savedList.length})</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}><Printer size={13} /> Print</button>
        </div>
        <div className="toolbar-row">
          <select className="sxi-select" style={{ width: 115, height: 32, padding: '0 0.45rem' }} value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} aria-label="Currency">
            {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={generatePdf}><Download size={13} /> Download PDF</button>
        </div>
      </div>

      {/* 3-COLUMN INVOICE STUDIO */}
      <div className="invoice-studio-grid">
        {/* LEFT COLUMN: PARTIES & LINE ITEMS */}
        <div className="invoice-col">
          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="toolbar-between">
              <span className="field-label">Your Details &amp; Logo</span>
              <label className="btn btn-ghost btn-sm" style={{ height: 24, padding: '0 0.45rem', cursor: 'pointer' }}>
                <Upload size={11} /> Logo
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => { const f = e.target.files?.[0]; if (f) setLogoUrl(await readFileAsDataURL(f)); }} />
              </label>
            </div>
            <input className="sxi-input" value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Your business name" />
            <textarea className="sxi-textarea" style={{ minHeight: 62 }} value={fromAddr} onChange={(e) => setFromAddr(e.target.value)} placeholder="Address & email" />
            <input className="sxi-input mono" value={fromTaxId} onChange={(e) => setFromTaxId(e.target.value)} placeholder="Tax ID / GSTIN / VAT (optional)" />
          </div>

          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <span className="field-label">Bill To / Client</span>
            <input className="sxi-input" value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Client name" />
            <textarea className="sxi-textarea" style={{ minHeight: 54 }} value={toAddr} onChange={(e) => setToAddr(e.target.value)} placeholder="Client address" />
            <input className="sxi-input mono" value={toTaxId} onChange={(e) => setToTaxId(e.target.value)} placeholder="Client Tax ID (optional)" />
          </div>

          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div className="toolbar-between">
              <span className="field-label">Line Items</span>
              <input className="sxi-input mono" style={{ width: 78, height: 26, fontSize: '0.72rem' }} value={qtyLabel} onChange={(e) => setQtyLabel(e.target.value)} title="Quantity column label" />
            </div>
            {items.map((it, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border)', padding: '0.6rem', borderRadius: 2, display: 'flex', flexDirection: 'column', gap: '0.45rem', background: 'var(--bg-card)' }}>
                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                  <input className="sxi-input" value={it.desc} onChange={(e) => updateItem(idx, { desc: e.target.value })} placeholder="Item description" />
                  <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '0 0.35rem' }} onClick={() => moveItem(idx, -1)} disabled={idx === 0}><ArrowUp size={11} /></button>
                  <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '0 0.35rem' }} onClick={() => moveItem(idx, 1)} disabled={idx === items.length - 1}><ArrowDown size={11} /></button>
                  <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '0 0.35rem' }} onClick={() => duplicateItem(idx)}><Copy size={11} /></button>
                  <button type="button" className="btn btn-danger btn-sm" style={{ padding: '0 0.35rem' }} onClick={() => setItems(items.filter((_, i) => i !== idx))}><Trash2 size={11} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '72px 1fr auto', gap: '0.45rem', alignItems: 'center' }}>
                  <input type="number" className="sxi-input mono" value={it.qty} onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })} />
                  <input type="number" className="sxi-input mono" value={it.rate} onChange={(e) => updateItem(idx, { rate: Number(e.target.value) })} />
                  <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', fontWeight: 600 }}>{fmtMoney(it.qty * it.rate)}</span>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setItems([...items, { desc: 'New item', qty: 1, rate: 100 }])}>
              <Plus size={13} /> Add Item
            </button>
          </div>
        </div>

        {/* CENTER COLUMN: LIVE A4 DOCUMENT PREVIEW */}
        <div className="invoice-preview-wrap">
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>
            <span>Live A4 Preview ({currencyCode})</span>
            <span>{template.toUpperCase()}</span>
          </div>
          <div id="printable-invoice-sheet" className="invoice-paper" style={{ borderTop: `6px solid ${accent}` }}>
            {stamp !== 'none' && (
              <div
                className="invoice-stamp"
                style={{
                  borderColor: stamp === 'PAID' ? '#16a34a' : stamp === 'UNPAID' ? '#ef4444' : '#6b7280',
                  color: stamp === 'PAID' ? '#16a34a' : stamp === 'UNPAID' ? '#ef4444' : '#6b7280'
                }}
              >
                {stamp}
              </div>
            )}

            <div className="inv-head">
              <div>
                {logoUrl && <img src={logoUrl} alt="Logo" style={{ maxHeight: 42, maxWidth: 140, objectFit: 'contain', marginBottom: 6 }} />}
                <div className="inv-title" style={{ color: template === 'bold' ? accent : '#09090b' }}>{docHeading}</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.74rem', color: '#4b5563', lineHeight: 1.45 }}>
                <div style={{ fontWeight: 700, color: '#09090b', fontSize: '0.82rem' }}>{fromName}</div>
                {fromAddr.split('\n').map((l, i) => <div key={i}>{l}</div>)}
                {fromTaxId && <div>Tax ID: {fromTaxId}</div>}
              </div>
            </div>

            <div className="inv-meta-row">
              <div style={{ fontSize: '0.74rem', color: '#4b5563', lineHeight: 1.45 }}>
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em' }}>BILL TO</div>
                <div style={{ fontWeight: 700, color: '#09090b', fontSize: '0.82rem' }}>{toName}</div>
                {toAddr.split('\n').map((l, i) => <div key={i}>{l}</div>)}
                {toTaxId && <div>Tax ID: {toTaxId}</div>}
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#4b5563', lineHeight: 1.6 }}>
                <div><strong style={{ color: '#09090b' }}>NO.</strong> {invoiceNo}</div>
                <div><strong style={{ color: '#09090b' }}>DATE</strong> {issueDate}</div>
                <div><strong style={{ color: '#09090b' }}>DUE</strong> {dueDate}</div>
              </div>
            </div>

            <table className="inv-table">
              <thead>
                <tr style={{ background: template === 'minimal' ? '#f3f4f6' : '#09090b', color: template === 'minimal' ? '#09090b' : '#ffffff' }}>
                  <th>DESCRIPTION</th>
                  <th style={{ textAlign: 'right' }}>{qtyLabel.toUpperCase()}</th>
                  {!preset.hidePrices && <th style={{ textAlign: 'right' }}>PRICE</th>}
                  {!preset.hidePrices && <th style={{ textAlign: 'right' }}>AMOUNT</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i}>
                    <td>{it.desc}</td>
                    <td style={{ textAlign: 'right' }}>{it.qty}</td>
                    {!preset.hidePrices && <td style={{ textAlign: 'right' }}>{fmtMoney(it.rate)}</td>}
                    {!preset.hidePrices && <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtMoney(it.qty * it.rate)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>

            {!preset.hidePrices && (
              <div className="inv-totals">
                <div className="inv-tot-row"><span>Subtotal</span><span>{fmtMoney(subtotal)}</span></div>
                {discountAmt > 0 && <div className="inv-tot-row"><span>Discount</span><span>-{fmtMoney(discountAmt)}</span></div>}
                {taxLinesCalc.map((tx, i) => (
                  <div key={i} className="inv-tot-row"><span>{tx.name} ({tx.rate}%)</span><span>{fmtMoney(tx.amount)}</span></div>
                ))}
                {shipping > 0 && <div className="inv-tot-row"><span>Shipping</span><span>{fmtMoney(shipping)}</span></div>}
                <div className="inv-tot-grand" style={{ borderColor: accent, background: `${accent}22` }}>
                  <span>Total</span>
                  <span>{fmtMoney(grandTotal)}</span>
                </div>
                {amountPaid > 0 && (
                  <>
                    <div className="inv-tot-row"><span>Amount Paid</span><span>-{fmtMoney(amountPaid)}</span></div>
                    <div className="inv-tot-row" style={{ fontWeight: 700, color: '#09090b' }}><span>Balance Due</span><span>{fmtMoney(balanceDue)}</span></div>
                  </>
                )}
              </div>
            )}

            <div className="inv-footer">
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {paymentDetails.trim() && (
                  <div>
                    <div className="inv-foot-lbl">PAYMENT DETAILS</div>
                    {paymentDetails.split('\n').map((l, i) => <div key={i}>{l}</div>)}
                  </div>
                )}
                {notes.trim() && (
                  <div>
                    <div className="inv-foot-lbl">NOTES</div>
                    <div>{notes}</div>
                  </div>
                )}
                {terms.trim() && (
                  <div>
                    <div className="inv-foot-lbl">TERMS</div>
                    <div>{terms}</div>
                  </div>
                )}
              </div>
              {qrDataUrl && (
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <img src={qrDataUrl} alt="Payment QR" style={{ width: 82, height: 82, border: '1px solid #e5e7eb' }} />
                  <div style={{ fontSize: '0.58rem', color: '#6b7280', marginTop: 2 }}>{qrMode === 'upi' ? 'Scan to Pay (UPI)' : 'Scan Payment Link'}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SETTINGS, TAXES, DISCOUNTS, QR & SAVED INVOICES */}
        <div className="invoice-col">
          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <span className="field-label">Document &amp; Style</span>
            <input className="sxi-input" value={docHeading} onChange={(e) => setDocHeading(e.target.value)} />
            <div className="panel-grid-2" style={{ gap: '0.45rem' }}>
              <input className="sxi-input mono" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} title="Document number" />
              <input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={accent} onChange={(e) => setAccent(e.target.value)} title="Accent color" />
            </div>
            <div className="panel-grid-2" style={{ gap: '0.45rem' }}>
              <input type="date" className="sxi-input mono" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
              <input type="date" className="sxi-input mono" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="toolbar-row">
              {(['architectural', 'minimal', 'bold'] as const).map((tpl) => (
                <button key={tpl} type="button" className={`tab-btn ${template === tpl ? 'is-active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setTemplate(tpl)}>
                  {tpl}
                </button>
              ))}
            </div>
            <select className="sxi-select" value={stamp} onChange={(e) => setStamp(e.target.value as typeof stamp)}>
              <option value="none">Stamp: None</option>
              <option value="PAID">Stamp: PAID</option>
              <option value="UNPAID">Stamp: UNPAID</option>
              <option value="DRAFT">Stamp: DRAFT</option>
            </select>
          </div>

          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="toolbar-between">
              <span className="field-label">Taxes, Discount &amp; Shipping</span>
              <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={() => setTaxes([...taxes, { name: 'SGST', rate: 9 }])}>
                + Add Tax
              </button>
            </div>
            {taxes.map((tx, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 68px 28px', gap: '0.35rem' }}>
                <input className="sxi-input" value={tx.name} onChange={(e) => setTaxes(taxes.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} />
                <input type="number" step="0.1" className="sxi-input mono" value={tx.rate} onChange={(e) => setTaxes(taxes.map((x, idx) => (idx === i ? { ...x, rate: Number(e.target.value) } : x)))} />
                <button type="button" className="btn btn-danger btn-sm" style={{ padding: 0 }} onClick={() => setTaxes(taxes.filter((_, idx) => idx !== i))}><Trash2 size={11} /></button>
              </div>
            ))}
            <label style={{ fontSize: '0.76rem', color: 'var(--text-main)' }}>
              <input type="checkbox" checked={taxInclusive} onChange={(e) => setTaxInclusive(e.target.checked)} /> Prices include tax
            </label>
            <div className="panel-grid-2" style={{ gap: '0.45rem' }}>
              <div className="field-group">
                <label className="field-label">Discount ({discountType === 'pct' ? '%' : currencyCode})</label>
                <input type="number" className="sxi-input mono" value={discountVal} onChange={(e) => setDiscountVal(Number(e.target.value))} />
              </div>
              <div className="field-group">
                <label className="field-label">Type</label>
                <select className="sxi-select" value={discountType} onChange={(e) => setDiscountType(e.target.value as 'pct' | 'amt')}>
                  <option value="pct">% Percent</option>
                  <option value="amt">Fixed Amount</option>
                </select>
              </div>
            </div>
            <div className="panel-grid-2" style={{ gap: '0.45rem' }}>
              <div className="field-group"><label className="field-label">Shipping</label><input type="number" className="sxi-input mono" value={shipping} onChange={(e) => setShipping(Number(e.target.value))} /></div>
              <div className="field-group"><label className="field-label">Amount Paid</label><input type="number" className="sxi-input mono" value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))} /></div>
            </div>
          </div>

          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <span className="field-label">Payment &amp; QR Code</span>
            <textarea className="sxi-textarea" style={{ minHeight: 54 }} value={paymentDetails} onChange={(e) => setPaymentDetails(e.target.value)} />
            <div className="toolbar-row">
              {(['none', 'upi', 'link'] as const).map((m) => (
                <button key={m} type="button" className={`tab-btn ${qrMode === m ? 'is-active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setQrMode(m)}>
                  {m === 'none' ? 'None' : m === 'upi' ? 'UPI QR' : 'Pay Link'}
                </button>
              ))}
            </div>
            {qrMode === 'upi' && <input className="sxi-input mono" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="merchant@upi" />}
            {qrMode === 'link' && <input className="sxi-input mono" value={payLink} onChange={(e) => setPayLink(e.target.value)} placeholder="https://pay.example.com/..." />}
            <textarea className="sxi-textarea" style={{ minHeight: 48 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes" />
            <textarea className="sxi-textarea" style={{ minHeight: 48 }} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Terms" />
          </div>

          {savedList.length > 0 && (
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <span className="field-label">Saved Locally ({savedList.length})</span>
              {savedList.slice(0, 5).map((d) => (
                <div key={d.id} className="file-row" style={{ padding: '0.4rem 0.6rem' }}>
                  <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-main)', textAlign: 'left', fontSize: '0.74rem' }} onClick={() => loadDraft(d)}>
                    <strong>{d.invoiceNo}</strong> · {d.totalFormatted}
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" style={{ padding: '0 0.35rem', height: 22 }} onClick={() => {
                    const next = savedList.filter((x) => x.id !== d.id);
                    setSavedList(next);
                    localStorage.setItem(LS_SAVED_DOCS, JSON.stringify(next));
                  }}><Trash2 size={10} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 2. MARGIN, MARKUP & ROAS CALCULATOR
export function MarginCalcTool() {
  const [cost, setCost] = useState(40);
  const [revenue, setRevenue] = useState(100);
  const [adSpend, setAdSpend] = useState(25);
  const [fixedCost, setFixedCost] = useState(2000);

  const profit = revenue - cost;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const markup = cost > 0 ? (profit / cost) * 100 : 0;
  const roas = adSpend > 0 ? revenue / adSpend : 0;
  const netAfterAds = profit - adSpend;
  const breakEvenUnits = profit > 0 ? Math.ceil(fixedCost / profit) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Unit Cost (COGS)</label><input type="number" className="sxi-input mono" value={cost} onChange={(e) => setCost(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Selling Price (Revenue)</label><input type="number" className="sxi-input mono" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Ad Spend / CPA</label><input type="number" className="sxi-input mono" value={adSpend} onChange={(e) => setAdSpend(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Monthly Fixed Overhead</label><input type="number" className="sxi-input mono" value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value))} /></div>
      </div>

      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Gross Profit</div><div className="stat-cell-value">${profit.toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Gross Margin</div><div className="stat-cell-value" style={{ color: 'var(--accent-blue-ink)' }}>{margin.toFixed(1)}%</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Markup</div><div className="stat-cell-value">{markup.toFixed(1)}%</div></div>
        <div className="stat-cell"><div className="stat-cell-label">ROAS</div><div className="stat-cell-value">{roas.toFixed(2)}×</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Net After Ads</div><div className="stat-cell-value" style={{ color: netAfterAds >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>${netAfterAds.toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Break-Even Units</div><div className="stat-cell-value">{breakEvenUnits}</div></div>
      </div>
    </div>
  );
}

// 3. LOAN / EMI & AMORTIZATION
export function LoanEmiTool() {
  const { showToast } = useApp();
  const [principal, setPrincipal] = useState(50000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [months, setMonths] = useState(36);

  const calc = useMemo(() => {
    const r = annualRate / 100 / 12;
    const emi = r === 0 ? principal / Math.max(1, months) : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const schedule: { month: number; payment: number; principal: number; interest: number; balance: number }[] = [];
    let bal = principal;
    let totalInterest = 0;
    for (let m = 1; m <= Math.min(months, 360); m++) {
      const interest = bal * r;
      const prin = Math.min(bal, emi - interest);
      bal = Math.max(0, bal - prin);
      totalInterest += interest;
      schedule.push({ month: m, payment: emi, principal: prin, interest, balance: bal });
    }
    return { emi, totalInterest, totalPayment: principal + totalInterest, schedule };
  }, [principal, annualRate, months]);

  const exportCsv = () => {
    const lines = ['Month,Payment,Principal,Interest,Balance'];
    calc.schedule.forEach((s) =>
      lines.push(`${s.month},${s.payment.toFixed(2)},${s.principal.toFixed(2)},${s.interest.toFixed(2)},${s.balance.toFixed(2)}`)
    );
    downloadText(lines.join('\n'), 'amortization-schedule.csv', 'text/csv');
    showToast('Exported amortization CSV');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Loan Principal</label><input type="number" className="sxi-input mono" value={principal} onChange={(e) => setPrincipal(Math.max(1, Number(e.target.value)))} /></div>
        <div className="field-group"><label className="field-label">Annual Interest (%)</label><input type="number" step="0.1" className="sxi-input mono" value={annualRate} onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value)))} /></div>
        <div className="field-group"><label className="field-label">Tenure (Months)</label><input type="number" className="sxi-input mono" value={months} onChange={(e) => setMonths(Math.max(1, Math.min(360, Number(e.target.value))))} /></div>
      </div>

      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Monthly EMI</div><div className="stat-cell-value">{calc.emi.toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Interest</div><div className="stat-cell-value">{calc.totalInterest.toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Payable</div><div className="stat-cell-value">{calc.totalPayment.toFixed(2)}</div></div>
      </div>

      <div className="toolbar-between">
        <div className="field-label">Amortization Schedule (first 24 months shown)</div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={exportCsv}>
          <Download size={13} /> Export Full CSV
        </button>
      </div>

      <div className="sxi-table-wrap" style={{ maxHeight: 300, overflowY: 'auto' }}>
        <table className="sxi-table">
          <thead>
            <tr><th>Month</th><th>Payment</th><th>Principal</th><th>Interest</th><th>Remaining Balance</th></tr>
          </thead>
          <tbody>
            {calc.schedule.slice(0, 24).map((s) => (
              <tr key={s.month}>
                <td className="mono">#{s.month}</td>
                <td className="mono">{s.payment.toFixed(2)}</td>
                <td className="mono">{s.principal.toFixed(2)}</td>
                <td className="mono">{s.interest.toFixed(2)}</td>
                <td className="mono">{s.balance.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
