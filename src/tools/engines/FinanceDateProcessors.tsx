import { useEffect, useState } from 'react';
import type { RawToolEntry } from '../../registry/tools';

// 1. COMPOUND INTEREST / SIP / CAGR / INFLATION / RULE OF 72 / SALARY / VAT / MARKETING METRICS
export function InvestmentMetricsStudio({ tool }: { tool: RawToolEntry }) {
  const [principal, setPrincipal] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(10);
  const [impressions, setImpressions] = useState(100000);
  const [clicks, setClicks] = useState(2400);
  const [spend, setSpend] = useState(850);
  const [conversions, setConversions] = useState(96);

  const isMarketing = tool.id === 'ctr-calculator' || tool.id === 'cpm-calculator' || tool.id === 'cpc-calculator' || tool.id === 'conversion-rate';
  const isSalary = tool.id === 'salary-calculator' || tool.id === 'freelance-rate-calculator';
  const isVat = tool.id === 'vat-calculator' || tool.id === 'discount-calculator';

  if (isMarketing) {
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
    const cpc = clicks > 0 ? spend / clicks : 0;
    const cvr = clicks > 0 ? (conversions / clicks) * 100 : 0;
    const cpa = conversions > 0 ? spend / conversions : 0;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Impressions</label><input type="number" className="sxi-input mono" value={impressions} onChange={(e) => setImpressions(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Clicks</label><input type="number" className="sxi-input mono" value={clicks} onChange={(e) => setClicks(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Ad Spend ($)</label><input type="number" className="sxi-input mono" value={spend} onChange={(e) => setSpend(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Conversions</label><input type="number" className="sxi-input mono" value={conversions} onChange={(e) => setConversions(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">CTR</div><div className="stat-cell-value">{ctr.toFixed(2)}%</div></div>
          <div className="stat-cell"><div className="stat-cell-label">CPM</div><div className="stat-cell-value">${cpm.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">CPC</div><div className="stat-cell-value">${cpc.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Conv. Rate</div><div className="stat-cell-value">{cvr.toFixed(2)}%</div></div>
          <div className="stat-cell"><div className="stat-cell-label">CPA</div><div className="stat-cell-value">${cpa.toFixed(2)}</div></div>
        </div>
      </div>
    );
  }

  if (isSalary) {
    const annual = principal;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="field-group"><label className="field-label">Annual Compensation / Target Income ($)</label><input type="number" className="sxi-input mono" value={annual} onChange={(e) => setPrincipal(Number(e.target.value))} /></div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Monthly</div><div className="stat-cell-value">${(annual / 12).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Bi-Weekly</div><div className="stat-cell-value">${(annual / 26).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Weekly</div><div className="stat-cell-value">${(annual / 52).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Hourly (2080h)</div><div className="stat-cell-value">${(annual / 2080).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Freelance Day (1.35×)</div><div className="stat-cell-value">${((annual / 260) * 1.35).toFixed(2)}</div></div>
        </div>
      </div>
    );
  }

  if (isVat) {
    const taxAmt = (principal * rate) / 100;
    const gross = principal + taxAmt;
    const discounted = principal * (1 - rate / 100);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Base Amount</label><input type="number" className="sxi-input mono" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">VAT / GST / Discount Rate (%)</label><input type="number" className="sxi-input mono" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Tax / Savings</div><div className="stat-cell-value">${taxAmt.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Gross (+{rate}%)</div><div className="stat-cell-value">${gross.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Discounted (-{rate}%)</div><div className="stat-cell-value">${discounted.toFixed(2)}</div></div>
        </div>
      </div>
    );
  }

  const r = rate / 100;
  const rm = r / 12;
  const n = years * 12;
  const fvLump = principal * Math.pow(1 + r, years);
  const fvSip = rm > 0 ? monthly * ((Math.pow(1 + rm, n) - 1) / rm) * (1 + rm) : monthly * n;
  const totalFuture = fvLump + fvSip;
  const invested = principal + monthly * n;
  const rule72 = rate > 0 ? 72 / rate : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Initial Principal ($)</label><input type="number" className="sxi-input mono" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Monthly SIP Contribution ($)</label><input type="number" className="sxi-input mono" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Annual Rate (%)</label><input type="number" step="0.1" className="sxi-input mono" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Horizon (Years)</label><input type="number" className="sxi-input mono" value={years} onChange={(e) => setYears(Math.max(1, Number(e.target.value)))} /></div>
      </div>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Total Invested</div><div className="stat-cell-value">${invested.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Future Value</div><div className="stat-cell-value" style={{ color: 'var(--accent-blue-ink)' }}>${totalFuture.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Gains</div><div className="stat-cell-value" style={{ color: 'var(--accent-green)' }}>${(totalFuture - invested).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Rule of 72 Doubling</div><div className="stat-cell-value">{rule72.toFixed(1)} yrs</div></div>
      </div>
    </div>
  );
}

// 2. DATE DIFFERENCE / WORKING DAYS / WORLD CLOCK
export function DateWorldClockStudio() {
  const [d1, setD1] = useState(new Date().toISOString().slice(0, 10));
  const [d2, setD2] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const iv = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(iv);
  }, []);

  const t1 = new Date(d1).getTime();
  const t2 = new Date(d2).getTime();
  const diffDays = Math.round(Math.abs(t2 - t1) / 86400000);
  let workDays = 0;
  const start = new Date(Math.min(t1, t2));
  const end = new Date(Math.max(t1, t2));
  const cur = new Date(start);
  while (cur <= end && diffDays <= 5000) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) workDays++;
    cur.setDate(cur.getDate() + 1);
  }

  const zones = [
    ['UTC', 'UTC'],
    ['New York', 'America/New_York'],
    ['San Francisco', 'America/Los_Angeles'],
    ['London', 'Europe/London'],
    ['Mumbai / IST', 'Asia/Kolkata'],
    ['Tokyo', 'Asia/Tokyo']
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Start Date</label><input type="date" className="sxi-input mono" value={d1} onChange={(e) => setD1(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">End Date</label><input type="date" className="sxi-input mono" value={d2} onChange={(e) => setD2(e.target.value)} /></div>
      </div>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Calendar Days</div><div className="stat-cell-value">{diffDays}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Business Days (Mon–Fri)</div><div className="stat-cell-value">{workDays}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Weeks</div><div className="stat-cell-value">{(diffDays / 7).toFixed(2)}</div></div>
      </div>

      <div className="panel-box">
        <div className="field-label" style={{ marginBottom: '0.6rem' }}>Live World Clock</div>
        <div className="stat-strip">
          {zones.map(([label, tz]) => (
            <div key={tz} className="stat-cell">
              <div className="stat-cell-label">{label}</div>
              <div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>
                {now.toLocaleTimeString('en-US', { timeZone: tz, hour12: false })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
