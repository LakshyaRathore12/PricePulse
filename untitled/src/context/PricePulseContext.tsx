import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  PRODUCT_IMAGES,
} from '../data/initialData';
import {
  NavPage,
  NotificationItem,
  PlatformName,
  PriceAlert,
  ScraperSettings,
  TrackedProduct,
} from '../types/pricepulse';

interface PricePulseContextValue {
  page: NavPage;
  setPage: (page: NavPage) => void;
  navigateTo: (page: NavPage, productId?: string) => void;
  products: TrackedProduct[];
  activeProductId: string;
  setActiveProductId: (id: string) => void;
  activeProduct: TrackedProduct;
  alerts: PriceAlert[];
  activeAlertsCount: number;
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  settings: ScraperSettings;
  updateSettings: (next: Partial<ScraperSettings>) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  trackUrl: (url: string) => TrackedProduct;
  setTargetAlert: (productId: string, targetPrice: number) => void;
  toggleAlert: (alertId: string) => void;
  deleteAlert: (alertId: string) => void;
  removeProduct: (productId: string) => void;
  alertsDrawerOpen: boolean;
  setAlertsDrawerOpen: (open: boolean) => void;
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
}

const PricePulseContext = createContext<PricePulseContextValue | null>(null);

const STORAGE_KEYS = {
  products: 'pricepulse_products_v2',
  alerts: 'pricepulse_alerts_v1',
  settings: 'pricepulse_settings_v1',
};

export function formatINR(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

function parsePlatformFromUrl(url: string): { platform: PlatformName; label: string } {
  const lower = url.toLowerCase();
  if (lower.includes('flipkart')) return { platform: 'Flipkart', label: 'Flipkart' };
  if (lower.includes('myntra')) return { platform: 'Myntra', label: 'Myntra' };
  if (lower.includes('croma')) return { platform: 'Croma', label: 'Croma' };
  return { platform: 'Amazon', label: 'Amazon India' };
}

function titleFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname
      .split('/')
      .filter((s) => s && s !== 'dp' && s !== 'p' && !/^B0[A-Z0-9]+$/i.test(s) && !/^itm/i.test(s));
    const candidate = segments[segments.length - 1] || segments[0] || '';
    if (candidate.length > 3) {
      return candidate
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .slice(0, 48);
    }
  } catch {
    // Fallback if non-standard URL string
  }
  return 'Tracked Electronics Item';
}

export const PricePulseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<NavPage>('overview');
  const [products, setProducts] = useState<TrackedProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.products);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PRODUCTS;
  });

  const [alerts, setAlerts] = useState<PriceAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.alerts);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_ALERTS;
  });

  const [settings, setSettings] = useState<ScraperSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      if (saved) return { ...INITIAL_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return INITIAL_SETTINGS;
  });

  const [activeProductId, setActiveProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = useCallback((targetPage: NavPage, productId?: string) => {
    if (productId) setActiveProductId(productId);
    setPage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeProduct =
    products.find((p) => p.id === activeProductId) || products[0] || INITIAL_PRODUCTS[0];

  const trackUrl = useCallback(
    (rawUrl: string): TrackedProduct => {
      const lower = rawUrl.toLowerCase();
      // Match existing known catalog entries first for faithful demo behavior
      const matchedKnown =
        (lower.includes('iphone') && products.find((p) => p.id === 'iphone-16')) ||
        (lower.includes('sony') && products.find((p) => p.id === 'sony-xm5')) ||
        (lower.includes('macbook') && products.find((p) => p.id === 'macbook-air-m4')) ||
        ((lower.includes('samsung') || lower.includes('galaxy')) &&
          products.find((p) => p.id === 'galaxy-s25')) ||
        (lower.includes('boat') && products.find((p) => p.id === 'boat-airdopes'));

      if (matchedKnown) {
        const updated = { ...matchedKnown, url: rawUrl, lastUpdated: 'Just now' };
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setActiveProductId(updated.id);
        return updated;
      }

      // Otherwise check if exact URL already tracked
      const existingByUrl = products.find((p) => p.url.toLowerCase() === lower);
      if (existingByUrl) {
        setActiveProductId(existingByUrl.id);
        return existingByUrl;
      }

      // Create a newly scraped product entry
      const { platform, label } = parsePlatformFromUrl(rawUrl);
      const parsedTitle = titleFromUrl(rawUrl);
      const basePrice = 18990;
      const origPrice = 24990;
      const lowest = 17490;
      const target = 16990;
      const newProd: TrackedProduct = {
        id: `custom-${Date.now()}`,
        title: parsedTitle,
        fullTitle: parsedTitle,
        platform,
        platformLabel: label,
        url: rawUrl,
        price: basePrice,
        prevPrice: 21490,
        originalPrice: origPrice,
        lowestRecorded: lowest,
        highestRecorded: origPrice,
        avg30Day: 20450,
        discountPercent: 11.6,
        status: 'dropped',
        lastUpdated: 'Just now',
        droppedAgo: 'Just now',
        dropAmount: 2500,
        targetPrice: target,
        alertActive: true,
        image:
          lower.includes('headphone') || lower.includes('audio')
            ? PRODUCT_IMAGES.sonyXm5
            : lower.includes('laptop')
              ? PRODUCT_IMAGES.macbookAir
              : PRODUCT_IMAGES.iphone16,
        comparisonSavings: 2500,
        offers: [
          {
            platform: label,
            price: basePrice,
            discountLabel: '24.0% OFF',
            stock: 'In Stock',
            updated: 'Just now',
            best: true,
            storeUrl: rawUrl,
          },
          {
            platform: platform === 'Amazon' ? 'Flipkart' : 'Amazon India',
            price: basePrice + 1500,
            discountLabel: '18.0% OFF',
            stock: 'In Stock',
            updated: '5 mins ago',
            best: false,
            storeUrl: 'https://www.flipkart.com',
          },
          {
            platform: 'Croma',
            price: basePrice + 2500,
            discountLabel: '14.0% OFF',
            stock: 'Limited Stock',
            updated: '12 mins ago',
            best: false,
            storeUrl: 'https://www.croma.com',
          },
        ],
        history: {
          '7d': {
            labels: ['Dec 5', 'Dec 6', 'Dec 7', 'Dec 8', 'Dec 9', 'Dec 10', 'Dec 11'],
            values: [21990, 21490, 21490, 20990, 19990, 19490, basePrice],
          },
          '30d': {
            labels: ['Nov 12', 'Nov 16', 'Nov 20', 'Nov 24', 'Nov 28', 'Dec 2', 'Dec 6', 'Dec 11'],
            values: [24990, 23990, 22490, 21990, 20990, 20490, 19990, basePrice],
          },
          '90d': {
            labels: ['Sep 15', 'Sep 30', 'Oct 15', 'Oct 30', 'Nov 15', 'Nov 30', 'Dec 11'],
            values: [24990, 24990, 23490, 22490, 21990, 20490, basePrice],
          },
          '1y': {
            labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
            values: [24990, 23990, 22990, 21990, 22490, 17490, basePrice],
          },
        },
        changeLog: [
          {
            date: 'Dec 11, 2026',
            price: basePrice,
            changeLabel: '-₹2,500 (-11.6%)',
            isIncrease: false,
            note: 'Initial live scraper capture',
          },
        ],
      };

      setProducts((prev) => [newProd, ...prev]);
      setAlerts((prev) => [
        {
          id: `al-${Date.now()}`,
          productId: newProd.id,
          productTitle: newProd.title,
          platform: newProd.platformLabel,
          currentPrice: newProd.price,
          targetPrice: newProd.targetPrice,
          enabled: true,
          channel: 'Email & Push',
        },
        ...prev,
      ]);
      setActiveProductId(newProd.id);
      return newProd;
    },
    [products]
  );

  const setTargetAlert = useCallback(
    (productId: string, targetPrice: number) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, targetPrice, alertActive: true } : p))
      );

      setAlerts((prev) => {
        const idx = prev.findIndex((a) => a.productId === productId);
        if (idx >= 0) {
          return prev.map((a, i) => (i === idx ? { ...a, targetPrice, enabled: true } : a));
        }
        const prod = products.find((p) => p.id === productId);
        if (!prod) return prev;
        return [
          {
            id: `al-${Date.now()}`,
            productId,
            productTitle: prod.title,
            platform: prod.platformLabel,
            currentPrice: prod.price,
            targetPrice,
            enabled: true,
            channel: 'Email & Push',
          },
          ...prev,
        ];
      });
    },
    [products]
  );

  const toggleAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, enabled: !a.enabled } : a)));
  }, []);

  const deleteAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const removeProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== productId);
        if (activeProductId === productId && next.length > 0) {
          setActiveProductId(next[0].id);
        }
        return next;
      });
      setAlerts((prev) => prev.filter((a) => a.productId !== productId));
    },
    [activeProductId]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback((next: Partial<ScraperSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  }, []);

  const activeAlertsCount = alerts.filter((a) => a.enabled).length;
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <PricePulseContext.Provider
      value={{
        page,
        setPage,
        navigateTo,
        products,
        activeProductId,
        setActiveProductId,
        activeProduct,
        alerts,
        activeAlertsCount,
        notifications,
        unreadNotificationsCount,
        markAllNotificationsRead,
        settings,
        updateSettings,
        globalSearch,
        setGlobalSearch,
        toastMessage,
        showToast,
        trackUrl,
        setTargetAlert,
        toggleAlert,
        deleteAlert,
        removeProduct,
        alertsDrawerOpen,
        setAlertsDrawerOpen,
        settingsModalOpen,
        setSettingsModalOpen,
      }}
    >
      {children}
    </PricePulseContext.Provider>
  );
};

export function usePricePulse(): PricePulseContextValue {
  const ctx = useContext(PricePulseContext);
  if (!ctx) throw new Error('usePricePulse must be used within PricePulseProvider');
  return ctx;
}
