import { useState, FormEvent } from 'react';
import { useData } from '../context/DataContext';
import type { Product, ProductType } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, Search, ShoppingCart, AlertTriangle, X, Pencil, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Inventory() {
  const { products, saveProduct, deleteProduct, recordSale } = useData();
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sellingProduct, setSellingProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.type.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData: Omit<Product, 'id'> & { id?: string } = {
      name: formData.get('name') as string,
      type: formData.get('type') as ProductType,
      quantity: Number(formData.get('quantity')),
      weight: Number(formData.get('weight')),
      price: Number(formData.get('price')),
      priceBox: formData.get('priceBox') ? Number(formData.get('priceBox')) : undefined,
      canBeSoldByBox: formData.get('canBeSoldByBox') === 'on',
      minStock: Number(formData.get('minStock')),
      createdAt: editingProduct?.createdAt || Date.now(),
      id: editingProduct?.id,
    };

    await saveProduct(productData);

    setIsAdding(false);
    setEditingProduct(null);
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (deletingId) {
      await deleteProduct(deletingId);
      setDeletingId(null);
    }
  };

  const [saleUnit, setSaleUnit] = useState<'unid' | 'caixa' | 'retalho'>('unid');

  const handleSaleAction = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sellingProduct) return;

    const formData = new FormData(e.currentTarget);
    const qty = Number(formData.get('saleQty'));
    const delivery = Number(formData.get('deliveryFee'));
    const cost = Number(formData.get('deliveryCost'));
    const unit = formData.get('saleUnit') as 'unid' | 'caixa' | 'retalho';

    if (qty > sellingProduct.quantity) {
      alert('Estoque insuficiente!');
      return;
    }

    const unitPrice =
      unit === 'caixa' && sellingProduct.priceBox ? sellingProduct.priceBox : sellingProduct.price;

    const totalPrice = qty * unitPrice;
    const grandTotal = totalPrice + delivery;

    await recordSale({
      productId: sellingProduct.id,
      newQuantity: sellingProduct.quantity - qty,
      sale: {
        productId: sellingProduct.id,
        productName: sellingProduct.name,
        quantity: qty,
        unitPrice,
        saleUnit: unit,
        totalPrice,
        deliveryFee: delivery,
        deliveryCost: cost,
        grandTotal,
        timestamp: Date.now(),
      },
    });

    setSellingProduct(null);
    setSaleUnit('unid');
  };

  return (
    <div className="flex flex-col gap-6 px-4 py-6 pb-24">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Estoque</h1>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-200 transition-transform active:scale-90"
        >
          <Plus className="h-6 w-6 text-white" />
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar produto..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-2xl border border-slate-100 bg-white py-4 pl-12 pr-4 text-sm font-bold shadow-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="grid gap-4">
        {filteredProducts.map((p) => {
          const isLow = p.quantity <= p.minStock;
          return (
            <div
              key={p.id}
              className={cn(
                'flex flex-col gap-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm transition-all active:scale-[0.98]',
                isLow && 'border-amber-100 bg-amber-50/50',
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={cn(
                      'rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-[0.15em]',
                      p.type === 'marisco'
                        ? 'bg-rose-100 text-rose-600'
                        : p.type === 'peixe'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-purple-100 text-purple-600',
                    )}
                  >
                    {p.type}
                  </span>
                  <h3 className="mt-2 text-lg font-black leading-tight text-slate-900">{p.name}</h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(p)}
                    className="rounded-xl p-2 text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600 active:scale-90"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingId(p.id)}
                    className="rounded-xl p-2 text-slate-400 transition-all hover:bg-red-50 hover:text-red-600 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {isLow && <AlertTriangle className="h-5 w-5 text-amber-500" />}
                </div>
              </div>

              <div className="flex items-end justify-between border-t border-slate-50 pt-3">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Estoque
                  </span>
                  <span className={cn('text-base font-black', isLow ? 'text-amber-600' : 'text-slate-900')}>
                    {p.quantity} unid. <span className="text-xs font-medium text-slate-400">({p.weight}kg)</span>
                  </span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Preço</span>
                  <span className="text-base font-black text-slate-900">{formatCurrency(p.price)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSellingProduct(p)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors active:bg-blue-600"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Vendido
              </button>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {deletingId && (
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
              <h3 className="mb-2 text-xl font-black text-slate-900">Apagar Produto?</h3>
              <p className="mb-8 text-sm leading-relaxed text-slate-500">
                Esta ação não pode ser desfeita. O histórico de vendas será mantido.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeletingId(null)}
                  className="rounded-2xl bg-slate-100 py-4 text-xs font-black uppercase tracking-widest text-slate-900"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="rounded-2xl bg-red-600 py-4 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-red-200"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isAdding || editingProduct || sellingProduct) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex max-h-[90vh] w-full max-w-md flex-col rounded-t-[2.5rem] bg-white shadow-2xl sm:rounded-[2.5rem]"
            >
              <div className="flex items-center justify-between p-8 pb-4">
                <h2 className="text-2xl font-black text-slate-900">
                  {sellingProduct ? 'Venda Direta' : editingProduct ? 'Editar' : 'Cadastrar'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingProduct(null);
                    setSellingProduct(null);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-transform active:scale-90"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 pt-0">
                {isAdding || editingProduct ? (
                  <>
                    <p className="mb-8 text-sm font-medium text-slate-400">
                      {editingProduct ? 'Atualize as informações do produto.' : 'Novo produto no sistema.'}
                    </p>
                    <form onSubmit={handleSaveProduct} className="flex flex-col gap-5">
                      <div className="space-y-1">
                        <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Nome do Produto
                        </label>
                        <input
                          name="name"
                          required
                          defaultValue={editingProduct?.name}
                          placeholder="ex: Gambas Tigre Grande"
                          className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Tipo
                          </label>
                          <select
                            name="type"
                            defaultValue={editingProduct?.type || 'marisco'}
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="marisco">Marisco</option>
                            <option value="peixe">Peixe</option>
                            <option value="carne">Carne</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Em Estoque
                          </label>
                          <input
                            name="quantity"
                            type="number"
                            required
                            defaultValue={editingProduct?.quantity}
                            placeholder="0"
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Peso Un. (kg)
                          </label>
                          <input
                            name="weight"
                            type="number"
                            step="0.01"
                            required
                            defaultValue={editingProduct?.weight}
                            placeholder="1.0"
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Aviso Mínimo
                          </label>
                          <input
                            name="minStock"
                            type="number"
                            required
                            defaultValue={editingProduct?.minStock}
                            placeholder="5"
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Preço Kz
                        </label>
                        <input
                          name="price"
                          type="number"
                          required
                          defaultValue={editingProduct?.price}
                          placeholder="0"
                          className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>

                      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <input
                          type="checkbox"
                          name="canBeSoldByBox"
                          id="canBeSoldByBox"
                          defaultChecked={editingProduct?.canBeSoldByBox}
                          className="h-5 w-5 rounded border-slate-200 text-blue-600"
                        />
                        <label htmlFor="canBeSoldByBox" className="text-sm font-bold text-slate-700">
                          Permitir venda por caixa
                        </label>
                      </div>

                      <div className="space-y-1">
                        <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Preço da Caixa Kz (Opcional)
                        </label>
                        <input
                          name="priceBox"
                          type="number"
                          defaultValue={editingProduct?.priceBox}
                          placeholder="0"
                          className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mb-2 mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 p-5 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-blue-200 transition-transform active:scale-95"
                      >
                        {editingProduct ? 'Salvar Alterações' : 'Salvar Produto'}
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <p className="mb-8 text-sm font-medium text-slate-400">
                      Confirmar saída de{' '}
                      <span className="font-bold text-slate-900">{sellingProduct?.name}</span>
                    </p>
                    <form onSubmit={handleSaleAction} className="flex flex-col gap-6">
                      {sellingProduct?.canBeSoldByBox && (
                        <div className="space-y-2">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Modo de Venda
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSaleUnit('retalho')}
                              className={cn(
                                'rounded-xl py-3 text-xs font-bold uppercase transition-all',
                                saleUnit === 'retalho'
                                  ? 'bg-blue-600 text-white shadow-lg'
                                  : 'bg-slate-50 text-slate-400',
                              )}
                            >
                              Retalho
                            </button>
                            <button
                              type="button"
                              onClick={() => setSaleUnit('caixa')}
                              className={cn(
                                'rounded-xl py-3 text-xs font-bold uppercase transition-all',
                                saleUnit === 'caixa'
                                  ? 'bg-blue-600 text-white shadow-lg'
                                  : 'bg-slate-50 text-slate-400',
                              )}
                            >
                              Caixa
                            </button>
                          </div>
                          <input type="hidden" name="saleUnit" value={saleUnit} />
                        </div>
                      )}
                      {!sellingProduct?.canBeSoldByBox && <input type="hidden" name="saleUnit" value="unid" />}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Quantidade
                          </label>
                          <input
                            name="saleQty"
                            type="number"
                            defaultValue="1"
                            min={1}
                            max={sellingProduct?.quantity}
                            required
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Taxa Entrega
                          </label>
                          <input
                            name="deliveryFee"
                            type="number"
                            defaultValue="0"
                            required
                            className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Pagamento Entregador (Custo)
                        </label>
                        <input
                          name="deliveryCost"
                          type="number"
                          defaultValue="0"
                          required
                          className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold shadow-inner"
                        />
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          Preço Un.
                        </span>
                        <span className="text-lg font-black text-slate-900">
                          {formatCurrency(
                            saleUnit === 'caixa' && sellingProduct?.priceBox
                              ? sellingProduct.priceBox
                              : sellingProduct?.price || 0,
                          )}
                        </span>
                      </div>
                      <button
                        type="submit"
                        className="mb-2 w-full rounded-2xl bg-blue-600 p-5 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-blue-200 transition-transform active:scale-95"
                      >
                        Confirmar Venda
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
