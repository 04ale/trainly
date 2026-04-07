import { TrendingUp, TrendingDown, Search, Trash2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "@/components/ui/button"

interface RevenueItem {
  id: string
  start_time: string
  client_name: string
  service_name: string
  price: number
  payment_method: string | null
  fee_amount: number | null
}

interface Expense {
  id: string
  date: string
  category: string | null
  description: string | null
  amount: number
}

interface FinanceTablesProps {
  revenueItems: RevenueItem[]
  expenses: Expense[]
  revenueSearchTerm: string
  expenseSearchTerm: string
  onRevenueSearchChange: (value: string) => void
  onExpenseSearchChange: (value: string) => void
  onDeleteExpense: (id: string) => void
}

export function FinanceTables({
  revenueItems,
  expenses,
  revenueSearchTerm,
  expenseSearchTerm,
  onRevenueSearchChange,
  onExpenseSearchChange,
  onDeleteExpense
}: FinanceTablesProps) {
  
  const filteredRevenue = revenueItems.filter(item => 
    item.client_name?.toLowerCase().includes(revenueSearchTerm.toLowerCase()) ||
    item.service_name?.toLowerCase().includes(revenueSearchTerm.toLowerCase())
  )

  const filteredExpenses = expenses.filter(expense => 
    expense.description?.toLowerCase().includes(expenseSearchTerm.toLowerCase()) ||
    expense.category?.toLowerCase().includes(expenseSearchTerm.toLowerCase())
  )

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Revenue Table */}
      <Card className="rounded-3xl shadow-sm border overflow-hidden">
        <div className="p-5 sm:p-6 border-b bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-serif font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Entradas Detalhadas
            </h3>
            <p className="text-sm text-muted-foreground">Faturamento bruto por serviço</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar entradas..." 
              className="pl-9 rounded-xl h-9 text-sm"
              value={revenueSearchTerm}
              onChange={(e) => onRevenueSearchChange(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Cliente / Serviço</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Data</th>
                <th className="py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider text-center">Método</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Taxa</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y border-b">
              {filteredRevenue.length > 0 ? (
                filteredRevenue.map((item, index) => (
                  <tr key={index} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium">{item.client_name || 'Cliente'}</p>
                      <p className="text-xs text-muted-foreground">{item.service_name || 'Serviço'}</p>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {item.start_time ? format(new Date(item.start_time), "dd/MM/yyyy", { locale: ptBR }) : '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                       <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                         item.payment_method === 'PIX' ? 'bg-emerald-100 text-emerald-700' :
                         item.payment_method === 'Cartão' ? 'bg-blue-100 text-blue-700' :
                         item.payment_method === 'Dinheiro' ? 'bg-amber-100 text-amber-700' :
                         'bg-muted text-muted-foreground'
                       }`}>
                         {item.payment_method || '-'}
                       </span>
                    </td>
                    <td className="py-3 px-4 text-right text-muted-foreground text-xs">
                      {item.fee_amount ? `- ${formatCurrency(item.fee_amount)}` : '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-emerald-600">
                      {formatCurrency(item.price - (item.fee_amount || 0))}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-muted-foreground italic">
                    Nenhuma entrada encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Expenses Table */}
      <Card className="rounded-3xl shadow-sm border overflow-hidden">
        <div className="p-5 sm:p-6 border-b bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-serif font-bold flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              Saídas Detalhadas
            </h3>
            <p className="text-sm text-muted-foreground">Gastos e investimentos</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar despesas..." 
              className="pl-9 rounded-xl h-9 text-sm"
              value={expenseSearchTerm}
              onChange={(e) => onExpenseSearchChange(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Descrição / Categoria</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Data</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground uppercase text-[10px] tracking-wider">Valor</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="py-3 px-4">
                      <p className="font-medium">{expense.description}</p>
                      <p className="text-xs text-muted-foreground capitalize">{expense.category}</p>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {expense.date ? format(new Date(expense.date), "dd/MM/yyyy", { locale: ptBR }) : '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-rose-600">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => onDeleteExpense(expense.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-muted-foreground italic">
                    Nenhuma despesa encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
