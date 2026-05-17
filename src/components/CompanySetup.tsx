import { useState, FormEvent } from 'react';
import type { CompanyInfo } from '../types';
import { motion } from 'motion/react';
import { Building2, Save } from 'lucide-react';
import { useData } from '../context/DataContext';

interface CompanySetupProps {
  onComplete: () => void;
  initialData?: CompanyInfo;
}

export function CompanySetup({ onComplete, initialData }: CompanySetupProps) {
  const { saveCompany } = useData();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data: Omit<CompanyInfo, 'id'> = {
      name: formData.get('name') as string,
      nif: formData.get('nif') as string,
      address: formData.get('address') as string,
      phone: formData.get('phone') as string,
      updatedAt: Date.now(),
    };

    try {
      await saveCompany(data);
      onComplete();
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar dados da empresa.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[3rem] bg-white p-10 shadow-2xl"
      >
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
          <Building2 className="h-8 w-8 text-blue-600" />
        </div>

        <h1 className="mb-2 text-3xl font-black text-slate-900">Sua Empresa</h1>
        <p className="mb-8 text-sm font-medium text-slate-400">
          Configure as informações que aparecerão nos seus relatórios e PDF.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="space-y-1">
            <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
              Nome da Empresa
            </label>
            <input
              name="name"
              required
              defaultValue={initialData?.name}
              placeholder="Ex: Marisco Fresco Lda"
              className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
              NIF (Opcional)
            </label>
            <input
              name="nif"
              defaultValue={initialData?.nif}
              placeholder="540..."
              className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
              Telefone
            </label>
            <input
              name="phone"
              defaultValue={initialData?.phone}
              placeholder="+244..."
              className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
              Endereço
            </label>
            <input
              name="address"
              defaultValue={initialData?.address}
              placeholder="Luanda, Angola"
              className="w-full rounded-2xl border-none bg-slate-50 p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 p-5 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-blue-200 transition-all active:scale-95"
          >
            <Save className="h-4 w-4" />
            {loading ? 'Salvando...' : 'Finalizar Configuração'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
