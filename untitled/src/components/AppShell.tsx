import React, { useState, useRef, useEffect } from 'react';
import { USER_AVATAR } from '../data/initialData';
import { formatINR, usePricePulse } from '../context/PricePulseContext';
import { NavPage } from '../types/pricepulse';
import { ProductImage } from './ProductImage';
import { PriceAlertsDrawer } from './PriceAlertsDrawer';
import { SettingsModal } from './SettingsModal';

const NAV_ITEMS: { id: NavPage; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'product-tracking', label: 'Product Tracking', icon: 'add_link' },
  { id: 'my-products', label: 'My Tracked Products', icon: 'inventory_2' },
  { id: 'price-comparison', label: 'Price Comparison', icon: 'compare_arrows' },
  { id: 'price-history', label: 'Price History', icon: 'show_chart' },
];

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  'product-tracking': 'Product Tracking',
  'my-products': 'My Tracked Products',
  'price-comparison': 'Price Comparison',
  'price-history': 'Price History',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    page,
    navigateTo,
    products,
    activeAlertsCount,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    globalSearch,
    setGlobalSearch,
    toastMessage,
    showToast,
    setAlertsDrawerOpen,
    setSettingsModalOpen,
  } = usePricePulse();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches =
    globalSearch.trim().length > 0
      ? products.filter(
          (p) =>
            p.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
            p.platform.toLowerCase().includes(globalSearch.toLowerCase())
        )
      : [];

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 min-h-screen bg-surface border-r border-outline-variant flex flex-col justify-between transform transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg p-gutter-lg">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => {
              navigateTo('overview');
              setSidebarOpen(false);
            }}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                monitoring
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface leading-none">
                PricePulse
              </span>
              <span className="font-body text-body-sm text-on-surface-variant mt-0.5">
                Smart Price Tracker
              </span>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigateTo(item.id);
                    setSidebarOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-150 text-left whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[20px] shrink-0"
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setAlertsDrawerOpen(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-label-lg transition-colors duration-150 text-left whitespace-nowrap"
            >
              <span className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  notifications_active
                </span>
                <span>Price Alerts</span>
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm tabular-nums">
                {activeAlertsCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-gutter-lg border-t border-outline-variant flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              setSettingsModalOpen(true);
              setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-label-lg transition-colors duration-150 text-left"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              settings
            </span>
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Signed out of PricePulse session')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label text-label-lg transition-colors duration-150 text-left"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant text-on-surface hover:bg-surface-container shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <h1 className="font-headline text-headline-md text-on-surface truncate">
              {PAGE_TITLES[page]}
            </h1>
          </div>

          <div className="flex items-center gap-gutter-md">
            {/* Search Input */}
            <div ref={searchRef} className="hidden sm:flex items-center relative w-64">
              <span
                className="material-symbols-outlined text-outline text-[18px] absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search tracked products..."
                aria-label="Search tracked products"
                className="w-full rounded border border-outline-variant bg-surface-container-low pl-9 pr-3 py-1.5 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />

              {/* Quick Search Results Popover when outside My Products */}
              {searchFocused && page !== 'my-products' && globalSearch.trim().length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-outline-variant rounded-md shadow-lg z-50 overflow-hidden">
                  {searchMatches.length === 0 ? (
                    <div className="p-3 font-body text-body-sm text-on-surface-variant">
                      No matching products found.
                    </div>
                  ) : (
                    <div className="divide-y divide-outline-variant max-h-64 overflow-y-auto">
                      {searchMatches.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            navigateTo('product-tracking', prod.id);
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 p-2.5 hover:bg-surface-container-low text-left transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ProductImage
                              src={prod.image}
                              alt={prod.title}
                              className="w-8 h-8 rounded object-contain border border-outline-variant shrink-0 bg-surface"
                            />
                            <div className="min-w-0">
                              <p className="font-label text-label-md text-on-surface truncate">
                                {prod.title}
                              </p>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {prod.platform}
                              </p>
                            </div>
                          </div>
                          <span className="font-headline text-label-md text-on-surface tabular-nums shrink-0">
                            {formatINR(prod.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell + Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface border border-outline-variant rounded-md shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
                    <span className="font-headline text-title-md text-on-surface">
                      Price Drop Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        showToast('All notifications marked as read');
                      }}
                      className="font-label text-label-sm text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-outline-variant max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          navigateTo('price-history', n.productId);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors flex flex-col gap-0.5 ${
                          n.read ? 'opacity-75' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-md text-on-surface">
                            {n.title}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant shrink-0">
                            {n.timeAgo}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-outline-variant">
              <ProductImage
                src={USER_AVATAR}
                alt="Arjun Mehta"
                fallbackIcon="person"
                className="w-8 h-8 rounded-full object-cover border border-outline-variant shrink-0"
              />
              <div className="hidden md:flex flex-col">
                <span className="font-label text-label-md text-on-surface leading-tight whitespace-nowrap">
                  Arjun Mehta
                </span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight whitespace-nowrap">
                  Pro Plan
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg">
          {children}
        </main>
      </div>

      {/* Drawers & Modals */}
      <PriceAlertsDrawer />
      <SettingsModal />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-md shadow-lg flex items-center gap-2.5 font-body text-body-md"
        >
          <span
            className="material-symbols-outlined text-primary-container text-[20px]"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
