import React from 'react';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Portfolio } from './pages/Portfolio';
import { Alerts } from './pages/Alerts';
import { AIInsights } from './pages/AIInsights';
import { Futures } from './pages/Futures';
import { Settings } from './pages/Settings';

export default function App() {
  const [activeSection, setActiveSection] = React.useState('dashboard');

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard': return <Dashboard />;
      case 'portfolio': return <Portfolio />;
      case 'alerts': return <Alerts />;
      case 'insights': return <AIInsights />;
      case 'futures': return <Futures />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <AppProvider>
      <Layout activeSection={activeSection} setActiveSection={setActiveSection}>
        {renderSection()}
      </Layout>
    </AppProvider>
  );
}
