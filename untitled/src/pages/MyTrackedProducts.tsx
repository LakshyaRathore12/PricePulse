import React, { useMemo, useState } from 'react';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { ProductImage } from '../components/ProductImage';
import { TrackedProduct } from '../types/pricepulse';

export const MyTrackedProducts: React.FC = () => {
  const {
    products,
    globalSearch,
    setGlobalSearch,
    navigateTo,
    removeProduct,
    setTargetAlert,
    showToast,
  } = usePricePulse();

  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'lowest' | 'discount'>('recent');
  const [pendingRemove, setPendingRemove] = useState<TrackedProduct | null>(null);
  const [editingAlertProduct, setEditingAlertProduct] = useState<TrackedProduct | null>(null);
  const [alertPriceInput, setAlertPriceInput] = useState<string>('');

  const filteredProducts = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.platform.toLowerCase().includes(q)) {
        return false;
      }
      if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });

    if (sortBy === 'lowest') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'discount') return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return list;
  }, [products, globalSearch, platformFilter, statusFilter, sortBy]);

  const resetFilters = () => {
    setGlobalSearch('');
    setPlatformFilter('all');
    setStatusFilter('all');
    setSortBy('recent');
  };

  const openAlertModal = (prod: TrackedProduct) => {
    setEditingAlertProduct(prod);
    setAlertPriceInput(String(prod.targetPrice));
  };

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlertProduct) return;
    const val = Number(alertPriceInput);
    if (!val || val < 100) return;
    setTargetAlert(editingAlertProduct.id, val);
    showToast(`Price alert updated for ${editingAlertProduct.title}`);
    setEditingAlertProduct(null);
  };

  return (
    <>
      {/* Filter / Sort Bar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label className="flex items-center gap-2 font-label text-label-md text-on-surface-variant">
            <span>Platform:</span>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="all">All Platforms</option>
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Myntra">Myntra</option>
              <option value="Croma">Croma</option>
            </select>
          </label>

          <label className="flex items-center gap-2 font-label text-label-md text-on-surface-variant">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="dropped">Price Dropped</option>
              <option value="steady">Steady</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label className="flex items-center gap-2 font-label text-label-md text-on-surface-variant">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'lowest' | 'discount')}
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="recent">Recently Added</option>
              <option value="lowest">Lowest Price</option>
              <option value="discount">Highest Discount</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => navigateTo('product-tracking')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add Product</span>
          </button>
        </div>
      </section>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <section className="bg-surface border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[24px]">search_off</span>
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              No matching tracked products
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Try clearing your platform or status filters to see all tracked items.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
          {filteredProducts.map((p) => (
            <article
              key={p.id}
              className="h-full bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      storefront
                    </span>
                    <span>{p.platform}</span>
                  </span>
                  {p.discountPercent > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                      -{p.discountPercent}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                      Steady
                    </span>
                  )}
                </div>

                <div
                  onClick={() => navigateTo('product-tracking', p.id)}
                  className="h-44 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center p-3 cursor-pointer"
                >
                  <ProductImage
                    src={p.image}
                    alt={p.title}
                    className="h-full w-full object-contain"
                  />
                </div>

                <header className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-on-surface">{p.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    Lowest recorded: {formatINR(p.lowestRecorded)} · Alert ≤{' '}
                    {formatINR(p.targetPrice)}
                  </p>
                </header>

                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {formatINR(p.price)}
                  </span>
                  {p.prevPrice > p.price && (
                    <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                      {formatINR(p.prevPrice)}
                    </span>
                  )}
                </div>
              </div>

              <footer className="flex items-center gap-gutter-sm pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => navigateTo('product-tracking', p.id)}
                  className="flex-1 text-center px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors duration-150 whitespace-nowrap"
                >
                  View Details
                </button>
                <button
                  type="button"
                  onClick={() => openAlertModal(p)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-container transition-colors duration-150 whitespace-nowrap"
                >
                  Set Alert
                </button>
                <button
                  type="button"
                  onClick={() => setPendingRemove(p)}
                  aria-label={`Remove ${p.title}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors duration-150 shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </footer>
            </article>
          ))}
        </section>
      )}

      {/* Confirmation Dialog for Destructive Remove */}
      {pendingRemove && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Remove from Tracking"
            className="bg-surface border border-outline-variant rounded-md p-gutter-lg max-w-md w-full shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">delete_outline</span>
              </span>
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">
                  Remove from Tracking?
                </h3>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Stop tracking "{pendingRemove.title}" and delete its active price alerts?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setPendingRemove(null)}
                className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-container"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  removeProduct(pendingRemove.id);
                  showToast('Product removed from tracking');
                  setPendingRemove(null);
                }}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Remove Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Set Alert Modal */}
      {editingAlertProduct && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Update Price Alert"
            className="bg-surface border border-outline-variant rounded-md p-gutter-lg max-w-md w-full shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md text-on-surface">
                Set Price Alert
              </h3>
              <button
                type="button"
                onClick={() => setEditingAlertProduct(null)}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              {editingAlertProduct.title} · Current price:{' '}
              <strong className="text-on-surface tabular-nums">
                {formatINR(editingAlertProduct.price)}
              </strong>
            </p>
            <form onSubmit={handleSaveAlert} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Target Price (₹)</span>
                <input
                  type="number"
                  min={100}
                  required
                  value={alertPriceInput}
                  onChange={(e) => setAlertPriceInput(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3 py-2.5 font-headline text-title-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Lowest recorded: {formatINR(editingAlertProduct.lowestRecorded)}
                </span>
              </label>
              <div className="flex items-center justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setEditingAlertProduct(null)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors"
                >
                  Save Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
