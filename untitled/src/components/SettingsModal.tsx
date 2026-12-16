import React from 'react';
import { usePricePulse } from '../context/PricePulseContext';
import { PlatformName } from '../types/pricepulse';

export const SettingsModal: React.FC = () => {
  const { settings, updateSettings, settingsModalOpen, setSettingsModalOpen, showToast } =
    usePricePulse();

  if (!settingsModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsModalOpen(false);
    showToast('Account & scraper settings updated');
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Account & Scraper Settings"
        className="bg-surface border border-outline-variant rounded-md p-gutter-lg max-w-md w-full shadow-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded bg-primary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                settings
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Account & Scraper Settings
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Arjun Mehta · Pro Plan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            aria-label="Close settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Scraper Sync Frequency
            </span>
            <select
              value={settings.syncIntervalMinutes}
              onChange={(e) => updateSettings({ syncIntervalMinutes: Number(e.target.value) })}
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value={5}>Every 5 minutes (Pro Instant)</option>
              <option value={15}>Every 15 minutes (Recommended)</option>
              <option value={60}>Every 1 hour</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Preferred Default Retailer
            </span>
            <select
              value={settings.preferredStore}
              onChange={(e) =>
                updateSettings({ preferredStore: e.target.value as PlatformName | 'All' })
              }
              className="rounded border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <option value="All">All Verified Indian Retailers</option>
              <option value="Amazon">Amazon India</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Croma">Croma</option>
              <option value="Myntra">Myntra</option>
            </select>
          </label>

          <div className="flex flex-col gap-2 pt-1">
            <span className="font-label text-label-md text-on-surface">Alert Channels</span>
            <label className="flex items-center justify-between p-2.5 rounded border border-outline-variant bg-surface-container-low cursor-pointer">
              <span className="font-body text-body-md text-on-surface">Email Drop Digests</span>
              <input
                type="checkbox"
                checked={settings.emailAlerts}
                onChange={(e) => updateSettings({ emailAlerts: e.target.checked })}
                className="rounded border-outline text-primary focus:ring-primary"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 rounded border border-outline-variant bg-surface-container-low cursor-pointer">
              <span className="font-body text-body-md text-on-surface">Instant Browser Push</span>
              <input
                type="checkbox"
                checked={settings.pushAlerts}
                onChange={(e) => updateSettings({ pushAlerts: e.target.checked })}
                className="rounded border-outline text-primary focus:ring-primary"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => setSettingsModalOpen(false)}
              className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
