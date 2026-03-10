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
