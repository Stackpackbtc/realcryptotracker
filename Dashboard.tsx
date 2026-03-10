import React from 'react';
import { Coin } from '../services/cryptoService';

export type WidgetType = 'price-tracker' | 'portfolio-summary' | 'ai-alerts' | 'futures-data' | 'sentiment-score' | 'market-stats';

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  config?: any;
}

export interface WalletConnection {
  address: string;
  chain: 'ethereum' | 'solana' | 'bsc' | 'polygon';
  balance?: number;
  status: 'connected' | 'disconnected';
}

interface AppContextType {
  coins: Coin[];
  portfolio: { id: string; amount: number }[];
  alerts: { id: string; targetPrice: number; type: 'above' | 'below' }[];
  widgets: DashboardWidget[];
  wallets: WalletConnection[];
  addHolding: (id: string, amount: number) => void;
  addAlert: (id: string, targetPrice: number, type: 'above' | 'below') => void;
  removeAlert: (index: number) => void;
  addWidget: (type: WidgetType, config?: any) => void;
  removeWidget: (id: string) => void;
  reorderWidgets: (startIndex: number, endIndex: number) => void;
  setWidgets: React.Dispatch<React.SetStateAction<DashboardWidget[]>>;
  connectWallet: (address: string, chain: WalletConnection['chain']) => void;
  disconnectWallet: (address: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  loading: boolean;
}

export const AppContext = React.createContext<AppContextType | undefined>(undefined);

const DEFAULT_WIDGETS: DashboardWidget[] = [
  { id: 'w1', type: 'market-stats' },
  { id: 'w2', type: 'price-tracker', config: { coinId: 'bitcoin' } },
  { id: 'w3', type: 'ai-alerts' },
  { id: 'w4', type: 'portfolio-summary' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [coins, setCoins] = React.useState<Coin[]>([]);
  const [portfolio, setPortfolio] = React.useState<{ id: string; amount: number }[]>(() => {
    const saved = localStorage.getItem('stacktracker_portfolio');
    return saved ? JSON.parse(saved) : [];
  });
  const [alerts, setAlerts] = React.useState<{ id: string; targetPrice: number; type: 'above' | 'below' }[]>(() => {
    const saved = localStorage.getItem('stacktracker_alerts');
    return saved ? JSON.parse(saved) : [];
  });
  const [widgets, setWidgets] = React.useState<DashboardWidget[]>(() => {
    const saved = localStorage.getItem('stacktracker_widgets');
    return saved ? JSON.parse(saved) : DEFAULT_WIDGETS;
  });
  const [wallets, setWallets] = React.useState<WalletConnection[]>(() => {
    const saved = localStorage.getItem('stacktracker_wallets');
    const parsed = saved ? JSON.parse(saved) : [];
    // Ensure legacy data has status
    return (parsed as any[]).map(w => ({
      ...w,
      status: w.status || 'connected'
    }));
  });
  const [theme, setTheme] = React.useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('stacktracker_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });
  const [loading, setLoading] = React.useState(true);

  const fetchCoins = async () => {
    try {
      const { getTopCoins } = await import('../services/cryptoService');
      const data = await getTopCoins();
      setCoins(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchCoins();
    const interval = setInterval(fetchCoins, 30000);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    localStorage.setItem('stacktracker_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  React.useEffect(() => {
    localStorage.setItem('stacktracker_alerts', JSON.stringify(alerts));
  }, [alerts]);

  React.useEffect(() => {
    localStorage.setItem('stacktracker_widgets', JSON.stringify(widgets));
  }, [widgets]);

  React.useEffect(() => {
    localStorage.setItem('stacktracker_wallets', JSON.stringify(wallets));
  }, [wallets]);

  React.useEffect(() => {
    localStorage.setItem('stacktracker_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const addHolding = (id: string, amount: number) => {
    setPortfolio(prev => {
      const existing = prev.find(p => p.id === id);
      if (existing) {
        return prev.map(p => p.id === id ? { ...p, amount: p.amount + amount } : p);
      }
      return [...prev, { id, amount }];
    });
  };

  const addAlert = (id: string, targetPrice: number, type: 'above' | 'below') => {
    setAlerts(prev => [...prev, { id, targetPrice, type }]);
  };

  const removeAlert = (index: number) => {
    setAlerts(prev => prev.filter((_, i) => i !== index));
  };

  const addWidget = (type: WidgetType, config?: any) => {
    setWidgets(prev => [...prev, { id: `w-${Date.now()}`, type, config }]);
  };

  const removeWidget = (id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
  };

  const reorderWidgets = (startIndex: number, endIndex: number) => {
    setWidgets(prev => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return result;
    });
  };

  const connectWallet = (address: string, chain: WalletConnection['chain']) => {
    setWallets(prev => {
      if (prev.find(w => w.address === address)) return prev;
      return [...prev, { address, chain, balance: Math.random() * 10, status: 'connected' }]; // Mock balance
    });
  };

  const disconnectWallet = (address: string) => {
    setWallets(prev => prev.filter(w => w.address !== address));
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <AppContext.Provider value={{ 
      coins, portfolio, alerts, widgets, wallets,
      addHolding, addAlert, removeAlert, 
      addWidget, removeWidget, reorderWidgets, setWidgets,
      connectWallet, disconnectWallet,
      theme, toggleTheme,
      loading 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = React.useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
