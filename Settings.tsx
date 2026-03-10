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
