import { useState } from 'react';
import { formatCurrency } from '../lib/utils';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { FileText, Download, TrendingUp, History, Package, Building2, Pencil } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompanySetup } from './CompanySetup';
import { useData } from '../context/DataContext';

export function Reports() {
  const [generating, setGenerating] = useState(false);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const { company, products, sales } = useData();

  const generatePDF = async (period: 'daily' | 'weekly' | 'monthly') => {
    setGenerating(true);
    try {
      const now = new Date();
      const ranges = {
        daily: { start: startOfDay(now), end: endOfDay(now), label: 'Diário' },
        weekly: { start: startOfWeek(now), end: endOfWeek(now), label: 'Semanal' },
        monthly: { start: startOfMonth(now), end: endOfMonth(now), label: 'Mensal' },
      };

      const range = ranges[period];
      const startMs = range.start.getTime();
      const endMs = range.end.getTime();
      const periodSales = sales.filter((s) => s.timestamp >= startMs && s.timestamp <= endMs);

      const doc = new jsPDF();

      if (company) {
        doc.setFontSize(22);
        doc.setTextColor(37, 99, 235);
        doc.text(company.name, 14, 20);

        doc.setFontSize(10);
        doc.setTextColor(100);
        let headerY = 27;
        if (company.nif) {
          doc.text(`NIF: ${company.nif}`, 14, headerY);
          headerY += 5;
        }
        if (company.phone) {
          doc.text(`Tel: ${company.phone}`, 14, headerY);
          headerY += 5;
        }
        if (company.address) {
          doc.text(company.address, 14, headerY);
        }
      } else {
        doc.setFontSize(22);
        doc.setTextColor(30);
        doc.text('Gestão de Frescos & Mariscos', 14, 20);
      }

      doc.setFontSize(14);
      doc.setTextColor(30);
      doc.text(`Relatório ${range.label}`, 14, 50);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Gerado em: ${format(now, 'dd/MM/yyyy HH:mm')}`, 14, 57);

      const totalVal = periodSales.reduce((sum, s) => sum + s.totalPrice, 0);
      const deliveryVal = periodSales.reduce((sum, s) => sum + s.deliveryFee, 0);

      doc.setFontSize(10);
      doc.text(`Vendas: ${formatCurrency(totalVal)}`, 14, 70);
      doc.text(`Entregas: ${formatCurrency(deliveryVal)}`, 14, 77);
      doc.setFontSize(11);
      doc.setTextColor(30);
      doc.text(`Faturamento Total: ${formatCurrency(totalVal + deliveryVal)}`, 14, 87);

      autoTable(doc, {
        startY: 95,
        head: [['Data', 'Produto', 'Uni.', 'Qtd', 'Preço Unit.', 'Subtotal', 'Entr. Bruto', 'Custo Entr.', 'Lucro Entr.']],
        body: periodSales.map((s) => [
          format(s.timestamp, 'dd/MM HH:mm'),
          s.productName,
          s.saleUnit || 'unid',
          s.quantity,
          formatCurrency(s.unitPrice),
          formatCurrency(s.totalPrice),
          formatCurrency(s.deliveryFee),
          formatCurrency(s.deliveryCost || 0),
          formatCurrency(s.deliveryFee - (s.deliveryCost || 0)),
        ]),
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 6, cellPadding: 2 },
      });

      const lastAuto = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
      const finalY = (lastAuto?.finalY ?? 95) + 20;
      doc.setFontSize(12);
      doc.text('Resumo de Estoque Atual', 14, finalY);

      autoTable(doc, {
        startY: finalY + 5,
        head: [['Produto', 'Qtd Restante', 'Peso Unit.', 'Minimo']],
        body: products.map((p) => [
          p.name,
          `${p.quantity} unid.`,
          `${p.weight} kg`,
          p.minStock,
        ]),
        headStyles: { fillColor: [50, 50, 50] },
      });

      doc.save(`Relatorio_${period}_${format(now, 'yyyy-MM-dd')}.pdf`);
    } catch (error) {
      console.error(error);
      alert('Erro ao gerar PDF.');
    } finally {
      setGenerating(false);
    }
  };

  const menu = [
    { id: 'daily' as const, title: 'Diário', desc: 'Resumo das vendas de hoje', icon: History },
    { id: 'weekly' as const, title: 'Semanal', desc: 'Desempenho da última semana', icon: TrendingUp },
    { id: 'monthly' as const, title: 'Mensal', desc: 'Balanço mensal completo', icon: FileText },
  ];

  return (
    <div className="flex flex-col gap-6 px-4 py-6 pb-24">
      <header className="flex flex-col gap-1">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Relatórios</h1>
            <p className="text-sm font-medium text-slate-400">Exportar dados em formato PDF.</p>
          </div>
          {company && (
            <button
              type="button"
              onClick={() => setIsEditingCompany(true)}
              className="rounded-2xl border border-slate-100 bg-white p-3 text-slate-400 shadow-sm transition-transform active:scale-90"
            >
              <Building2 className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {company && (
        <div className="flex items-center justify-between rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm">
          <div>
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Empresa
            </span>
            <h3 className="text-lg font-black text-slate-900">{company.name}</h3>
            <p className="mt-0.5 text-xs font-medium text-slate-400">{company.phone || 'Sem telefone'}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingCompany(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition-colors hover:text-blue-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {menu.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={generating}
            onClick={() => generatePDF(item.id)}
            className="group flex items-center justify-between rounded-[2.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-slate-50 text-slate-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600">
                <item.icon className="h-7 w-7" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-black leading-tight text-slate-900">{item.title}</h3>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{item.desc}</p>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-50 transition-colors group-hover:bg-blue-600">
              <Download className="h-5 w-5 text-slate-300 group-hover:text-white" />
            </div>
          </button>
        ))}
      </div>

      {isEditingCompany && (
        <CompanySetup onComplete={() => setIsEditingCompany(false)} initialData={company ?? undefined} />
      )}

      <div className="relative mt-2 overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 text-white">
        <div className="relative z-10 flex flex-col gap-2">
          <h4 className="flex items-center gap-2 text-xl font-black leading-tight">
            <Package className="h-5 w-5 text-blue-400" />
            Controle Total
          </h4>
          <p className="text-xs font-medium leading-relaxed opacity-60">
            Seus relatórios incluem detalhes de estoque e vendas para ajudar no planejamento de compras futuras.
          </p>
        </div>
        <div className="absolute right-0 top-0 p-4 opacity-5">
          <FileText className="h-40 w-40" />
        </div>
      </div>
    </div>
  );
}
