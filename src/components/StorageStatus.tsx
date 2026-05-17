import { Cloud, CloudOff, HardDrive } from 'lucide-react';
import { cn } from '../lib/utils';
import { useData } from '../context/DataContext';

export function StorageStatus() {
  const { mode, networkOnline } = useData();
  const isCloud = mode === 'firebase';

  return (
    <div
      className={cn(
        'mx-4 mt-2 mb-1 flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-[10px] font-bold uppercase tracking-widest',
        isCloud
          ? networkOnline
            ? 'bg-blue-50 text-blue-700'
            : 'bg-amber-50 text-amber-800'
          : 'bg-slate-100 text-slate-600',
      )}
      role="status"
    >
      {isCloud ? (
        networkOnline ? (
          <>
            <Cloud className="h-3.5 w-3.5" aria-hidden />
            Firebase · dados em nuvem e cache local
          </>
        ) : (
          <>
            <CloudOff className="h-3.5 w-3.5" aria-hidden />
            Offline · alterações guardadas localmente e sincronizam ao voltar
          </>
        )
      ) : (
        <>
          <HardDrive className="h-3.5 w-3.5" aria-hidden />
          Apenas este dispositivo (configure Firebase para nuvem)
        </>
      )}
    </div>
  );
}
