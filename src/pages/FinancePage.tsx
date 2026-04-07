import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { toast } from "sonner"
import { format, startOfMonth, endOfMonth, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ExpenseModal } from "@/components/finance/ExpenseModal"
import AppLayout from "@/components/layout/AppLayout"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

// New modular components
import { FinanceHeader } from "@/components/finance/FinanceHeader"
import { FinanceSummaryCards } from "@/components/finance/FinanceSummaryCards"
import { FinanceTables } from "@/components/finance/FinanceTables"
import { FinanceSkeletons } from "@/components/finance/FinanceSkeletons"

interface Expense {
  id: string
  amount: number
  category: string
  description: string | null
  date: string
  created_at: string
}

interface RevenueItem {
  id: string
  start_time: string
  client_name: string
  client_phone: string | null
  service_name: string
  price: number
  payment_method: string | null
  fee_amount: number | null
}

interface FinancialSummary {
  revenue: number
  expenses: number
  fees: number
  profit: number
  pendingRevenue: number
}

export default function FinancePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [summary, setSummary] = useState<FinancialSummary>({
    revenue: 0,
    expenses: 0,
    fees: 0,
    profit: 0,
    pendingRevenue: 0
  })
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [revenueItems, setRevenueItems] = useState<RevenueItem[]>([])
  const [pendingRevenueItems, setPendingRevenueItems] = useState<RevenueItem[]>([])
  const [expenseSearchTerm, setExpenseSearchTerm] = useState("")
  const [revenueSearchTerm, setRevenueSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchFinancialData()
  }, [])

  const fetchFinancialData = async () => {
    setIsLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const now = new Date()
      const start = startOfMonth(now)
      const end = endOfMonth(now)

      // Fetch completed appointments for revenue
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          start_time,
          is_paid,
          payment_method,
          fee_amount,
          fee_percentage,
          clients (full_name, phone),
          services (name, price)
        `)
        .eq('professional_id', user.id)
        .eq('status', 'completed')
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())
        .order('start_time', { ascending: false })

      // Fetch expenses
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('*')
        .eq('professional_id', user.id)
        .gte('date', start.toISOString())
        .lte('date', end.toISOString())
        .order('date', { ascending: false })

      // Calculate and consolidate
      const mappedRevenue = (appointments || []).map((app: any) => {
        const service = Array.isArray(app.services) ? app.services[0] : app.services
        const client = Array.isArray(app.clients) ? app.clients[0] : app.clients
        const price = Number(service?.price || 0)

        return {
          id: app.id,
          start_time: app.start_time,
          client_name: client?.full_name || 'Cliente',
          client_phone: client?.phone || null,
          service_name: service?.name || 'Serviço',
          price: price,
          is_paid: app.is_paid,
          payment_method: app.payment_method,
          fee_amount: app.fee_amount || 0
        }
      })

      const paidRevenueItems = mappedRevenue.filter(item => item.is_paid)
      const revTotal = paidRevenueItems.reduce((acc, curr) => acc + curr.price, 0)
      const feesTotal = paidRevenueItems.reduce((acc, curr) => acc + (curr.fee_amount || 0), 0)
      const pendTotal = mappedRevenue
        .filter(item => !item.is_paid)
        .reduce((acc, curr) => acc + curr.price, 0)

      let expTotal = 0
      expensesData?.forEach(exp => {
        expTotal += Number(exp.amount)
      })

      setSummary({
        revenue: revTotal,
        expenses: expTotal,
        fees: feesTotal,
        profit: revTotal - expTotal - feesTotal,
        pendingRevenue: pendTotal
      })
      setExpenses(expensesData || [])
      setRevenueItems(paidRevenueItems)
      setPendingRevenueItems(mappedRevenue.filter(item => !item.is_paid))

    } catch (err) {
      console.error('Error fetching financial data:', err)
      toast.error('Erro ao carregar dados financeiros')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteExpense = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta despesa?')) return

    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Despesa excluída com sucesso')
      fetchFinancialData()
    } catch (err) {
      console.error('Error deleting expense:', err)
      toast.error('Erro ao excluir despesa')
    }
  }

  const handleExportXLSX = async () => {
    if (expenses.length === 0 && summary.revenue === 0) {
      toast.error('Nenhum dado para exportar')
      return
    }

    try {
      const ExcelJS = (await import('exceljs')).default
      const saveAs = (await import('file-saver')).default

      const workbook = new ExcelJS.Workbook()
      const worksheet = workbook.addWorksheet('Financeiro')

      const borderStyle = {
        top: { style: 'thin' as any, color: { argb: 'FF000000' } },
        left: { style: 'thin' as any, color: { argb: 'FF000000' } },
        bottom: { style: 'thin' as any, color: { argb: 'FF000000' } },
        right: { style: 'thin' as any, color: { argb: 'FF000000' } }
      }

      // Title & Summary Section
      const titleRow = worksheet.addRow(['RELATÓRIO FINANCEIRO - GRACELY'])
      titleRow.getCell(1).font = { bold: true, size: 16, color: { argb: 'E2B49A' } }
      worksheet.addRow([`Período: ${format(new Date(), "MMMM 'de' yyyy", { locale: ptBR })}`]).getCell(1).font = { italic: true }
      worksheet.addRow([])

      const summaryHeader = worksheet.addRow(['RESUMO MENSAL'])
      summaryHeader.getCell(1).font = { bold: true, size: 12 }

      const r1 = worksheet.addRow(['Faturamento (Entradas)', summary.revenue])
      const r2 = worksheet.addRow(['Taxas de Operação', summary.fees])
      const r3 = worksheet.addRow(['Despesas (Saídas)', summary.expenses])
      const r4 = worksheet.addRow(['LUCRO LÍQUIDO', summary.profit])

      // Style Summary
      const summaryRows = [r1, r2, r3, r4]
      summaryRows.forEach((row, idx) => {
        row.getCell(1).border = borderStyle
        row.getCell(2).border = borderStyle
        row.getCell(2).numFmt = '"R$ " #,##0.00'
        if (idx === 3) {
          row.getCell(1).font = { bold: true }
          row.getCell(2).font = { bold: true, color: { argb: 'E2B49A' } }
        }
      })

      worksheet.addRow([])
      worksheet.addRow([])

      // --- Revenue Section ---
      const revenueHeader = worksheet.addRow(['ENTRADAS (FATURAMENTO)'])
      revenueHeader.getCell(1).font = { bold: true, size: 12, color: { argb: '10B981' } } // Emerald color
      worksheet.addRow([])

      const revHeaderRow = worksheet.addRow(['Data', 'Cliente', 'Serviço', 'Método', 'Valor (R$)', 'Taxa (R$)', 'Líquido (R$)'])
      for (let i = 1; i <= 7; i++) {
        const cell = revHeaderRow.getCell(i)
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E2B49A' } }
        cell.alignment = { vertical: 'middle', horizontal: 'center' }
        cell.border = borderStyle
      }

      revenueItems.forEach(item => {
        const row = worksheet.addRow([
          format(parseISO(item.start_time), "dd/MM/yyyy HH:mm"),
          item.client_name,
          item.service_name,
          item.payment_method || '-',
          Number(item.price),
          Number(item.fee_amount || 0),
          Number(item.price) - Number(item.fee_amount || 0)
        ])
        for (let i = 1; i <= 7; i++) {
          const cell = row.getCell(i)
          cell.alignment = { vertical: 'middle' }
          cell.border = borderStyle
          if (i >= 5) cell.numFmt = '"R$ " #,##0.00'
        }
      })

      worksheet.addRow([])
      worksheet.addRow([])

      // --- Expenses Section ---
      const expenseHeaderRowTitle = worksheet.addRow(['SAÍDAS (DESPESAS)'])
      expenseHeaderRowTitle.getCell(1).font = { bold: true, size: 12, color: { argb: 'E11D48' } } // Rose color
      worksheet.addRow([])

      const headerRow = worksheet.addRow(['Data', 'Categoria', 'Descrição', 'Valor (R$)'])
      for (let i = 1; i <= 4; i++) {
        const cell = headerRow.getCell(i)
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'E2B49A' }
        }
        cell.alignment = { vertical: 'middle', horizontal: 'center' }
        cell.border = borderStyle
      }

      // Add Expenses data
      expenses.forEach(exp => {
        const row = worksheet.addRow([
          format(parseISO(exp.date), "dd/MM/yyyy"),
          exp.category,
          exp.description || '-',
          Number(exp.amount)
        ])

        for (let i = 1; i <= 4; i++) {
          const cell = row.getCell(i)
          cell.alignment = { vertical: 'middle' }
          cell.border = borderStyle
          if (i === 4) cell.numFmt = '"R$ " #,##0.00'
        }
      })

      // Column widths
      worksheet.columns = [
        { width: 20 },
        { width: 30 },
        { width: 40 },
        { width: 20 },
        { width: 15 },
        { width: 15 },
        { width: 15 }
      ]

      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      saveAs(blob, `financeiro_gracely_${format(new Date(), 'MM_yyyy')}.xlsx`)
      toast.success('Excel exportado com sucesso!')
    } catch (err) {
      console.error('Error exporting XLSX:', err)
      toast.error('Erro ao exportar Excel')
    }
  }

  const handleExportPDF = () => {
    if (expenses.length === 0 && summary.revenue === 0) {
      toast.error('Nenhum dado para exportar')
      return
    }

    try {
      const doc = new jsPDF()
      const now = new Date()
      const monthLabel = format(now, "MMMM 'de' yyyy", { locale: ptBR })

      // Title
      doc.setFontSize(20)
      doc.setTextColor(226, 180, 154) // #E2B49A
      doc.text('Relatório Financeiro - Gracely', 14, 22)

      // Subtitle
      doc.setFontSize(11)
      doc.setTextColor(100)
      doc.text(`Período: ${monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}`, 14, 30)
      doc.text(`Gerado em: ${format(now, "dd/MM/yyyy 'às' HH:mm")}`, 14, 36)

      // Summary table
      autoTable(doc, {
        startY: 45,
        head: [['Resumo Mensal', 'Valor']],
        body: [
          ['Faturamento (Entradas)', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.revenue)],
          ['Taxas de Operação', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.fees)],
          ['Despesas (Saídas)', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.expenses)],
          ['LUCRO LÍQUIDO', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.profit)]
        ],
        theme: 'plain',
        headStyles: { fontSize: 12, fontStyle: 'bold', textColor: [0, 0, 0] },
        bodyStyles: { fontSize: 10 },
        didParseCell: (data) => {
          if (data.row.index === 3) {
            data.cell.styles.fontStyle = 'bold'
            if (data.column.index === 1) data.cell.styles.textColor = [226, 180, 154]
          }
        }
      })

      // Revenue Table
      doc.setFontSize(12)
      doc.setTextColor(16, 185, 129) // Emerald-500
      doc.text('Entradas (Faturamento)', 14, (doc as any).lastAutoTable.finalY + 15)

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Data', 'Cliente', 'Serviço', 'Taxa', 'Valor']],
        body: revenueItems.map(item => [
          format(parseISO(item.start_time), "dd/MM HH:mm"),
          item.client_name,
          item.service_name,
          new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.fee_amount || 0),
          new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price - (item.fee_amount || 0))
        ]),
        theme: 'striped',
        headStyles: {
          fillColor: [226, 180, 154],
          fontSize: 11,
          halign: 'center'
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          3: { halign: 'right' }
        }
      })

      // Detailed Expenses
      doc.setFontSize(12)
      doc.setTextColor(225, 29, 72) // Rose-600
      doc.text('Saídas (Despesas)', 14, (doc as any).lastAutoTable.finalY + 15)

      const tableData = expenses.map(exp => [
        format(parseISO(exp.date), "dd/MM/yyyy"),
        exp.category,
        exp.description || '-',
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(exp.amount)
      ])

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Data', 'Categoria', 'Descrição', 'Valor']],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [226, 180, 154],
          fontSize: 11,
          halign: 'center'
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          3: { halign: 'right' }
        }
      })

      doc.save(`financeiro_gracely_${format(now, 'MM_yyyy')}.pdf`)
      toast.success('PDF exportado com sucesso!')
    } catch (err) {
      console.error('Error exporting PDF:', err)
      toast.error('Erro ao exportar PDF')
    }
  }

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <FinanceHeader 
          onNewExpense={() => setIsModalOpen(true)}
          onExportXLSX={handleExportXLSX}
          onExportPDF={handleExportPDF}
        />

        <ExpenseModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchFinancialData}
        />

        {isLoading ? (
          <FinanceSkeletons />
        ) : (
          <div className="space-y-8 animate-in zoom-in-95 duration-700">
            <FinanceSummaryCards 
              summary={summary} 
              pendingItems={pendingRevenueItems}
            />
            
            <FinanceTables 
              revenueItems={revenueItems}
              expenses={expenses}
              revenueSearchTerm={revenueSearchTerm}
              expenseSearchTerm={expenseSearchTerm}
              onRevenueSearchChange={setRevenueSearchTerm}
              onExpenseSearchChange={setExpenseSearchTerm}
              onDeleteExpense={handleDeleteExpense}
            />
          </div>
        )}
      </div>
    </AppLayout>
  )
}
