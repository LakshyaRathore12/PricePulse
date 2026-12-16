import React, { useState } from 'react';
import { OVERVIEW_CHART_DATASETS, PLATFORM_DEALS } from '../data/initialData';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { ProductImage } from '../components/ProductImage';

type OverviewRange = '7d' | '30d' | '90d';

export const DashboardOverview: React.FC = () => {
  const { products, activeAlertsCount, navigateTo } = usePricePulse();
  const [range, setRange] = useState<OverviewRange>('7d');
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    text: string;
  } | null>(null);

  const droppedProducts = products.filter((p) => p.status === 'dropped');
  const potentialSavings = products.reduce((sum, p) => sum + p.comparisonSavings, 0);
  const avgDiscount =
    products.length > 0
      ? (
          products.reduce((sum, p) => sum + p.discountPercent, 0) / products.length
        ).toFixed(1)
      : '0.0';

  const recentDrops = droppedProducts.slice(0, 3);
  const recentTracked = [
    products.find((p) => p.id === 'macbook-air-m4'),
    products.find((p) => p.id === 'galaxy-s25'),
    products.find((p) => p.id === 'iphone-16'),
  ]
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const displayRecent = recentTracked.length > 0 ? recentTracked : products.slice(0, 3);

  // Chart geometry
  const dataset = OVERVIEW_CHART_DATASETS[range];
  const W = 700;
  const H = 230;
  const padL = 54;
  const padR = 20;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minV = 20000;
  const maxV = 82000;

  const xPos = (i: number) => padL + (i / (dataset.labels.length - 1)) * plotW;
  const yPos = (v: number) => padT + ((maxV - v) / (maxV - minV)) * plotH;

  const pathA = dataset.iphone
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(v)}`)
    .join(' ');
  const areaA = `${pathA} L ${xPos(dataset.iphone.length - 1)} ${padT + plotH} L ${xPos(0)} ${
    padT + plotH
  } Z`;
  const pathB = dataset.sony
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(v)}`)
    .join(' ');

  const handlePointHover = (
    e: React.MouseEvent<SVGCircleElement>,
    date: string,
    text: string
  ) => {
    const container = e.currentTarget.closest('.chart-container');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setTooltip({
      x: Math.min(rect.width - 175, Math.max(8, e.clientX - rect.left - 65)),
      y: Math.max(0, e.clientY - rect.top - 44),
      date,
      text,
    });
  };

  return (
    <>
      {/* Welcome & Quick Action Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-lg text-on-surface">Welcome back, Arjun!</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Real-time scraper synced 4 minutes ago across Amazon, Flipkart, Myntra, and Croma.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('product-tracking')}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-secondary transition-colors duration-150 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_link
          </span>
          <span>Track New Product</span>
        </button>
      </section>

      {/* 4 KPI Summary Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-body text-body-sm text-on-surface-variant">
              Total Tracked Products
            </h3>
            <span className="w-9 h-9 rounded bg-primary-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                inventory_2
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {products.length}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
              +4 this week
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-body text-body-sm text-on-surface-variant">
              Price Drops Detected
            </h3>
            <span className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                trending_down
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {droppedProducts.length}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
              3 today
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-body text-body-sm text-on-surface-variant">Active Alerts</h3>
            <span className="w-9 h-9 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                notifications_active
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {activeAlertsCount}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
              2 near target
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-body text-body-sm text-on-surface-variant">Potential Savings</h3>
            <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                savings
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatINR(potentialSavings)}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              {avgDiscount}% avg
            </span>
          </div>
        </article>
      </section>

      {/* Analytics Row: Interactive Price History Chart + Platform Comparison Card */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-stretch">
        {/* Interactive Price Trend Chart (2 cols) */}
        <div className="xl:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h3 className="font-headline text-headline-md text-on-surface">
                Portfolio Price Index
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Tracked basket movement for Apple iPhone 16 & Sony WH-1000XM5
              </p>
            </div>
            <div
              className="inline-flex items-center bg-surface-container rounded p-1 self-start sm:self-auto"
              role="group"
              aria-label="Time range"
            >
              {(
                [
                  { id: '7d', label: '7 Days' },
                  { id: '30d', label: '30 Days' },
                  { id: '90d', label: '90 Days' },
                ] as { id: OverviewRange; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRange(item.id)}
                  className={`px-3 py-1 rounded font-label text-label-sm transition-colors duration-150 whitespace-nowrap ${
                    range === item.id
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chart-container relative w-full h-64">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-full overflow-visible"
              aria-label="Price trend line chart"
            >
              <defs>
                <linearGradient id="gradIndigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[20000, 40000, 60000, 80000].map((val) => {
                const y = yPos(val);
                return (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="11"
                      fontFamily="DM Sans, sans-serif"
                    >
                      ₹{val / 1000}k
                    </text>
                  </g>
                );
              })}

              {dataset.labels.map((lbl, i) => (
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

              <path d={areaA} fill="url(#gradIndigo)" />
              <path
                d={pathA}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={pathB}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {dataset.iphone.map((v, i) => (
                <circle
                  key={`ip-${i}`}
                  cx={xPos(i)}
                  cy={yPos(v)}
                  r="4.5"
                  fill="#FFFFFF"
                  stroke="#4F46E5"
                  strokeWidth="2.5"
                  className="cursor-pointer"
                  onMouseEnter={(e) =>
                    handlePointHover(e, dataset.labels[i], `iPhone 16: ${formatINR(v)}`)
                  }
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}

              {dataset.sony.map((v, i) => (
                <circle
                  key={`sn-${i}`}
                  cx={xPos(i)}
                  cy={yPos(v)}
                  r="4.5"
                  fill="#FFFFFF"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  className="cursor-pointer"
                  onMouseEnter={(e) =>
                    handlePointHover(e, dataset.labels[i], `Sony XM5: ${formatINR(v)}`)
                  }
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </svg>

            {tooltip && (
              <div
                style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
                className="absolute pointer-events-none bg-inverse-surface text-inverse-on-surface px-2.5 py-1.5 rounded text-body-sm shadow-md tabular-nums whitespace-nowrap z-10"
              >
                <strong>{tooltip.date}</strong> • {tooltip.text}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg pt-2 border-t border-outline-variant">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary" />
              <span className="font-body text-body-sm text-on-surface-variant">
                Apple iPhone 16 (₹69,999)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-secondary" />
              <span className="font-body text-body-sm text-on-surface-variant">
                Sony WH-1000XM5 (₹24,990)
              </span>
            </div>
          </div>
        </div>

        {/* Platform-wise Price Comparison Bar Card */}
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div>
            <h3 className="font-headline text-headline-md text-on-surface">
              Platform-wise Deals
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Average discount across monitored stores
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md my-auto">
            {PLATFORM_DEALS.map((deal) => (
              <div key={deal.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-label text-label-md text-on-surface">{deal.name}</span>
                  <span className={`font-label text-label-md tabular-nums ${deal.textClass}`}>
                    {deal.avgDiscount}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${deal.barClass}`}
                    style={{ width: `${deal.width}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigateTo('price-comparison')}
            className="inline-flex items-center justify-between px-3 py-2 rounded bg-surface-container-low hover:bg-surface-container text-primary font-label text-label-md transition-colors duration-150"
          >
            <span>Compare All Platforms</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>

      {/* Bottom Row: Recent Price Drop Activity + Recently Tracked Products */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg items-stretch">
        {/* Recent Price Drop Activity */}
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-headline-md text-on-surface">
              Recent Price Drop Activity
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('price-history')}
              className="font-label text-label-md text-primary hover:underline"
            >
              View History
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {recentDrops.map((prod) => {
              const dropAmt = prod.dropAmount ?? Math.max(0, prod.prevPrice - prod.price);
              return (
                <div
                  key={prod.id}
                  onClick={() => navigateTo('price-history', prod.id)}
                  className="py-3 flex items-center justify-between gap-gutter-md cursor-pointer hover:bg-surface-container-low/60 rounded px-1 -mx-1 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProductImage
                      src={prod.image}
                      alt={prod.title}
                      className="w-11 h-11 rounded object-cover border border-outline-variant shrink-0 bg-surface"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface truncate">
                        {prod.title}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {prod.platform} • Dropped {prod.droppedAgo || 'recently'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-headline text-title-md text-on-surface tabular-nums">
                      {formatINR(prod.price)}
                    </p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                      -{formatINR(dropAmt)} (-{prod.discountPercent}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recently Tracked Products */}
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-headline-md text-on-surface">
              Recently Tracked Products
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('my-products')}
              className="font-label text-label-md text-primary hover:underline"
            >
              View All {products.length}
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {displayRecent.map((prod, idx) => (
              <div
                key={prod.id}
                className="py-3 flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ProductImage
                    src={prod.image}
                    alt={prod.title}
                    className="w-11 h-11 rounded object-cover border border-outline-variant shrink-0 bg-surface"
                  />
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-on-surface truncate">
                      {prod.title}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {prod.platform} • Target: {formatINR(prod.targetPrice)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <p className="font-headline text-title-md text-on-surface tabular-nums">
                    {formatINR(prod.price)}
                  </p>
                  {idx < 2 ? (
                    <button
                      type="button"
                      onClick={() => navigateTo('price-comparison', prod.id)}
                      className="px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container transition-colors duration-150 whitespace-nowrap"
                    >
                      Compare
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigateTo('product-tracking', prod.id)}
                      className="px-3 py-1.5 rounded border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container transition-colors duration-150 whitespace-nowrap"
                    >
                      Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
