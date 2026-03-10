import React from 'react';
import { useApp, WidgetType } from '../context/AppContext';
import { CryptoChart } from './CryptoChart';
import { motion } from 'motion/react';
import { 
  Globe, Activity, Zap, Shield, TrendingUp, Cpu, 
  ArrowUpRight, ArrowDownRight, Wallet, Bell, BarChart3, X, GripVertical 
} from 'lucide-react';

interface WidgetProps {
  id: string;
  type: WidgetType;
  config?: any;
  isCustomizing?: boolean;
  onRemove?: () => void;
}

export const MarketStatsWidget = () => (
  <div className="grid grid-cols-2 gap-4 h-full">
    {[
      { label: 'Global Cap', value: '$2.45T', icon: Globe, color: 'blue' },
      { label: '24h Vol', value: '$84.2B', icon: Activity, color: 'purple' },
      { label: 'BTC Dom', value: '52.1%', icon: Zap, color: 'green' },
      { label: 'Fear/Greed', value: '72', icon: Shield, color: 'blue' },
    ].map((stat, i) => (
      <div key={i} className="bg-white/5 rounded-xl p-3 border border-white/5">
        <div className="flex items-center gap-2 mb-1">
          <stat.icon size={12} className={`text-neon-${stat.color}`} />
          <span className="text-[10px] text-text-primary/40 uppercase tracking-wider">{stat.label}</span>
        </div>
        <p className="text-sm font-bold font-mono">{stat.value}</p>
      </div>
    ))}
  </div>
);

export const PriceTrackerWidget = ({ coinId }: { coinId?: string }) => {
  const { coins } = useApp();
  const coin = coins.find(c => c.id === (coinId || 'bitcoin')) || coins[0];
  
  if (!coin) return null;

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
          <div>
            <p className="text-xs font-bold">{coin.name}</p>
            <p className="text-[10px] text-text-primary/40 uppercase">{coin.symbol}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold font-mono">${coin.current_price.toLocaleString()}</p>
          <p className={`text-[10px] font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-neon-green' : 'text-red-500'}`}>
            {coin.price_change_percentage_24h.toFixed(2)}%
          </p>
        </div>
      </div>
      <div className="h-24">
        <CryptoChart 
          data={coin.sparkline_in_7d?.price.map((p, i) => ({ time: i, price: p })) || []} 
          color={coin.price_change_percentage_24h >= 0 ? '#39ff14' : '#ff4444'}
          showAxes={false}
          height={96}
        />
      </div>
    </div>
  );
};

export const AIAlertsWidget = () => {
  const [isPulsing, setIsPulsing] = React.useState(false);
  const [alerts, setAlerts] = React.useState([
    "Whale accumulation in SOL detected.",
    "BTC resistance at $100k weakening.",
    "ETH gas fees dropping, activity rising."
  ]);

  // Simulate receiving new alerts
  React.useEffect(() => {
    const interval = setInterval(() => {
      setIsPulsing(true);
      setTimeout(() => setIsPulsing(false), 3000);
      
      // Optionally add a new mock alert to show something changed
      const newAlerts = [
        "Large BTC transfer to exchange detected.",
        "SOL breakout pattern forming on 4H chart.",
        "NFT volume surging on secondary markets.",
        "Stablecoin minting event: $500M USDT."
      ];
      const randomAlert = newAlerts[Math.floor(Math.random() * newAlerts.length)];
      setAlerts(prev => [randomAlert, ...prev.slice(0, 2)]);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      animate={isPulsing ? {
        boxShadow: [
          "0 0 0px rgba(188, 19, 254, 0)",
          "0 0 20px rgba(188, 19, 254, 0.4)",
          "0 0 0px rgba(188, 19, 254, 0)"
        ],
        borderColor: [
          "rgba(188, 19, 254, 0.1)",
          "rgba(188, 19, 254, 0.6)",
          "rgba(188, 19, 254, 0.1)"
        ]
      } : {}}
      transition={{ duration: 2, repeat: isPulsing ? Infinity : 0 }}
      className="space-y-3 h-full overflow-y-auto pr-2 custom-scrollbar rounded-xl p-1 transition-colors"
    >
      <div className="flex items-center gap-2 mb-2">
        <Cpu size={14} className="text-neon-purple" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-neon-purple">Neural Signals</span>
        {isPulsing && (
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ml-auto w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_8px_#bc13fe]"
          />
        )}
      </div>
      {alerts.map((alert, i) => (
        <motion.div 
          key={alert + i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-[10px] text-text-primary/70 bg-white/5 p-2 rounded border border-white/5"
        >
          {alert}
        </motion.div>
      ))}
    </motion.div>
  );
};

export const PortfolioSummaryWidget = () => {
  const { portfolio, coins, wallets } = useApp();
  const totalValue = portfolio.reduce((acc, p) => {
    const coin = coins.find(c => c.id === p.id);
    return acc + (coin?.current_price || 0) * p.amount;
  }, 0);
  
  // Add mock wallet values
  const walletValue = wallets.reduce((acc, w) => acc + (w.balance || 0) * 2500, 0); // Mock ETH price

  return (
    <div className="h-full flex flex-col justify-center items-center text-center">
      <Wallet size={24} className="text-neon-blue mb-2" />
      <p className="text-[10px] text-text-primary/40 uppercase tracking-widest mb-1">Total Balance</p>
      <p className="text-2xl font-bold font-mono neon-text-blue">${(totalValue + walletValue).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
      <div className="mt-2 flex gap-2">
        <span className="text-[8px] bg-neon-green/10 text-neon-green px-1.5 py-0.5 rounded font-bold">+4.2%</span>
        <span className="text-[8px] text-text-primary/20 font-mono">24H_DELTA</span>
      </div>
    </div>
  );
};

export const FuturesDataWidget = () => (
  <div className="h-full">
    <div className="flex items-center gap-2 mb-3">
      <BarChart3 size={14} className="text-neon-green" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-text-primary/40">Funding Rates</span>
    </div>
    <div className="space-y-2">
      {['BTC', 'ETH', 'SOL'].map(coin => (
        <div key={coin} className="flex justify-between items-center text-[10px]">
          <span className="font-bold">{coin}</span>
          <span className="text-neon-green font-mono">+0.0100%</span>
        </div>
      ))}
    </div>
  </div>
);

export const SentimentScoreWidget = () => (
  <div className="h-full flex flex-col items-center justify-center">
    <div className="relative w-20 h-20 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90">
        <circle cx="40" cy="40" r="35" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle cx="40" cy="40" r="35" fill="transparent" stroke="#00f2ff" strokeWidth="6" strokeDasharray="219.8" strokeDashoffset="65.9" strokeLinecap="round" />
      </svg>
      <span className="absolute text-lg font-bold font-mono">72</span>
    </div>
    <p className="text-[10px] text-neon-blue font-bold uppercase mt-2">Greed</p>
  </div>
);

export const DashboardWidgetWrapper: React.FC<WidgetProps> = ({ id, type, config, isCustomizing, onRemove }) => {
  const renderContent = () => {
    switch (type) {
      case 'market-stats': return <MarketStatsWidget />;
      case 'price-tracker': return <PriceTrackerWidget coinId={config?.coinId} />;
      case 'ai-alerts': return <AIAlertsWidget />;
      case 'portfolio-summary': return <PortfolioSummaryWidget />;
      case 'futures-data': return <FuturesDataWidget />;
      case 'sentiment-score': return <SentimentScoreWidget />;
      default: return null;
    }
  };

  return (
    <motion.div 
      layout
      className="glass-panel p-4 border-white/5 relative group h-full min-h-[160px]"
    >
      {isCustomizing && (
        <div className="absolute top-2 right-2 flex gap-1 z-10">
          <button 
            onClick={onRemove}
            className="p-1 bg-red-500/20 text-red-500 rounded hover:bg-red-500/40 transition-colors"
          >
            <X size={12} />
          </button>
          <div className="p-1 bg-white/10 text-text-primary/40 rounded cursor-grab active:cursor-grabbing">
            <GripVertical size={12} />
          </div>
        </div>
      )}
      {renderContent()}
    </motion.div>
  );
};
