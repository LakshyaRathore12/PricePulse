import React from 'react';
import { formatINR, usePricePulse } from '../context/PricePulseContext';

export const PriceAlertsDrawer: React.FC = () => {
  const {
    alerts,
    alertsDrawerOpen,
    setAlertsDrawerOpen,
    toggleAlert,
    deleteAlert,
    navigateTo,
    showToast,
  } = usePricePulse();

  if (!alertsDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-inverse-surface/40"
        onClick={() => setAlertsDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Active Price Alerts"
        className="relative z-10 w-full max-w-md bg-surface h-full border-l border-outline-variant shadow-xl flex flex-col"
      >
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-primary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                notifications_active
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Price Alerts</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {alerts.filter((a) => a.enabled).length} active watchers monitoring targets
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAlertsDrawerOpen(false)}
            aria-label="Close alerts panel"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-outline-variant p-gutter-md">
          {alerts.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-[24px]">notifications_off</span>
              </span>
              <p className="font-headline text-title-md text-on-surface">No price alerts configured</p>
              <p className="font-body text-body-sm text-on-surface-variant max-w-xs">
                Set target prices on any tracked product to receive instant drop notifications.
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const diff = alert.currentPrice - alert.targetPrice;
              return (
                <div key={alert.id} className="py-3.5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo('product-tracking', alert.productId);
                        setAlertsDrawerOpen(false);
                      }}
                      className="text-left group"
                    >
                      <p className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors">
                        {alert.productTitle}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {alert.platform} · {alert.channel}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={alert.enabled}
                        aria-label={`Toggle alert for ${alert.productTitle}`}
                        onClick={() => {
                          toggleAlert(alert.id);
                          showToast(
                            `${alert.enabled ? 'Paused' : 'Enabled'} alert for ${alert.productTitle}`
                          );
                        }}
                        className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors ${
                          alert.enabled ? 'bg-primary' : 'bg-surface-container-high'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-surface transition-transform ${
                            alert.enabled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteAlert(alert.id);
                          showToast('Price alert removed');
                        }}
                        aria-label={`Delete alert for ${alert.productTitle}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-body-sm bg-surface-container-low border border-outline-variant rounded px-3 py-2">
                    <span className="text-on-surface-variant">
                      Current:{' '}
                      <strong className="text-on-surface tabular-nums">
                        {formatINR(alert.currentPrice)}
                      </strong>
                    </span>
                    <span className="text-on-surface-variant">
                      Target:{' '}
                      <strong className="text-primary tabular-nums">
                        ≤ {formatINR(alert.targetPrice)}
                      </strong>
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      {diff > 0 ? `${formatINR(diff)} away` : 'Target met'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-gutter-md border-t border-outline-variant bg-surface-container-low">
          <button
            type="button"
            onClick={() => {
              navigateTo('product-tracking');
              setAlertsDrawerOpen(false);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_alert
            </span>
            <span>Create New Price Alert</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
