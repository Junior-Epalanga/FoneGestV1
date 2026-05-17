import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Sales } from './components/Sales';
import { Reports } from './components/Reports';
import { CompanySetup } from './components/CompanySetup';
import { StorageStatus } from './components/StorageStatus';
import { useData } from './context/DataContext';

type Tab = 'dashboard' | 'inventory' | 'sales' | 'reports';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { company, ready } = useData();

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'inventory':
        return <Inventory />;
      case 'sales':
        return <Sales />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative mx-auto min-h-screen max-w-md overflow-x-hidden bg-slate-50">
      {company === null && <CompanySetup onComplete={() => {}} />}

      <StorageStatus />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-full"
        >
          {renderTab()}
        </motion.div>
      </AnimatePresence>

      <Navigation activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as Tab)} />

      <div className="h-4" />
    </div>
  );
}
