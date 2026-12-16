import React, { useState } from 'react';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { DateRangeKey } from '../types/pricepulse';

const RANGE_OPTIONS: { id: DateRangeKey; label: string }[] = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: '1y', label: '1 year' },
];

export const PriceHistory: React.FC = () => {
  const { products, activeProduct, setActiveProductId } = usePricePulse();
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    price: string;
  } | null>(null);

  const series = activeProduct.history[range];
  const vals = series.values;
  const labels = series.labels;

  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const pad = Math.max(200, Math.round((rawMax - rawMin) * 0.16));
  const minV = Math.max(0, rawMin - pad);
  const maxV = rawMax + pad;

  const W = 900;
  const H = 260;
  const padL = 62;
  const padR = 24;
  const padT = 20;
  const padB = 32;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xPos = (i: number) => padL + (i / Math.max(1, labels.length - 1)) * plotW;
  const yPos = (v: number) => padT + ((maxV - v) / Math.max(1, maxV - minV)) * plotH;

  const gridTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(minV + t * (maxV - minV)));
  const path = vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(v)}`).join(' ');
  const area = `${path} L ${xPos(vals.length - 1)} ${padT + plotH} L ${xPos(0)} ${padT + plotH} Z`;

  const formatAxisVal = (v: number) =>
    v >= 1000 ? `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `₹${v}`;

  return (
    <>
      {/* 4 Price History Indicator Cards */}
      <section
        aria-label="Price statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">Current Price</span>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatINR(activeProduct.price)}
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              Live
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">
            Lowest Price Recorded
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatINR(activeProduct.lowestRecorded)}
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Best
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">
            Highest Price Recorded
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatINR(activeProduct.highestRecorded)}
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm">
              Peak
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">Average Price</span>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatINR(activeProduct.avg30Day)}
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
              Mean
            </span>
          </div>
        </article>
      </section>

      {/* Large Interactive Line Chart */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              {activeProduct.title} — Historical Price Movements
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Hover over any data point to inspect daily price & platform snapshot
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="Select product history"
              value={activeProduct.id}
              onChange={(e) => setActiveProductId(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>

            <div
              className="inline-flex items-center bg-surface-container rounded p-1"
              role="group"
              aria-label="Date range filter"
            >
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors duration-150 whitespace-nowrap ${
                    range === opt.id
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hist-chart-container relative w-full h-72">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-full overflow-visible"
            aria-label="Historical price line chart"
          >
            <defs>
              <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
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

            <path d={area} fill="url(#histGrad)" />
            <path
              d={path}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {vals.map((v, i) => (
              <circle
                key={i}
                cx={xPos(i)}
                cy={yPos(v)}
                r="5"
                fill="#FFFFFF"
                stroke="#2563EB"
                strokeWidth="2.5"
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  const container = e.currentTarget.closest('.hist-chart-container');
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

      {/* Historical Price Movements Table */}
      <section className="bg-surface border border-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-4">
          <h3 className="font-headline text-headline-md text-on-surface">
            Recent Price Change Log
          </h3>
          <span className="font-body text-body-sm text-on-surface-variant">
            {activeProduct.platformLabel} • Verified Scraper
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Date
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Recorded Price
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Change
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Note
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {activeProduct.changeLog.map((entry, idx) => (
                <tr key={idx} className="hover:bg-surface-container-low">
                  <td className="px-gutter-md py-3 font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                    {entry.date}
                  </td>
                  <td className="px-gutter-md py-3 font-headline text-title-md text-on-surface tabular-nums whitespace-nowrap">
                    {formatINR(entry.price)}
                  </td>
                  <td className="px-gutter-md py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap ${
                        entry.isIncrease
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {entry.changeLabel}
                    </span>
                  </td>
                  <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface-variant">
                    {entry.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
