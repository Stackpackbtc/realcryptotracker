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
