export type NavPage =
  | 'overview'
  | 'product-tracking'
  | 'my-products'
  | 'price-comparison'
  | 'price-history';

export type PlatformName = 'Amazon' | 'Flipkart' | 'Myntra' | 'Croma';

export type StockStatus = 'In Stock' | 'Limited Stock' | 'Out of Stock';

export type DateRangeKey = '7d' | '30d' | '90d' | '1y';

export interface PlatformOffer {
  platform: string;
  price: number;
  discountLabel: string;
  stock: StockStatus;
  updated: string;
  best: boolean;
  storeUrl: string;
}

export interface PriceChangeLogEntry {
  date: string;
  price: number;
  changeLabel: string;
  isIncrease: boolean;
  note: string;
}

export interface HistorySeries {
  labels: string[];
  values: number[];
}

export interface TrackedProduct {
  id: string;
  title: string;
  fullTitle: string;
  platform: PlatformName;
  platformLabel: string;
  url: string;
  price: number;
  prevPrice: number;
  originalPrice: number;
  lowestRecorded: number;
  highestRecorded: number;
  avg30Day: number;
  discountPercent: number;
  status: 'dropped' | 'steady';
  lastUpdated: string;
  droppedAgo?: string;
  dropAmount?: number;
  targetPrice: number;
  alertActive: boolean;
  image: string;
  comparisonSavings: number;
  offers: PlatformOffer[];
  history: Record<DateRangeKey, HistorySeries>;
  changeLog: PriceChangeLogEntry[];
}

export interface PriceAlert {
  id: string;
  productId: string;
  productTitle: string;
  platform: string;
  currentPrice: number;
  targetPrice: number;
  enabled: boolean;
  channel: 'Email & Push' | 'Email Only' | 'Push Only';
}

export interface NotificationItem {
  id: string;
  productId: string;
  title: string;
  detail: string;
  timeAgo: string;
  read: boolean;
}

export interface ScraperSettings {
  syncIntervalMinutes: number;
  emailAlerts: boolean;
  pushAlerts: boolean;
  preferredStore: PlatformName | 'All';
  currency: 'INR';
}
