import { Button } from "@/components/ui/button"
import { CalendarIcon, FileDown, Layout, FileText, Plus } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface FinanceHeaderProps {
  onNewExpense: () => void
  onExportXLSX: () => void
  onExportPDF: () => void
}

export function FinanceHeader({ onNewExpense, onExportXLSX, onExportPDF }: FinanceHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Financeiro</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Gestão simplificada de faturamento, gastos e lucro.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button variant="outline" className="rounded-xl h-10 px-3 sm:px-4 text-xs sm:text-sm flex-1 sm:flex-none">
          <CalendarIcon className="w-4 h-4 mr-2" />
          <span className="hidden xs:inline">{format(new Date(), "MMMM 'de' yyyy", { locale: ptBR })}</span>
          <span className="xs:hidden">{format(new Date(), "MMM/yy", { locale: ptBR })}</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="rounded-xl h-10 px-3 sm:px-4 text-xs sm:text-sm flex-1 sm:flex-none">
              <FileDown className="w-4 h-4 mr-2" />
              Relatório
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl w-48">
            <DropdownMenuItem onClick={onExportXLSX} className="cursor-pointer">
              <Layout className="w-4 h-4 mr-2" />
              Exportar Excel
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportPDF} className="cursor-pointer">
              <FileText className="w-4 h-4 mr-2" />
              Exportar PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          className="rounded-xl h-10 px-3 sm:px-4 text-xs sm:text-sm shadow-lg shadow-primary/20 flex-1 sm:flex-none"
          onClick={onNewExpense}
        >
          <Plus className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Nova Despesa</span>
          <span className="sm:hidden">Despesa</span>
        </Button>
      </div>
    </div>
  )
}
