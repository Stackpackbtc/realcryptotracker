@import "tailwindcss";

@theme {
  --color-neon-blue: #00f2ff;
  --color-neon-purple: #bc13fe;
  --color-neon-green: #39ff14;
  --color-cyber-dark: #050505;
  --color-cyber-gray: #1a1a1a;
  
  --color-bg-primary: var(--bg-primary);
  --color-text-primary: var(--text-primary);
  --color-panel-bg: var(--panel-bg);
  --color-border-subtle: var(--border-subtle);

  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

:root.dark {
  --bg-primary: #050505;
  --text-primary: #ffffff;
  --panel-bg: rgba(255, 255, 255, 0.05);
  --border-subtle: rgba(255, 255, 255, 0.1);
}

:root.light {
  --bg-primary: #f8fafc;
  --text-primary: #0f172a;
  --panel-bg: rgba(255, 255, 255, 0.8);
  --border-subtle: rgba(0, 0, 0, 0.1);
}

@layer base {
  body {
    @apply bg-bg-primary text-text-primary font-sans overflow-x-hidden transition-colors duration-300;
    background-image: 
      radial-gradient(circle at 50% 0%, rgba(188, 19, 254, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 0% 100%, rgba(0, 242, 255, 0.05) 0%, transparent 50%);
    background-attachment: fixed;
  }
}

@layer components {
  .glass-panel {
    @apply bg-panel-bg backdrop-blur-xl border border-border-subtle rounded-2xl;
  }
  
  .neon-border-blue {
    @apply border-neon-blue/50 shadow-[0_0_15px_rgba(0,242,255,0.3)];
  }
  
  .neon-border-purple {
    @apply border-neon-purple/50 shadow-[0_0_15px_rgba(188,19,254,0.3)];
  }

  .neon-text-blue {
    @apply text-neon-blue drop-shadow-[0_0_8px_rgba(0,242,255,0.8)];
  }

  .neon-text-green {
    @apply text-neon-green drop-shadow-[0_0_8px_rgba(57,255,20,0.8)];
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  @apply bg-cyber-dark;
}

::-webkit-scrollbar-thumb {
  @apply bg-neon-blue/20 rounded-full hover:bg-neon-blue/40 transition-colors;
}

@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.grid-background {
  background-size: 40px 40px;
  background-image: linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px);
}

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getMarketInsights(marketData: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following cryptocurrency market data and provide a concise, futuristic market summary, sentiment analysis, and trend predictions for a professional trader dashboard. 
      
      Data: ${JSON.stringify(marketData)}
      
      Format the response as JSON with the following structure:
      {
        "summary": "string",
        "sentiment": "Bullish" | "Bearish" | "Neutral",
        "sentimentScore": number (0-100),
        "predictions": ["string", "string"],
        "whaleActivity": "string"
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            sentimentScore: { type: Type.NUMBER },
            predictions: { type: Type.ARRAY, items: { type: Type.STRING } },
            whaleActivity: { type: Type.STRING }
          },
          required: ["summary", "sentiment", "sentimentScore", "predictions", "whaleActivity"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Insights Error:", error);
    return {
      summary: "AI analysis offline. Market signals remain volatile.",
      sentiment: "Neutral",
      sentimentScore: 50,
      predictions: ["Volatility expected in major pairs", "Watch for whale accumulation"],
      whaleActivity: "Moderate activity detected in stablecoin inflows."
    };
  }
}

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  circulating_supply: number;
  sparkline_in_7d?: { price: number[] };
}

export async function getTopCoins(limit = 100): Promise<Coin[]> {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true&price_change_percentage=24h`
    );
    if (!response.ok) throw new Error("Failed to fetch market data");
    return await response.json();
  } catch (error) {
    console.error("Crypto API Error:", error);
    return [];
  }
}

export async function getCoinHistory(id: string, days = 7) {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`
    );
    if (!response.ok) throw new Error("Failed to fetch history");
    const data = await response.json();
    return data.prices.map(([time, price]: [number, number]) => ({
      time,
      price,
    }));
  } catch (error) {
    console.error("History API Error:", error);
    return [];
  }
}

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

import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Bell, 
  Zap, 
  TrendingUp, 
  Settings,
  Menu,
  X,
  Cpu
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activeSection: string;
  setActiveSection: (section: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeSection, setActiveSection }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Terminal', icon: LayoutDashboard },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'insights', label: 'AI Insights', icon: Cpu },
    { id: 'futures', label: 'Futures', icon: Zap },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row grid-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-panel m-4 border-white/5 sticky top-4 h-[calc(100vh-2rem)] z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-neon-blue rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(0,242,255,0.5)]">
            <TrendingUp className="text-cyber-dark" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter neon-text-blue">STACKTRACKER</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group",
                activeSection === item.id 
                  ? "bg-neon-blue/10 text-neon-blue border border-neon-blue/20" 
                  : "text-text-primary/50 hover:text-text-primary hover:bg-white/5"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-transform group-hover:scale-110",
                activeSection === item.id && "drop-shadow-[0_0_8px_rgba(0,242,255,0.5)]"
              )} />
              <span className="font-medium text-sm">{item.label}</span>
              {activeSection === item.id && (
                <motion.div 
                  layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-neon-blue shadow-[0_0_10px_rgba(0,242,255,1)]"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="glass-panel p-4 bg-neon-purple/5 border-neon-purple/20">
            <p className="text-[10px] uppercase tracking-widest text-neon-purple font-bold mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse shadow-[0_0_8px_rgba(57,255,20,1)]" />
              <span className="text-xs text-text-primary/70 font-mono">NEURAL_LINK_ACTIVE</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 glass-panel m-2 border-white/5 z-50">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-neon-blue" />
          <span className="font-bold tracking-tighter text-neon-blue">STACKTRACKER</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden fixed inset-0 bg-bg-primary/95 z-40 pt-20 px-6"
        >
          <nav className="space-y-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-xl",
                  activeSection === item.id ? "bg-neon-blue/10 text-neon-blue" : "text-text-primary/60"
                )}
              >
                <item.icon size={24} />
                <span className="text-lg font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </motion.div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';

interface ChartProps {
  data: { time: number; price: number }[];
  color?: string;
  height?: number;
  showAxes?: boolean;
}

export const CryptoChart: React.FC<ChartProps> = ({ 
  data, 
  color = "#00f2ff", 
  height = 300,
  showAxes = true 
}) => {
  if (!data || data.length === 0) return <div className="flex items-center justify-center h-full text-white/20">No data available</div>;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          {showAxes && (
            <>
              <XAxis 
                dataKey="time" 
                hide 
              />
              <YAxis 
                domain={['auto', 'auto']} 
                orientation="right"
                tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
            </>
          )}
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(5, 5, 5, 0.8)', 
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              backdropFilter: 'blur(10px)'
            }}
            itemStyle={{ color: color }}
            labelStyle={{ display: 'none' }}
            formatter={(value: number) => [`$${value.toLocaleString()}`, 'Price']}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

import React from 'react';
import { useApp, WidgetType } from '../context/AppContext';
import { DashboardWidgetWrapper } from '../components/DashboardWidgets';
import { motion, Reorder } from 'motion/react';
import { 
  ArrowUpRight, ArrowDownRight, Activity, Globe, Zap, Shield, TrendingUp, Cpu, 
  Settings2, Plus, Check 
} from 'lucide-react';

export const Dashboard = () => {
  const { 
    coins, loading, widgets, addWidget, removeWidget, setWidgets 
  } = useApp();
  const [isCustomizing, setIsCustomizing] = React.useState(false);
  const [showAddMenu, setShowAddMenu] = React.useState(false);

  const availableWidgets: { type: WidgetType; label: string }[] = [
    { type: 'market-stats', label: 'Market Stats' },
    { type: 'price-tracker', label: 'Price Tracker' },
    { type: 'ai-alerts', label: 'AI Alerts' },
    { type: 'portfolio-summary', label: 'Portfolio Summary' },
    { type: 'futures-data', label: 'Futures Data' },
    { type: 'sentiment-score', label: 'Sentiment Score' },
  ];

  if (loading) return <div className="flex items-center justify-center h-96 font-mono text-neon-blue">INITIALIZING_SYSTEM...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight neon-text-blue">COMMAND_CENTER</h2>
          <p className="text-xs text-text-primary/40 font-mono">TERMINAL_ID: ST-882-X</p>
        </div>
        <div className="flex gap-2">
          {isCustomizing ? (
            <>
              <div className="relative">
                <button 
                  onClick={() => setShowAddMenu(!showAddMenu)}
                  className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-white/10 transition-all"
                >
                  <Plus size={14} /> ADD_WIDGET
                </button>
                {showAddMenu && (
                  <div className="absolute top-full right-0 mt-2 w-48 glass-panel border-white/10 p-2 z-50 shadow-2xl">
                    {availableWidgets.map(w => (
                      <button
                        key={w.type}
                        onClick={() => {
                          addWidget(w.type);
                          setShowAddMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 rounded-lg transition-colors"
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button 
                onClick={() => setIsCustomizing(false)}
                className="flex items-center gap-2 bg-neon-green text-cyber-dark px-4 py-2 rounded-xl font-bold text-xs shadow-[0_0_15px_rgba(57,255,20,0.4)]"
              >
                <Check size={14} /> SAVE_LAYOUT
              </button>
            </>
          ) : (
            <button 
              onClick={() => setIsCustomizing(true)}
              className="flex items-center gap-2 bg-white/5 border border-white/10 text-white/60 px-4 py-2 rounded-xl font-bold text-xs hover:text-white hover:bg-white/10 transition-all"
            >
              <Settings2 size={14} /> CUSTOMIZE
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Widget Grid */}
      <Reorder.Group 
        axis="y" 
        values={widgets} 
        onReorder={setWidgets}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {widgets.map((widget, index) => (
          <Reorder.Item 
            key={widget.id} 
            value={widget}
            dragListener={isCustomizing}
            className="h-full"
          >
            <DashboardWidgetWrapper 
              id={widget.id}
              type={widget.type}
              config={widget.config}
              isCustomizing={isCustomizing}
              onRemove={() => removeWidget(widget.id)}
            />
          </Reorder.Item>
        ))}
      </Reorder.Group>

      {/* Main Market View (Static for now, could be a widget too) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary/60">Live Market Feed</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-text-primary/30 border-b border-white/5">
                    <th className="px-6 py-3 font-medium">Asset</th>
                    <th className="px-6 py-3 font-medium text-right">Price</th>
                    <th className="px-6 py-3 font-medium text-right">24h Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {coins.slice(0, 6).map((coin) => (
                    <tr key={coin.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                          <span className="text-sm font-bold">{coin.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-sm">
                        ${coin.current_price.toLocaleString()}
                      </td>
                      <td className={`px-6 py-4 text-right text-sm font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-neon-green' : 'text-red-500'}`}>
                        {coin.price_change_percentage_24h.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 border-white/5">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary/60 mb-4">Whale Activity</h3>
          <div className="space-y-4">
            {[
              { type: 'Transfer', amount: '4,200 BTC', time: '2m ago' },
              { type: 'Mint', amount: '500M USDT', time: '15m ago' },
              { type: 'Burn', amount: '1.2M BNB', time: '42m ago' },
            ].map((tx, i) => (
              <div key={i} className="flex gap-3 items-start border-l-2 border-neon-blue/20 pl-4 py-1">
                <div className="flex-1">
                  <p className="text-xs font-bold text-white/90">{tx.amount} {tx.type}</p>
                </div>
                <span className="text-[10px] text-text-primary/30 font-mono">{tx.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useApp, WalletConnection } from '../context/AppContext';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Wallet, TrendingUp, TrendingDown, Trash2, Link, ShieldCheck, ExternalLink, X } from 'lucide-react';

export const Portfolio = () => {
  const { coins, portfolio, addHolding, wallets, connectWallet, disconnectWallet, loading } = useApp();
  const [isAdding, setIsAdding] = React.useState(false);
  const [isConnecting, setIsConnecting] = React.useState(false);
  const [selectedCoinId, setSelectedCoinId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  
  // Wallet state
  const [walletAddress, setWalletAddress] = React.useState('');
  const [selectedChain, setSelectedChain] = React.useState<WalletConnection['chain']>('ethereum');

  const manualPortfolioData = portfolio.map(p => {
    const coin = coins.find(c => c.id === p.id);
    return {
      ...p,
      name: coin?.name || 'Unknown',
      symbol: coin?.symbol || '',
      price: coin?.current_price || 0,
      value: (coin?.current_price || 0) * p.amount,
      change: coin?.price_change_percentage_24h || 0,
      image: coin?.image || '',
      type: 'Manual',
      address: undefined,
      chain: undefined
    };
  }).filter(p => p.value > 0);

  // Aggregating wallet data (mocking for now as we don't have a real multi-chain scanner)
  const walletPortfolioData = wallets.map(w => {
    // For this demo, we assume each wallet holds some native asset of its chain
    const chainAssetMap = {
      ethereum: 'ethereum',
      solana: 'solana',
      bsc: 'binancecoin',
      polygon: 'matic-network'
    };
    const coinId = chainAssetMap[w.chain];
    const coin = coins.find(c => c.id === coinId);
    
    return {
      id: w.address,
      name: `${w.chain.toUpperCase()} Wallet`,
      symbol: w.chain === 'ethereum' ? 'ETH' : w.chain === 'solana' ? 'SOL' : w.chain === 'bsc' ? 'BNB' : 'MATIC',
      amount: w.balance || 0,
      price: coin?.current_price || 0,
      value: (coin?.current_price || 0) * (w.balance || 0),
      change: coin?.price_change_percentage_24h || 0,
      image: coin?.image || '',
      type: 'Wallet',
      address: w.address,
      chain: w.chain
    };
  });

  const allPortfolioData = [...manualPortfolioData, ...walletPortfolioData];
  const totalValue = allPortfolioData.reduce((acc, p) => acc + p.value, 0);
  const totalChange = allPortfolioData.reduce((acc, p) => acc + (p.change * p.value), 0) / (totalValue || 1);

  const chartData = allPortfolioData.map(p => ({
    name: p.name,
    value: p.value
  }));

  const COLORS = ['#00f2ff', '#bc13fe', '#39ff14', '#ff4444', '#f27d26', '#eab308'];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCoinId && amount) {
      addHolding(selectedCoinId, parseFloat(amount));
      setIsAdding(false);
      setAmount('');
    }
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (walletAddress) {
      connectWallet(walletAddress, selectedChain);
      setIsConnecting(false);
      setWalletAddress('');
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight neon-text-blue">ASSET_VAULT</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsConnecting(true)}
            className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-white/10 transition-all"
          >
            <Link size={18} /> CONNECT_WALLET
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-neon-blue text-cyber-dark px-4 py-2 rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:scale-105 transition-transform"
          >
            <Plus size={18} /> ADD_MANUAL
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 border-white/5 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 opacity-5">
              <Wallet size={200} className="text-neon-blue" />
            </div>
            
            <div className="relative z-10">
              <p className="text-xs text-text-primary/40 uppercase tracking-widest mb-1">Total Net Worth (Aggregated)</p>
              <h3 className="text-5xl font-bold font-mono mb-4">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold ${totalChange >= 0 ? 'bg-neon-green/10 text-neon-green' : 'bg-red-500/10 text-red-500'}`}>
                  {totalChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {Math.abs(totalChange).toFixed(2)}% (24h)
                </div>
                <div className="flex -space-x-2">
                  {['ethereum', 'solana', 'bsc', 'polygon'].map(chain => (
                    <div key={chain} className="w-6 h-6 rounded-full border-2 border-cyber-dark bg-white/10 flex items-center justify-center text-[8px] font-bold">
                      {chain[0].toUpperCase()}
                    </div>
                  ))}
                </div>
                <span className="text-text-primary/30 text-xs font-mono">MULTI_CHAIN_SYNC_ACTIVE</span>
              </div>
            </div>
          </div>

          <div className="glass-panel border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary/60">Asset Breakdown</h3>
              <div className="flex gap-2">
                <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-text-primary/40">Manual: {manualPortfolioData.length}</span>
                <span className="text-[10px] bg-neon-blue/10 px-2 py-0.5 rounded text-neon-blue">Wallets: {wallets.length}</span>
              </div>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-text-primary/30 border-b border-white/5">
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4 text-right">Balance</th>
                  <th className="px-6 py-4 text-right">Value</th>
                  <th className="px-6 py-4 text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allPortfolioData.map((p, i) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="text-sm font-bold">{p.name}</p>
                          <p className={`text-[10px] font-bold ${p.change >= 0 ? 'text-neon-green' : 'text-red-500'}`}>
                            {p.change >= 0 ? '+' : ''}{p.change.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-sm font-mono">{p.amount.toLocaleString()} {p.symbol.toUpperCase()}</p>
                      <p className="text-[10px] text-text-primary/40">${p.price.toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-4 text-right font-bold font-mono">
                      ${p.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.type === 'Wallet' ? (
                          <div className="flex items-center gap-1.5 bg-neon-blue/10 text-neon-blue px-2 py-0.5 rounded text-[10px] font-bold">
                            <ShieldCheck size={10} /> {p.chain?.toUpperCase()}
                          </div>
                        ) : (
                          <div className="bg-white/5 text-text-primary/40 px-2 py-0.5 rounded text-[10px] font-bold">
                            MANUAL
                          </div>
                        )}
                        {p.type === 'Wallet' && (
                          <button 
                            onClick={() => disconnectWallet(p.address!)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-500/10 rounded transition-all"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {allPortfolioData.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-text-primary/20 font-mono">
                      NO_ASSETS_DETECTED_IN_VAULT
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Allocation Chart & Wallets */}
        <div className="space-y-6">
          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary/60 mb-6">Asset Allocation</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary/60 mb-4">Connected Wallets</h3>
            <div className="space-y-3">
              {wallets.length === 0 ? (
                <p className="text-[10px] text-text-primary/20 text-center py-4 font-mono">NO_WALLETS_LINKED</p>
              ) : (
                wallets.map((w, i) => {
                  const walletData = walletPortfolioData.find(p => p.address === w.address);
                  return (
                    <div key={i} className="bg-white/5 border border-white/5 p-3 rounded-xl flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-neon-blue/10 flex items-center justify-center text-neon-blue">
                          <Wallet size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold font-mono">{w.address.slice(0, 6)}...{w.address.slice(-4)}</p>
                          <div className="flex items-center gap-1.5">
                            <p className="text-[10px] text-text-primary/40 uppercase tracking-tighter">{w.chain}</p>
                            <span className="text-[8px] opacity-20">•</span>
                            <div className="flex items-center gap-1">
                              <div className={`w-1 h-1 rounded-full ${w.status === 'connected' ? 'bg-neon-green shadow-[0_0_4px_rgba(57,255,20,0.6)]' : 'bg-red-500'}`} />
                              <p className={`text-[8px] font-bold uppercase tracking-widest ${w.status === 'connected' ? 'text-neon-green' : 'text-red-500'}`}>
                                {w.status || 'connected'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold font-mono text-neon-blue">
                          ${(walletData?.value || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-[8px] text-text-primary/40 uppercase tracking-widest">
                          {w.balance?.toFixed(4)} {walletData?.symbol.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Asset Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-cyber-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel p-8 w-full max-w-md border-neon-blue/30"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-neon-blue">SECURE_DEPOSIT</h3>
              <button onClick={() => setIsAdding(false)}><X /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-text-primary/40 mb-2">Select Asset</label>
                <select 
                  value={selectedCoinId}
                  onChange={(e) => setSelectedCoinId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:border-neon-blue outline-none"
                >
                  <option value="">Choose a coin...</option>
                  {coins.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-text-primary/40 mb-2">Amount</label>
                <input 
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono focus:border-neon-blue outline-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-neon-blue text-cyber-dark font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(0,242,255,0.3)]"
              >
                CONFIRM_TRANSACTION
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Connect Wallet Modal */}
      {isConnecting && (
        <div className="fixed inset-0 bg-cyber-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel p-8 w-full max-w-md border-neon-purple/30"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-neon-purple">LINK_NEURAL_WALLET</h3>
              <button onClick={() => setIsConnecting(false)}><X /></button>
            </div>
            <form onSubmit={handleConnect} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-text-primary/40 mb-2">Chain Protocol</label>
                <div className="grid grid-cols-2 gap-2">
                  {['ethereum', 'solana', 'bsc', 'polygon'].map(chain => (
                    <button
                      key={chain}
                      type="button"
                      onClick={() => setSelectedChain(chain as any)}
                      className={`p-3 rounded-xl border text-[10px] font-bold uppercase transition-all ${selectedChain === chain ? 'border-neon-purple bg-neon-purple/10 text-neon-purple' : 'border-white/10 text-white/40 hover:bg-white/5'}`}
                    >
                      {chain}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-text-primary/40 mb-2">Wallet Address</label>
                <input 
                  type="text"
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  placeholder="0x... or Solana address"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono focus:border-neon-purple outline-none"
                />
              </div>
              <div className="p-4 bg-neon-purple/5 border border-neon-purple/20 rounded-xl">
                <p className="text-[10px] text-white/60 leading-relaxed">
                  <span className="text-neon-purple font-bold">SECURITY_NOTE:</span> We only request read-only access to your public address. Private keys are never accessed or stored.
                </p>
              </div>
              <button 
                type="submit"
                className="w-full bg-neon-purple text-white font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(188,19,254,0.3)]"
              >
                ESTABLISH_CONNECTION
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { useApp } from '../context/AppContext';
import { getMarketInsights } from '../services/aiService';
import { motion } from 'motion/react';
import { Cpu, Brain, Zap, TrendingUp, TrendingDown, RefreshCw, BarChart3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const AIInsights = () => {
  const { coins } = useApp();
  const [insights, setInsights] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    const marketData = coins.slice(0, 10).map(c => ({
      name: c.name,
      price: c.current_price,
      change: c.price_change_percentage_24h,
      vol: c.total_volume
    }));
    const data = await getMarketInsights(marketData);
    setInsights(data);
    setLoading(false);
  };

  React.useEffect(() => {
    if (coins.length > 0 && !insights) {
      fetchInsights();
    }
  }, [coins]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neon-purple rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(188,19,254,0.5)]">
            <Brain className="text-cyber-dark" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight neon-text-purple">NEURAL_MARKET_CORE</h2>
        </div>
        <button 
          onClick={fetchInsights}
          disabled={loading}
          className="flex items-center gap-2 border border-neon-purple/30 text-neon-purple px-4 py-2 rounded-xl font-bold text-sm hover:bg-neon-purple/10 transition-all disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> REGENERATE_ANALYSIS
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Insight Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 border-neon-purple/20 bg-neon-purple/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Cpu size={150} className="text-neon-purple" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-[10px] bg-neon-purple/20 text-neon-purple px-2 py-1 rounded font-bold tracking-widest">SYSTEM_STATUS: OPTIMIZED</span>
                <span className="text-[10px] bg-white/5 text-white/40 px-2 py-1 rounded font-bold tracking-widest">MODEL: GEMINI_3_FLASH</span>
              </div>
              
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Zap size={20} className="text-neon-purple" /> Executive Summary
              </h3>
              
              {loading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-white/5 rounded w-3/4"></div>
                  <div className="h-4 bg-white/5 rounded w-full"></div>
                  <div className="h-4 bg-white/5 rounded w-5/6"></div>
                </div>
              ) : (
                <div className="prose prose-invert max-w-none">
                  <p className="text-lg text-white/80 leading-relaxed font-light italic">
                    "{insights?.summary || 'Analyzing market vectors...'}"
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 border-white/5">
              <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-neon-green" /> Trend Predictions
              </h3>
              <div className="space-y-3">
                {loading ? (
                  [1, 2, 3].map(i => <div key={i} className="h-8 bg-white/5 rounded animate-pulse" />)
                ) : (
                  insights?.predictions?.map((p: string, i: number) => (
                    <div key={i} className="flex gap-3 items-start bg-white/5 p-3 rounded-lg border border-white/5">
                      <div className="w-1.5 h-1.5 rounded-full bg-neon-purple mt-1.5 shadow-[0_0_5px_rgba(188,19,254,1)]" />
                      <p className="text-xs text-white/70 leading-relaxed">{p}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel p-6 border-white/5">
              <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-neon-blue" /> Whale Activity Signal
              </h3>
              {loading ? (
                <div className="h-24 bg-white/5 rounded animate-pulse" />
              ) : (
                <div className="bg-neon-blue/5 border border-neon-blue/20 p-4 rounded-xl">
                  <p className="text-xs text-neon-blue leading-relaxed font-mono">
                    {insights?.whaleActivity || 'Scanning blockchain for large movements...'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sentiment Gauge */}
        <div className="space-y-6">
          <div className="glass-panel p-8 border-white/5 flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-8">Market Sentiment</h3>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="transparent"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="transparent"
                  stroke={insights?.sentiment === 'Bullish' ? '#39ff14' : insights?.sentiment === 'Bearish' ? '#ff4444' : '#00f2ff'}
                  strokeWidth="12"
                  strokeDasharray="502.4"
                  initial={{ strokeDashoffset: 502.4 }}
                  animate={{ strokeDashoffset: 502.4 - (502.4 * (insights?.sentimentScore || 50)) / 100 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold font-mono">{insights?.sentimentScore || '--'}</span>
                <span className={`text-xs font-bold uppercase tracking-widest ${insights?.sentiment === 'Bullish' ? 'text-neon-green' : insights?.sentiment === 'Bearish' ? 'text-red-500' : 'text-neon-blue'}`}>
                  {insights?.sentiment || 'NEUTRAL'}
                </span>
              </div>
            </div>
            
            <div className="mt-8 w-full space-y-2">
              <div className="flex justify-between text-[10px] uppercase tracking-tighter text-white/40">
                <span>Extreme Fear</span>
                <span>Extreme Greed</span>
              </div>
              <div className="flex justify-between w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="w-1/3 bg-red-500/50" />
                <div className="w-1/3 bg-neon-blue/50" />
                <div className="w-1/3 bg-neon-green/50" />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-4">Neural Signal Strength</h3>
            <div className="space-y-4">
              {[
                { label: 'Data Integrity', value: 98 },
                { label: 'Pattern Recognition', value: 92 },
                { label: 'Historical Correlation', value: 85 },
              ].map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-[10px] uppercase tracking-widest">
                    <span className="text-white/40">{s.label}</span>
                    <span className="text-neon-purple">{s.value}%</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${s.value}%` }}
                      className="h-full bg-neon-purple"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { Bell, Plus, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const Alerts = () => {
  const { coins, alerts, addAlert, removeAlert } = useApp();
  const [isAdding, setIsAdding] = React.useState(false);
  const [selectedCoinId, setSelectedCoinId] = React.useState('');
  const [targetPrice, setTargetPrice] = React.useState('');
  const [type, setType] = React.useState<'above' | 'below'>('above');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCoinId && targetPrice) {
      addAlert(selectedCoinId, parseFloat(targetPrice), type);
      setIsAdding(false);
      setTargetPrice('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neon-blue rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(0,242,255,0.5)]">
            <Bell className="text-cyber-dark" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight neon-text-blue">SENTINEL_ALERTS</h2>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-neon-blue text-cyber-dark px-4 py-2 rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(0,242,255,0.4)]"
        >
          <Plus size={18} /> NEW_TRIGGER
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {alerts.length === 0 ? (
            <div className="glass-panel p-12 text-center border-white/5">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell size={32} className="text-white/20" />
              </div>
              <p className="text-white/40 font-mono">NO_ACTIVE_TRIGGERS_CONFIGURED</p>
            </div>
          ) : (
            alerts.map((alert, i) => {
              const coin = coins.find(c => c.id === alert.id);
              return (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-panel p-4 flex items-center justify-between border-white/5 group hover:border-neon-blue/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <img src={coin?.image} alt={coin?.name} className="w-10 h-10 rounded-full" />
                    <div>
                      <h4 className="font-bold">{coin?.name} <span className="text-white/30 uppercase text-xs">{coin?.symbol}</span></h4>
                      <p className="text-xs text-white/60">
                        Trigger when price goes <span className={alert.type === 'above' ? 'text-neon-green' : 'text-red-500'}>{alert.type.toUpperCase()}</span> 
                        <span className="font-mono ml-1">${alert.targetPrice.toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] uppercase text-white/30 tracking-widest">Current Price</p>
                      <p className="text-sm font-mono">${coin?.current_price.toLocaleString()}</p>
                    </div>
                    <button 
                      onClick={() => removeAlert(i)}
                      className="p-2 text-white/20 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-neon-blue" /> System Intelligence
            </h3>
            <p className="text-xs text-white/60 leading-relaxed mb-4">
              Our neural network monitors exchange order books 24/7. Alerts are delivered via encrypted push protocols with sub-100ms latency.
            </p>
            <div className="flex items-center gap-2 text-neon-green">
              <CheckCircle2 size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Global Node Network: Active</span>
            </div>
          </div>

          <div className="glass-panel p-6 border-neon-purple/20 bg-neon-purple/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-neon-purple mb-4">AI Recommended Alerts</h3>
            <div className="space-y-3">
              {[
                { coin: 'BTC', price: '100,000', type: 'Psychological Resistance' },
                { coin: 'ETH', price: '4,500', type: 'Fibonacci Extension' },
                { coin: 'SOL', price: '250', type: 'ATH Retest' },
              ].map((rec, i) => (
                <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-white">{rec.coin} @ ${rec.price}</span>
                    <button className="text-[10px] text-neon-purple font-bold hover:underline">SET_ALERT</button>
                  </div>
                  <p className="text-[10px] text-white/40">{rec.type}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-cyber-dark/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel p-8 w-full max-w-md border-neon-blue/30"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-neon-blue">CONFIGURE_TRIGGER</h3>
              <button onClick={() => setIsAdding(false)}><X /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">Asset</label>
                <select 
                  value={selectedCoinId}
                  onChange={(e) => setSelectedCoinId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:border-neon-blue outline-none"
                >
                  <option value="">Choose a coin...</option>
                  {coins.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">Condition</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as 'above' | 'below')}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:border-neon-blue outline-none"
                  >
                    <option value="above">Price Above</option>
                    <option value="below">Price Below</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">Target Price</label>
                  <input 
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono focus:border-neon-blue outline-none"
                  />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-neon-blue text-cyber-dark font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(0,242,255,0.3)]"
              >
                ACTIVATE_SENTINEL
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

import { X } from 'lucide-react';
