import React from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Bell, Globe, Cpu, User, LogOut, Moon, Sun } from 'lucide-react';

export const Settings = () => {
  const { theme, toggleTheme } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center border border-white/10">
          <SettingsIcon className="text-white/60" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">SYSTEM_CONFIG</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <Sun size={16} className="text-neon-blue" /> Appearance
            </h3>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon size={20} className="text-neon-purple" /> : <Sun size={20} className="text-neon-blue" />}
                <span className="text-sm font-medium">Dark Mode</span>
              </div>
              <button 
                onClick={toggleTheme}
                className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${theme === 'dark' ? 'bg-neon-blue' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-300 ${theme === 'dark' ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
            <p className="text-[10px] text-white/40 mt-4 uppercase tracking-widest">Current Theme: {theme.toUpperCase()}</p>
          </div>

          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <User size={16} className="text-neon-blue" /> User Profile
            </h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-blue to-neon-purple p-0.5">
                <div className="w-full h-full rounded-2xl bg-cyber-dark flex items-center justify-center">
                  <User size={32} className="text-white/20" />
                </div>
              </div>
              <div>
                <p className="text-lg font-bold">Elite_Trader_77</p>
                <p className="text-xs text-white/40 font-mono">ID: 0x71C...92A</p>
              </div>
            </div>
            <button className="w-full py-2 rounded-xl border border-white/10 text-xs font-bold hover:bg-white/5 transition-colors">
              EDIT_PROFILE_METADATA
            </button>
          </div>

          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <Shield size={16} className="text-neon-green" /> Security & Privacy
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Biometric Authentication', enabled: true },
                { label: 'Two-Factor Auth (2FA)', enabled: true },
                { label: 'Stealth Mode (Hide Balance)', enabled: false },
                { label: 'Encrypted Cloud Sync', enabled: true },
              ].map((s, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="text-sm text-white/70">{s.label}</span>
                  <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${s.enabled ? 'bg-neon-blue' : 'bg-white/10'}`}>
                    <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${s.enabled ? 'left-6' : 'left-1'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <Bell size={16} className="text-neon-purple" /> Notification Engine
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Price Alerts', type: 'Push, Email' },
                { label: 'Whale Movements', type: 'Push' },
                { label: 'AI Market Summaries', type: 'Email' },
                { label: 'System Updates', type: 'Push' },
              ].map((n, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                  <span className="text-sm font-bold">{n.label}</span>
                  <span className="text-[10px] text-neon-purple font-mono uppercase">{n.type}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6 border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-6 flex items-center gap-2">
              <Globe size={16} className="text-neon-blue" /> Network & API
            </h3>
            <div className="space-y-4">
              <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold">CoinGecko API</span>
                  <span className="text-[10px] text-neon-green font-bold">CONNECTED</span>
                </div>
                <p className="text-[10px] text-white/30">Latency: 42ms</p>
              </div>
              <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold">Gemini AI Engine</span>
                  <span className="text-[10px] text-neon-green font-bold">CONNECTED</span>
                </div>
                <p className="text-[10px] text-white/30">Model: 2.0 Flash</p>
              </div>
            </div>
          </div>

          <button className="w-full py-4 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all">
            <LogOut size={18} /> TERMINATE_SESSION
          </button>
        </div>
      </div>
    </div>
  );
};

import { Settings as SettingsIcon } from 'lucide-react';
