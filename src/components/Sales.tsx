import { useState } from 'react';
import { formatCurrency } from '../lib/utils';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { ShoppingCart, Truck, Calendar, Trash2 } from 'lucide-react';
import type { Sale } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../context/DataContext';

export function Sales() {
  const { sales, deleteSale } = useData();
  const [deletingSale, setDeletingSale] = useState<Sale | null>(null);

  const confirmDeleteSale = async () => {
    if (!deletingSale) return;
    await deleteSale(deletingSale);
    setDeletingSale(null);
  };

  return (
    <div className="flex flex-col gap-6 px-4 py-6 pb-24">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Vendas</h1>
        <p className="text-sm font-medium text-slate-400">Histórico de todas as saídas registradas.</p>
      </header>

      {sales.length > 0 ? (
        <div className="flex flex-col gap-4">
          {sales.map((sale) => (
            <div
              key={sale.id}
              className="flex flex-col gap-4 rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                    <ShoppingCart className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-black leading-tight text-slate-900">{sale.productName}</h3>
                    <div className="mt-1 flex items-center gap-1.5 text-slate-400">
                      <Calendar className="h-3 w-3" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        {format(sale.timestamp, "d 'de' MMM, HH:mm", { locale: pt })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900">{formatCurrency(sale.totalPrice)}</div>
                    <div className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Qtd: {sale.quantity} ({sale.saleUnit})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeletingSale(sale)}
                    className="p-2 text-slate-300 transition-all hover:text-red-500 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="h-px w-full bg-slate-50" />

              <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 font-bold text-green-600">
                    <Truck className="h-4 w-4" />
                    <span className="text-[10px] uppercase tracking-widest">
                      Cobrado: {formatCurrency(sale.deliveryFee)}
                    </span>
                  </div>
                  {sale.deliveryCost > 0 && (
                    <div className="flex items-center gap-2 font-bold text-red-500">
                      <div className="h-4 w-4" />
                      <span className="text-[10px] uppercase tracking-widest">
                        Pago ao Entregador: -{formatCurrency(sale.deliveryCost)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">
                    Total Líquido: {formatCurrency(sale.grandTotal - (sale.deliveryCost || 0))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed border-slate-200 bg-slate-50 p-16 text-center">
          <ShoppingCart className="mb-4 h-16 w-16 text-slate-200" />
          <p className="text-lg font-black text-slate-400">Nenhuma venda ainda</p>
          <p className="mt-1 max-w-[200px] text-sm font-medium text-slate-300">
            Registrar vendas em Estoque para ver o histórico aqui.
          </p>
        </div>
      )}

      <AnimatePresence>
        {deletingSale && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 p-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-[3rem] bg-white p-8 text-center shadow-2xl"
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                <Trash2 className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="mb-2 text-xl font-black text-slate-900">Anular Venda?</h3>
              <p className="mb-8 text-sm leading-relaxed text-slate-500">
                Deseja anular a venda de{' '}
                <span className="font-bold text-slate-900">{deletingSale.productName}</span>? O produto voltará ao
                estoque.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeletingSale(null)}
                  className="rounded-2xl bg-slate-100 py-4 text-xs font-black uppercase tracking-widest text-slate-900"
                >
                  Manter
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteSale}
                  className="rounded-2xl bg-red-600 py-4 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-red-200"
                >
                  Anular
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
