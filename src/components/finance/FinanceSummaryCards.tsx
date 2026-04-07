import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownRight, PieChart } from "lucide-react"
import { PendingRevenueModal } from "./PendingRevenueModal"

interface RevenueItem {
  id: string
  start_time: string
  client_name: string
  client_phone: string | null
  service_name: string
  price: number
}

interface FinanceSummaryCardsProps {
  summary: {
    revenue: number
    expenses: number
    profit: number
    pendingRevenue: number
  }
  pendingItems: RevenueItem[]
}

export function FinanceSummaryCards({ summary, pendingItems }: FinanceSummaryCardsProps) {
  const [isPendingModalOpen, setIsPendingModalOpen] = useState(false)

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="rounded-3xl border-none bg-primary/5 shadow-sm border overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-medium text-primary/60 uppercase tracking-wider">Lucro Líquido</p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1">
                {formatCurrency(summary.profit)}
              </h3>
              <div className="flex items-center gap-1 mt-2 text-[10px] text-primary font-medium bg-primary/10 w-fit px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" />
                <span>Seu resultado real</span>
              </div>
            </div>
            <div className="p-2 sm:p-2.5 bg-primary/10 rounded-2xl text-primary shrink-0 ml-2">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl shadow-sm border overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider">Entradas (Pago)</p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1 text-emerald-600">
                {formatCurrency(summary.revenue)}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-2">Agendamentos concluídos</p>
            </div>
            <div className="p-2 sm:p-2.5 bg-emerald-100 dark:bg-emerald-950/30 rounded-2xl text-emerald-600 shrink-0 ml-2">
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl shadow-sm border overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider">Despesas</p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1 text-rose-600">
                {formatCurrency(summary.expenses)}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-2">Custos e materiais</p>
            </div>
            <div className="p-2 sm:p-2.5 bg-rose-100 dark:bg-rose-950/30 rounded-2xl text-rose-600 shrink-0 ml-2">
              <ArrowDownRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card 
        className="rounded-3xl shadow-sm border overflow-hidden cursor-pointer hover:bg-amber-50/50 dark:hover:bg-amber-950/10 transition-colors group"
        onClick={() => setIsPendingModalOpen(true)}
      >
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider">A Receber</p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1 text-amber-600">
                {formatCurrency(summary.pendingRevenue)}
              </h3>
              <div className="flex items-center gap-1 mt-2">
                <p className="text-[10px] text-muted-foreground">Falta marcar como pago</p>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              </div>
            </div>
            <div className="p-2 sm:p-2.5 bg-amber-100 dark:bg-amber-950/30 rounded-2xl text-amber-600 shrink-0 ml-2 group-hover:scale-110 transition-transform">
              <PieChart className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        </CardContent>
      </Card>

      <PendingRevenueModal 
        isOpen={isPendingModalOpen}
        onClose={() => setIsPendingModalOpen(false)}
        items={pendingItems}
        total={summary.pendingRevenue}
      />
    </div>
  )
}
