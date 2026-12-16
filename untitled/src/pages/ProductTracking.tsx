import React, { useEffect, useState } from 'react';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { ProductImage } from '../components/ProductImage';

const SAMPLE_URLS = [
  {
    label: 'Apple iPhone 16 (Amazon)',
    url: 'https://www.amazon.in/dp/B0DGJ7H3K9/apple-iphone-16-128gb',
  },
  {
    label: 'Sony WH-1000XM5 (Flipkart)',
    url: 'https://www.flipkart.com/sony-wh-1000xm5-wireless/p/itm91b38',
  },
  {
    label: 'MacBook Air M4 (Croma)',
    url: 'https://www.croma.com/apple-macbook-air-m4-16gb/p/310482',
  },
];

export const ProductTracking: React.FC = () => {
  const { activeProduct, trackUrl, setTargetAlert, showToast, navigateTo } = usePricePulse();

  const [urlInput, setUrlInput] = useState(activeProduct.url);
  const [targetInput, setTargetInput] = useState(String(activeProduct.targetPrice));
  const [scraping, setScraping] = useState(false);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    price: string;
  } | null>(null);

  useEffect(() => {
    setUrlInput(activeProduct.url);
    setTargetInput(String(activeProduct.targetPrice));
  }, [activeProduct]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setScraping(true);
    window.setTimeout(() => {
      const tracked = trackUrl(urlInput.trim());
      setScraping(false);
      setTargetInput(String(tracked.targetPrice));
      showToast('Live price fetched and added to your tracked products');
    }, 550);
  };

  const handleSetAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(targetInput);
    if (!numericTarget || numericTarget < 100) return;
    setTargetAlert(activeProduct.id, numericTarget);
    showToast(`Price alert set for ${formatINR(numericTarget)}`);
  };

  // Chart calculations for 30-day history + target threshold line
  const series = activeProduct.history['30d'];
  const pts = series.values;
  const labels = series.labels;
  const parsedTarget = Number(targetInput) || activeProduct.targetPrice;

  const allVals = [...pts, parsedTarget];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const pad = Math.max(200, Math.round((rawMax - rawMin) * 0.15));
  const minV = Math.max(0, rawMin - pad);
  const maxV = rawMax + pad;

  const W = 900;
  const H = 230;
  const padL = 62;
  const padR = 20;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xPos = (i: number) => padL + (i / Math.max(1, pts.length - 1)) * plotW;
  const yPos = (v: number) => padT + ((maxV - v) / Math.max(1, maxV - minV)) * plotH;

  const gridTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(minV + t * (maxV - minV)));
  const targetY = yPos(parsedTarget);

  const lineD = pts.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(v)}`).join(' ');
  const areaD = `${lineD} L ${xPos(pts.length - 1)} ${padT + plotH} L ${xPos(0)} ${padT + plotH} Z`;

  const formatAxisVal = (v: number) =>
    v >= 1000 ? `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `₹${v}`;

  const discountVsMrp =
    activeProduct.originalPrice > activeProduct.price
      ? (
          ((activeProduct.originalPrice - activeProduct.price) / activeProduct.originalPrice) *
          100
        ).toFixed(1)
      : '0.0';

  return (
    <>
      {/* Large URL Paste & Track Bar */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-lg text-on-surface">Track Any Product URL</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Paste a product link from Amazon, Flipkart, Myntra, or Croma to fetch live pricing,
            historical lows, and set a target alert.
          </p>
        </div>

        <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-gutter-sm">
          <div className="relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined text-outline text-[20px] absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              link
            </span>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste Amazon, Flipkart, Myntra, or Croma product URL..."
              required
              aria-label="Product URL"
              className="w-full rounded border border-outline-variant bg-surface pl-11 pr-4 py-3 font-mono text-mono-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={scraping}
            className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-secondary disabled:opacity-70 transition-colors duration-150 shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              radar
            </span>
            <span>{scraping ? 'Scraping...' : 'Track Product'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
          <span>Quick load:</span>
          {SAMPLE_URLS.map((sample, idx) => (
            <React.Fragment key={sample.url}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => setUrlInput(sample.url)}
                className="font-label text-label-sm text-primary hover:underline"
              >
                {sample.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Product Information Card + Target Price Alert Card */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-stretch">
        {/* Product Info Card (2 cols) */}
        <article className="xl:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col md:flex-row gap-gutter-lg">
          <div className="w-full md:w-56 h-56 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center p-4 shrink-0">
            <ProductImage
              src={activeProduct.image}
              alt={activeProduct.title}
              className="w-full h-full object-contain rounded"
            />
          </div>

          <div className="flex-1 flex flex-col justify-between gap-gutter-md min-w-0">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    storefront
                  </span>
                  <span>{activeProduct.platformLabel}</span>
                </span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Last updated: {activeProduct.lastUpdated}
                </span>
              </div>
              <h3 className="font-headline text-headline-lg text-on-surface">
                {activeProduct.fullTitle}
              </h3>
            </div>

            <div className="flex flex-wrap items-baseline gap-gutter-md">
              <span className="font-headline text-display-lg text-on-surface tabular-nums">
                {formatINR(activeProduct.price)}
              </span>
              {activeProduct.originalPrice > activeProduct.price && (
                <span className="font-body text-body-lg text-on-surface-variant line-through tabular-nums">
                  {formatINR(activeProduct.originalPrice)}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  trending_down
                </span>
                <span>{discountVsMrp}% OFF</span>
              </span>
            </div>

            {/* Min / Max Recorded Price Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-outline-variant">
              <div className="flex flex-col">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Minimum Recorded
                </span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatINR(activeProduct.lowestRecorded)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Maximum Recorded
                </span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatINR(activeProduct.highestRecorded)}
                </span>
              </div>
              <div className="flex flex-col col-span-2 sm:col-span-1">
                <span className="font-body text-body-sm text-on-surface-variant">
                  30-Day Average
                </span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatINR(activeProduct.avg30Day)}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Set Price Alert Card */}
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded bg-primary-container text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  notifications_active
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">Set Price Alert</h3>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Receive an instant email & push alert when this product drops to or below your
              target.
            </p>
          </div>

          <form onSubmit={handleSetAlert} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Target Price (₹)</span>
              <input
                type="number"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                min={100}
                required
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2.5 font-headline text-title-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                Suggested: {formatINR(activeProduct.lowestRecorded)} (all-time low)
              </span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-secondary transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                notifications_active
              </span>
              <span>Set Price Alert</span>
            </button>
          </form>

          <div className="px-3 py-2 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2 tabular-nums">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              check_circle
            </span>
            <span>Monitoring for ≤ {formatINR(activeProduct.targetPrice)}</span>
          </div>
        </div>
      </section>

      {/* Product Price History Graph */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-headline-md text-on-surface">
              30-Day Price History Graph
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Daily scraped price points on {activeProduct.platformLabel} with target threshold line
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('price-comparison', activeProduct.id)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-surface text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container transition-colors duration-150 self-start sm:self-auto whitespace-nowrap"
          >
            <span>Compare Across Stores</span>
          </button>
        </div>

        <div className="track-chart-container relative w-full h-64">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-full overflow-visible"
            aria-label="Product price history chart"
          >
            <defs>
              <linearGradient id="trackGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
              </linearGradient>
            </defs>

            {gridTicks.map((v, idx) => (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={yPos(v)}
                  x2={W - padR}
                  y2={yPos(v)}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                />
                <text
                  x={padL - 8}
                  y={yPos(v) + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="11"
                  fontFamily="DM Sans, sans-serif"
                >
                  {formatAxisVal(v)}
                </text>
              </g>
            ))}

            {/* Target threshold line */}
            <line
              x1={padL}
              y1={targetY}
              x2={W - padR}
              y2={targetY}
              stroke="#16A34A"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x={W - padR}
              y={Math.max(12, targetY - 6)}
              textAnchor="end"
              fill="#14532D"
              fontSize="11"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              Target: {formatINR(parsedTarget)}
            </text>

            {labels.map((lbl, i) => (
              <text
                key={lbl}
                x={xPos(i)}
                y={H - 6}
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
                fontFamily="DM Sans, sans-serif"
              >
                {lbl}
              </text>
            ))}

            <path d={areaD} fill="url(#trackGrad)" />
            <path
              d={lineD}
              fill="none"
              stroke="#4F46E5"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {pts.map((v, i) => (
              <circle
                key={i}
                cx={xPos(i)}
                cy={yPos(v)}
                r="4.5"
                fill="#FFFFFF"
                stroke="#4F46E5"
                strokeWidth="2.5"
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  const container = e.currentTarget.closest('.track-chart-container');
                  if (!container) return;
                  const rect = container.getBoundingClientRect();
                  setTooltip({
                    x: Math.min(rect.width - 140, Math.max(8, e.clientX - rect.left - 50)),
                    y: Math.max(0, e.clientY - rect.top - 42),
                    date: labels[i],
                    price: formatINR(v),
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            ))}
          </svg>

          {tooltip && (
            <div
              style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
              className="absolute pointer-events-none bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded text-body-sm shadow-md tabular-nums whitespace-nowrap z-10"
            >
              <strong>{tooltip.date}</strong>: {tooltip.price}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
