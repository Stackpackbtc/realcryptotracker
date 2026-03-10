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
