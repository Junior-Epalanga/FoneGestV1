import { startOfDay, endOfDay, format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { TrendingUp, Truck, AlertTriangle, History, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useData } from '../context/DataContext';

export function Dashboard() {
  const { company, products, sales } = useData();
  const today = new Date();
  const start = startOfDay(today).getTime();
  const end = endOfDay(today).getTime();
  const salesToday = sales.filter((s) => s.timestamp >= start && s.timestamp <= end);

  const lowStockProducts = products.filter((p) => p.quantity <= p.minStock);

  const totalSales = salesToday.reduce((sum, s) => sum + s.totalPrice, 0);
  const totalDeliveryNet = salesToday.reduce(
    (sum, s) => sum + (s.deliveryFee - (s.deliveryCost || 0)),
    0,
  );
  const totalRevenue = totalSales + totalDeliveryNet;

  const initials = company?.name
    ? company.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'FM';

  return (
    <div className="flex flex-col gap-6 px-4 py-6 pb-24">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            {company?.name || 'Painel Principal'}
          </h1>
          <p className="text-sm font-medium text-slate-400">
            {format(today, "EEEE, d 'de' MMMM", { locale: pt })}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-lg font-black text-white shadow-lg shadow-blue-200">
          {initials}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50">
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Vendas Hoje
          </span>
          <span className="truncate text-xl font-black text-slate-900">{formatCurrency(totalSales)}</span>
        </div>
        <div className="flex flex-col gap-2 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-50">
            <Truck className="h-5 w-5 text-green-600" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Lucro Entrega
          </span>
          <span className="truncate text-xl font-black text-slate-900">
            {formatCurrency(totalDeliveryNet)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-[2.5rem] bg-slate-900 p-6 shadow-xl">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Receita Líquida do Dia
        </span>
        <div className="flex items-end justify-between">
          <span className="text-3xl font-black text-white">{formatCurrency(totalRevenue)}</span>
          <span className="flex items-center gap-1 text-xs font-bold text-blue-400">
            <TrendingUp className="h-4 w-4" />
            Hoje
          </span>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-600">
            <AlertTriangle className="h-4 w-4" />
            Stock Baixo
          </h2>
          <div className="flex flex-col gap-2">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 transition-all active:scale-[0.98]"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                  <p className="text-xs font-medium text-amber-600">Restam {p.quantity} unidades</p>
                </div>
                <ChevronRight className="h-5 w-5 text-amber-400" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          Atividade Recente
        </h2>
        {salesToday.length > 0 ? (
          <div className="flex flex-col gap-3">
            {salesToday
              .slice()
              .reverse()
              .slice(0, 5)
              .map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-50 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900">{sale.productName}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      {format(sale.timestamp, 'HH:mm')} • {sale.quantity} unid.
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900">
                      {formatCurrency(sale.totalPrice)}
                    </div>
                    {sale.deliveryFee > 0 && (
                      <div className="text-[9px] font-bold uppercase text-green-600">
                        +{formatCurrency(sale.deliveryFee)} entrega
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 p-10 text-center">
            <History className="mb-2 h-10 w-10 text-slate-200" />
            <p className="text-sm font-bold text-slate-400">Sem vendas hoje</p>
          </div>
        )}
      </div>
    </div>
  );
}
