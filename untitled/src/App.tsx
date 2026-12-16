import React from 'react';
import { AppShell } from './components/AppShell';
import { PricePulseProvider, usePricePulse } from './context/PricePulseContext';
import { DashboardOverview } from './pages/DashboardOverview';
import { MyTrackedProducts } from './pages/MyTrackedProducts';
import { PriceComparison } from './pages/PriceComparison';
import { PriceHistory } from './pages/PriceHistory';
import { ProductTracking } from './pages/ProductTracking';

const PricePulseRouter: React.FC = () => {
  const { page } = usePricePulse();

  switch (page) {
    case 'overview':
      return <DashboardOverview />;
    case 'product-tracking':
      return <ProductTracking />;
    case 'my-products':
      return <MyTrackedProducts />;
    case 'price-comparison':
      return <PriceComparison />;
    case 'price-history':
      return <PriceHistory />;
    default:
      return <DashboardOverview />;
  }
};

export default function App() {
  return (
    <PricePulseProvider>
      <AppShell>
        <PricePulseRouter />
      </AppShell>
    </PricePulseProvider>
  );
}
