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
