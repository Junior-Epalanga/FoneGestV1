import { LayoutDashboard, Package, ShoppingCart, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Início' },
    { id: 'inventory', icon: Package, label: 'Estoque' },
    { id: 'sales', icon: ShoppingCart, label: 'Vendas' },
    { id: 'reports', icon: FileText, label: 'Relatórios' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-100 bg-white pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'flex h-full w-full flex-col items-center justify-center gap-1 transition-all',
              activeTab === tab.id ? 'scale-110 text-blue-600' : 'text-slate-400',
            )}
          >
            <tab.icon className="h-5 w-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
