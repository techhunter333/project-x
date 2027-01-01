import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import type { RawToolEntry } from '../../registry/tools';
import { InvoiceGeneratorTool, LoanEmiTool, MarginCalcTool } from '../BusinessTools';
import { UnitCalcTool } from '../FileSecurityTools';
import { DateWorldClockStudio, InvestmentMetricsStudio } from './FinanceDateProcessors';
import { MathDedicatedStudio } from './MathQrProcessors';
import { LifestyleDedicatedStudio, TemperatureStudio } from './FilesUtilProStudios';
import { RandomProStudio } from './MissingProStudios';

// SCIENTIFIC, STATISTICS, PERCENTAGE, PRIME, ROMAN & NUMBER-TO-WORDS ENGINE
function toRoman(num: number): string {
  if (num <= 0 || num > 3999) return 'Enter 1–3999';
  const map: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  let n = Math.floor(num), out = '';
  for (const [v, sym] of map) {
    while (n >= v) { out += sym; n -= v; }
  }
  return out;
}

function numberToWords(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const num = Math.floor(Math.abs(n));
  if (num === 0) return 'zero';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const chunk = (x: number): string => {
    if (x < 20) return ones[x];
    if (x < 100) return `${tens[Math.floor(x / 10)]}${x % 10 ? '-' + ones[x % 10] : ''}`;
    return `${ones[Math.floor(x / 100)]} hundred${x % 100 ? ' ' + chunk(x % 100) : ''}`;
  };
  const scales = ['', 'thousand', 'million', 'billion'];
  let rem = num, i = 0;
  const parts: string[] = [];
  while (rem > 0 && i < scales.length) {
    const c = rem % 1000;
    if (c) parts.unshift(`${chunk(c)}${scales[i] ? ' ' + scales[i] : ''}`);
    rem = Math.floor(rem / 1000);
    i++;
  }
  return (n < 0 ? 'minus ' : '') + parts.join(' ');
}

function MathStatsEngine({ tool }: { tool: RawToolEntry }) {
  const [expr, setExpr] = useState('Math.sqrt(144) + Math.pow(2, 8) / 4');
  const [dataset, setDataset] = useState('12, 18, 24, 24, 31, 42, 55, 68');
  const [numVal, setNumVal] = useState(2027);

  const evalResult = useMemo(() => {
    try {
      if (!/^[0-9+\-*/().,%\sMathPIEsqrtpowabslogsincoatanroundceilfloor]+$/.test(expr)) return 'Unsupported tokens';
      // eslint-disable-next-line no-new-func
      const res = Function(`"use strict"; return (${expr});`)();
      return String(res);
    } catch {
      return 'Invalid expression';
    }
  }, [expr]);

  const stats = useMemo(() => {
    const nums = dataset.split(/[\s,;]+/).map(Number).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
    if (!nums.length) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(nums.length / 2);
    const median = nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
    const variance = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / nums.length;
    return { count: nums.length, sum, mean, median, std: Math.sqrt(variance), min: nums[0], max: nums[nums.length - 1] };
  }, [dataset]);

  const isPrime = useMemo(() => {
    const n = Math.floor(numVal);
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }, [numVal]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div className="field-label">Scientific Expression Evaluator ({tool.name})</div>
        <input className="sxi-input mono" value={expr} onChange={(e) => setExpr(e.target.value)} />
        <div className="mono" style={{ fontSize: '1.35rem', color: 'var(--accent-blue-ink)', fontWeight: 600 }}>= {evalResult}</div>
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="field-label">Statistics &amp; Standard Deviation (comma/space separated)</div>
        <input className="sxi-input mono" value={dataset} onChange={(e) => setDataset(e.target.value)} />
        {stats && (
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">Count</div><div className="stat-cell-value">{stats.count}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Mean</div><div className="stat-cell-value">{stats.mean.toFixed(3)}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Median</div><div className="stat-cell-value">{stats.median.toFixed(3)}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Std Dev</div><div className="stat-cell-value">{stats.std.toFixed(3)}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Min / Max</div><div className="stat-cell-value">{stats.min} / {stats.max}</div></div>
          </div>
        )}
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="field-label">Number Properties (Roman, Words, Prime Check)</div>
        <input type="number" className="sxi-input mono" value={numVal} onChange={(e) => setNumVal(Number(e.target.value))} />
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Roman</div><div className="stat-cell-value">{toRoman(numVal)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Prime?</div><div className="stat-cell-value">{isPrime ? 'YES' : 'NO'}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">In Words</div><div className="stat-cell-value" style={{ fontSize: '0.82rem' }}>{numberToWords(numVal)}</div></div>
        </div>
      </div>
    </div>
  );
}

// LIFE CALCULATORS (BMI, AGE, TIP/SPLIT BILL, FUEL/ELECTRICITY, PACE)
function LifeCalcEngine() {
  const [weightKg, setWeightKg] = useState(72);
  const [heightCm, setHeightCm] = useState(176);
  const [bill, setBill] = useState(120);
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(4);
  const [birthDate, setBirthDate] = useState('1999-05-15');

  const bmi = weightKg / Math.pow(Math.max(1, heightCm) / 100, 2);
  const bmiCat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  const totalBill = bill * (1 + tipPct / 100);
  const perPerson = totalBill / Math.max(1, people);
  const ageYears = Math.max(0, Math.floor((Date.now() - new Date(birthDate).getTime()) / (365.25 * 86400000)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="field-label">BMI &amp; Health Estimator</div>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Weight (kg)</label><input type="number" className="sxi-input mono" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Height (cm)</label><input type="number" className="sxi-input mono" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">BMI</div><div className="stat-cell-value">{bmi.toFixed(1)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Category</div><div className="stat-cell-value">{bmiCat}</div></div>
        </div>
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="field-label">Tip, Bill Split &amp; Age Calculator</div>
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Bill Amount</label><input type="number" className="sxi-input mono" value={bill} onChange={(e) => setBill(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Tip (%)</label><input type="number" className="sxi-input mono" value={tipPct} onChange={(e) => setTipPct(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">People</label><input type="number" className="sxi-input mono" value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value)))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Total With Tip</div><div className="stat-cell-value">${totalBill.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Per Person</div><div className="stat-cell-value">${perPerson.toFixed(2)}</div></div>
          <div className="stat-cell">
            <div className="stat-cell-label">Age from DOB</div>
            <div className="toolbar-row" style={{ marginTop: 4 }}>
              <input type="date" className="sxi-input mono" style={{ padding: '0.2rem 0.4rem', fontSize: '0.74rem' }} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
              <strong className="mono" style={{ color: 'var(--text-main)' }}>{ageYears} yrs</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// TIMERS: STOPWATCH, COUNTDOWN, POMODORO, METRONOME
function TimersEngine({ tool }: { tool: RawToolEntry }) {
  const isPomodoro = tool.id === 'pomodoro-timer';
  const isCountdown = tool.id === 'countdown-timer' || tool.id === 'timer' || isPomodoro;
  const [ms, setMs] = useState(isPomodoro ? 25 * 60 * 1000 : isCountdown ? 5 * 60 * 1000 : 0);
  const [running, setRunning] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [metroOn, setMetroOn] = useState(false);
  const metroRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const iv = window.setInterval(() => {
      setMs((prev) => {
        if (isCountdown) {
          if (prev <= 100) { setRunning(false); return 0; }
          return prev - 100;
        }
        return prev + 100;
      });
    }, 100);
    return () => window.clearInterval(iv);
  }, [running, isCountdown]);

  useEffect(() => {
    if (!metroOn) {
      if (metroRef.current) window.clearInterval(metroRef.current);
      return;
    }
    const ac = new AudioContext();
    const click = () => {
      const osc = ac.createOscillator();
      const gn = ac.createGain();
      osc.frequency.value = 880;
      gn.gain.setValueAtTime(0.25, ac.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.04);
      osc.connect(gn); gn.connect(ac.destination);
      osc.start(); osc.stop(ac.currentTime + 0.045);
    };
    click();
    metroRef.current = window.setInterval(click, Math.round(60000 / Math.max(30, bpm)));
    return () => {
      if (metroRef.current) window.clearInterval(metroRef.current);
      void ac.close();
    };
  }, [metroOn, bpm]);

  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const tenths = Math.floor((ms % 1000) / 100);

  if (tool.id === 'metronome') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <div className="mono" style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--text-main)' }}>{bpm} BPM</div>
        <input type="range" className="sxi-range" style={{ maxWidth: 420 }} min={40} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        <button type="button" className={metroOn ? 'btn btn-danger' : 'btn btn-primary'} onClick={() => setMetroOn((v) => !v)}>
          {metroOn ? <><Square size={14} /> Stop Metronome</> : <><Play size={14} /> Start Metronome</>}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', alignItems: 'center', padding: '1rem 0' }}>
      <div className="mono" style={{ fontSize: '3.2rem', fontWeight: 600, color: 'var(--text-main)', letterSpacing: '0.04em' }}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}.{tenths}
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
          {running ? <><Square size={14} /> Pause</> : <><Play size={14} /> Start</>}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setRunning(false);
            setMs(isPomodoro ? 25 * 60 * 1000 : isCountdown ? 5 * 60 * 1000 : 0);
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
    </div>
  );
}

export function UtilitiesBusinessEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (
    id === 'compound-interest' || id === 'sip-calculator' || id === 'cagr-calculator' || id === 'inflation-calculator' ||
    id === 'savings-goal' || id === 'rule-of-72' || id === 'simple-interest' || id === 'salary-calculator' ||
    id === 'freelance-rate-calculator' || id === 'vat-calculator' || id === 'discount-calculator' ||
    id === 'ctr-calculator' || id === 'cpm-calculator' || id === 'cpc-calculator' || id === 'conversion-rate'
  ) {
    return <InvestmentMetricsStudio tool={tool} />;
  }
  if (id === 'temperature-converter') return <TemperatureStudio />;
  if (id === 'calorie-calculator' || id === 'fuel-cost-calculator' || id === 'electricity-cost-calculator' || id === 'pace-calculator') {
    return <LifestyleDedicatedStudio tool={tool} />;
  }
  if (
    id === 'quadratic-solver' || id === 'gcd-lcm' || id === 'ratio-calculator' || id === 'proportion-calculator' ||
    id === 'fraction-calculator' || id === 'factorial-calculator' || id === 'percentage-calculator' || id === 'percentage-change'
  ) {
    return <MathDedicatedStudio tool={tool} />;
  }
  switch (tool.engine) {
    case 'biz-invoice':
      return <InvoiceGeneratorTool toolId={id} />;
    case 'biz-metrics':
      return <MarginCalcTool />;
    case 'biz-finance':
      return <LoanEmiTool />;
    case 'util-units': {
      const grp = id.startsWith('length') ? 'length' : id.startsWith('weight') ? 'mass' : id.startsWith('speed') ? 'speed' : id.startsWith('area') ? 'area' : id.startsWith('volume') ? 'volume' : 'data';
      return <UnitCalcTool defaultGroup={grp} />;
    }
    case 'util-math':
      return <MathStatsEngine tool={tool} />;
    case 'util-life':
      return <LifeCalcEngine />;
    case 'util-timers':
      return <TimersEngine tool={tool} />;
    default:
      return <RandomProStudio tool={tool} />;
  }
}

export { DateWorldClockStudio };
