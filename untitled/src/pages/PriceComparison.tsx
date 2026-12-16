import React from 'react';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { ProductImage } from '../components/ProductImage';

export const PriceComparison: React.FC = () => {
  const { products, activeProduct, setActiveProductId, showToast } = usePricePulse();

  return (
    <>
      {/* Product Selector Header */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <ProductImage
            src={activeProduct.image}
            alt={activeProduct.title}
            className="w-16 h-16 rounded object-contain bg-surface-container-low border border-outline-variant p-1.5 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-headline text-headline-lg text-on-surface truncate">
              {activeProduct.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Comparing live prices across {activeProduct.offers.length} verified Indian retailers •
              Save up to{' '}
              <strong className="text-on-surface tabular-nums">
                {formatINR(activeProduct.comparisonSavings)}
              </strong>
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 font-label text-label-md text-on-surface-variant self-start md:self-auto shrink-0">
          <span className="whitespace-nowrap">Switch Product:</span>
          <select
            value={activeProduct.id}
            onChange={(e) => setActiveProductId(e.target.value)}
            className="rounded border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* Cross-Platform Comparison Table */}
      <section className="bg-surface border border-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Platform
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Product Image
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Product Price
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Discount
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Availability
                </th>
                <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant">
                  Last Updated
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3.5 font-label text-label-md text-on-surface-variant text-right"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {activeProduct.offers.map((offer) => (
                <tr
                  key={offer.platform}
                  className={`${
                    offer.best ? 'bg-success-container/25' : 'hover:bg-surface-container-low'
                  } transition-colors duration-150`}
                >
                  <td className="px-gutter-md py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded bg-surface-container flex items-center justify-center font-headline text-label-md text-on-surface border border-outline-variant shrink-0">
                        {offer.platform[0]}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-on-surface whitespace-nowrap">
                          {offer.platform}
                        </span>
                        {offer.best && (
                          <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm w-fit whitespace-nowrap">
                            Best Deal
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-gutter-md py-4">
                    <ProductImage
                      src={activeProduct.image}
                      alt={activeProduct.title}
                      className="w-12 h-12 rounded object-contain bg-surface border border-outline-variant p-1"
                    />
                  </td>
                  <td className="px-gutter-md py-4 font-headline text-headline-md text-on-surface tabular-nums whitespace-nowrap">
                    {formatINR(offer.price)}
                  </td>
                  <td className="px-gutter-md py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap ${
                        offer.best
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-primary-container text-on-primary-container'
                      }`}
                    >
                      {offer.discountLabel}
                    </span>
                  </td>
                  <td className="px-gutter-md py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-body text-body-sm whitespace-nowrap ${
                        offer.stock === 'In Stock'
                          ? 'text-on-success-container'
                          : offer.stock === 'Limited Stock'
                            ? 'text-on-warning-container'
                            : 'text-on-error-container'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          offer.stock === 'In Stock'
                            ? 'bg-success'
                            : offer.stock === 'Limited Stock'
                              ? 'bg-warning'
                              : 'bg-error'
                        }`}
                      />
                      <span>{offer.stock}</span>
                    </span>
                  </td>
                  <td className="px-gutter-md py-4 font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                    {offer.updated}
                  </td>
                  <td className="px-gutter-md py-4 text-right">
                    <a
                      href={offer.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        showToast(
                          `Opening ${offer.platform} listing for ${activeProduct.title} (${formatINR(
                            offer.price
                          )})`
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
                        offer.best
                          ? 'bg-primary text-on-primary hover:bg-secondary'
                          : 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span>Visit Store</span>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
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
