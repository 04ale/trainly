import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { X, TrendingUp, CheckCircle2, Clock, Loader2, Download, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Borders } from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface RevenueItem {
  id: string;
  start_time: string;
  client_name: string;
  service_name: string;
  price: number;
}

interface RevenueModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalRevenue: number;
  trend?: string;
  trendType?: 'positive' | 'neutral' | 'negative';
}

export function RevenueModal({ isOpen, onClose, totalRevenue, trend, trendType }: RevenueModalProps) {
  const [items, setItems] = useState<RevenueItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    fetchDetails();
  }, [isOpen]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const now = new Date();
      const mStart = startOfMonth(now).toISOString();
      const mEnd = endOfMonth(now).toISOString();

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          start_time,
          clients (full_name),
          services (name, price)
        `)
        .eq('professional_id', user.id)
        .eq('status', 'completed')
        .gte('start_time', mStart)
        .lte('start_time', mEnd)
        .order('start_time', { ascending: false });

      if (error) throw error;

      setItems((data || []).map((a: any) => ({
        id: a.id,
        start_time: a.start_time,
        client_name: a.clients?.full_name || 'Cliente',
        service_name: a.services?.name || 'Serviço',
        price: a.services?.price || 0,
      })));
    } catch (err) {
      console.error('Error fetching revenue details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (items.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    try {
      const ExcelJS = (await import('exceljs')).default;
      const saveAs = (await import('file-saver')).default;

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Faturamento');

      // Title/Header row style - Apply ONLY to the first 4 cells
      const headerRow = worksheet.addRow(['Data', 'Cliente', 'Serviço', 'Valor (R$)']);
      const borderStyle: Partial<Borders> = {
        top: { style: 'thin' as any, color: { argb: 'FF000000' } },
        left: { style: 'thin' as any, color: { argb: 'FF000000' } },
        bottom: { style: 'thin' as any, color: { argb: 'FF000000' } },
        right: { style: 'thin' as any, color: { argb: 'FF000000' } }
      };

      for (let i = 1; i <= 4; i++) {
        const cell = headerRow.getCell(i);
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'E2B49A' }
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = borderStyle;
      }

      // Add data
      items.forEach(item => {
        const row = worksheet.addRow([
          format(new Date(item.start_time), "dd/MM/yyyy HH:mm"),
          item.client_name,
          item.service_name,
          Number(item.price) || 0
        ]);

        for (let i = 1; i <= 4; i++) {
          const cell = row.getCell(i);
          cell.alignment = { vertical: 'middle' };
          cell.border = borderStyle;
          if (i === 4) cell.numFmt = '"R$ " #,##0.00';
        }
      });

      // Total row - Apply borders to cells 1 to 4
      const totalRow = worksheet.addRow(['', '', 'TOTAL', Number(totalRevenue) || 0]);
      for (let i = 1; i <= 4; i++) {
        const cell = totalRow.getCell(i);
        cell.border = borderStyle;
        if (i === 3) {
          cell.font = { bold: true, size: 12 };
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        }
        if (i === 4) {
          cell.numFmt = '"R$ " #,##0.00';
          cell.font = { bold: true, color: { argb: 'E2B49A' }, size: 12 };
          cell.alignment = { vertical: 'middle' };
        }
      }

      // Column widths
      worksheet.columns = [
        { width: 22 },
        { width: 35 },
        { width: 35 },
        { width: 20 }
      ];

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `relatorio_faturamento_gracely_${format(new Date(), 'MM_yyyy')}.xlsx`);

      toast.success('Excel exportado com sucesso!');
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Erro ao gerar relatório.');
    }
  };
  
  const handleExportPDF = () => {
    if (items.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    try {
      const doc = new jsPDF();
      const now = new Date();
      const monthLabel = format(now, 'MMMM yyyy', { locale: ptBR });
      
      // Title
      doc.setFontSize(20);
      doc.setTextColor(226, 180, 154); // peach #E2B49A
      doc.text('Relatório de Faturamento - Gracely', 14, 22);
      
      // Subtitle
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Período: ${monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}`, 14, 30);
      doc.text(`Gerado em: ${format(now, "dd/MM/yyyy 'às' HH:mm")}`, 14, 36);

      // Table data
      const tableData = items.map(item => [
        format(new Date(item.start_time), "dd/MM/yyyy HH:mm"),
        item.client_name,
        item.service_name,
        `R$ ${item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      ]);

      // Add Total Row
      tableData.push([
        '',
        '',
        'TOTAL:',
        `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Data', 'Cliente', 'Serviço', 'Valor']],
        body: tableData,
        headStyles: { 
          fillColor: [226, 180, 154], // peach #E2B49A
          fontSize: 12,
          halign: 'center'
        },
        bodyStyles: {
          fontSize: 10
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 'auto' },
          3: { halign: 'right', cellWidth: 35 }
        },
        didParseCell: (data) => {
          // Style total row
          if (data.row.index === tableData.length - 1) {
            data.cell.styles.fontStyle = 'bold';
            if (data.column.index === 3) {
              data.cell.styles.textColor = [226, 180, 154]; // peach #E2B49A
            }
          }
        }
      });

      doc.save(`relatorio_faturamento_gracely_${format(now, 'MM_yyyy')}.pdf`);
      toast.success('PDF exportado com sucesso!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Erro ao gerar PDF.');
    }
  };

  if (!isOpen) return null;

  const monthLabel = format(new Date(), 'MMMM yyyy', { locale: ptBR });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-card rounded-3xl shadow-2xl border w-full max-w-lg max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300 mx-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="bg-emerald-500/10 p-2 rounded-2xl shrink-0">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-foreground">Faturamento</h2>
              <p className="text-[10px] sm:text-xs text-muted-foreground capitalize">{monthLabel}</p>
            </div>
            <button
              onClick={onClose}
              className="sm:hidden ml-auto p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start">
            <div className="flex items-center gap-2 flex-1 sm:flex-none">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl h-9 border-border text-foreground hover:bg-muted font-bold transition-all flex-1 sm:flex-none"
                onClick={handleExport}
                disabled={loading || items.length === 0}
              >
                <Download className="w-4 h-4 sm:mr-2 text-emerald-600" />
                <span className="hidden sm:inline">Excel</span>
                <span className="sm:hidden">Excel</span>
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl h-9 border-border text-foreground hover:bg-muted font-bold transition-all flex-1 sm:flex-none"
                onClick={handleExportPDF}
                disabled={loading || items.length === 0}
              >
                <FileDown className="w-4 h-4 sm:mr-2 text-emerald-600" />
                <span className="hidden sm:inline">PDF</span>
                <span className="sm:hidden">PDF</span>
              </Button>
            </div>
            <div className="hidden sm:block pl-2 border-l border-border h-6 ml-2" />
            <button
              onClick={onClose}
              className="hidden sm:block p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Total Banner */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 bg-emerald-500/5 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shrink-0">
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Total do Mês</p>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
              R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          {trend && (
            <span className={`text-[11px] sm:text-sm font-bold px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl ${trendType === 'positive' ? 'bg-emerald-500/10 text-emerald-600' :
              trendType === 'negative' ? 'bg-destructive/10 text-destructive' :
                'bg-muted text-muted-foreground'
              }`}>
              {trend} <span className="hidden sm:inline">vs. mês anterior</span>
            </span>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-primary/20 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-primary/40">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/40" />
              </div>
              <p className="font-bold text-foreground">Nenhum atendimento</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">Conclua atendimentos para ver aqui.</p>
            </div>
          ) : (
            <>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2 sm:mb-4 px-1">
                {items.length} atendimento{items.length !== 1 ? 's' : ''} concluído{items.length !== 1 ? 's' : ''}
              </p>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl bg-muted/20 border border-border/50 hover:bg-muted/40 transition-colors"
                >
                  <div className="bg-emerald-500/10 p-1.5 sm:p-2 rounded-xl shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground text-xs sm:text-sm truncate">{item.client_name}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{item.service_name}</p>
                    <p className="text-[9px] sm:text-[10px] text-muted-foreground/60 flex items-center gap-1 mt-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {format(new Date(item.start_time), "dd/MM 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-emerald-600 text-xs sm:text-sm">
                      R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t shrink-0">
          <Button variant="outline" className="w-full rounded-xl" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
