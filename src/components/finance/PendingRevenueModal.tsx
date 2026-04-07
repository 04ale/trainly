import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { format, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Calendar, User, Briefcase, DollarSign, MessageCircle } from "lucide-react"

interface RevenueItem {
  id: string
  start_time: string
  client_name: string
  client_phone: string | null
  service_name: string
  price: number
}

interface PendingRevenueModalProps {
  isOpen: boolean
  onClose: () => void
  items: RevenueItem[]
  total: number
}

export function PendingRevenueModal({ isOpen, onClose, items, total }: PendingRevenueModalProps) {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

  const handleWhatsApp = (item: RevenueItem) => {
    if (!item.client_phone) return

    const message = `Olá ${item.client_name}! Passando para lembrar do seu atendimento de ${item.service_name} no valor de ${formatCurrency(item.price)}. Como você prefere realizar o pagamento? 😊`
    const encodedMessage = encodeURIComponent(message)
    const phone = item.client_phone.replace(/\D/g, '')
    window.open(`https://wa.me/55${phone}?text=${encodedMessage}`, '_blank')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-card border-none rounded-3xl shadow-xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-serif text-2xl text-amber-600 flex items-center gap-2">
            Detalhes: A Receber
          </DialogTitle>
          <p className="text-sm text-muted-foreground">Agendamentos concluídos que ainda não foram marcados como pagos.</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {items.length > 0 ? (
              items.map((item) => (
                <div key={item.id} className="p-4 bg-muted/20 border rounded-2xl space-y-4 hover:bg-muted/30 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                        {item.client_name}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Briefcase className="w-3.5 h-3.5" />
                        {item.service_name}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(parseISO(item.start_time), "dd 'de' MMM 'às' HH:mm", { locale: ptBR })}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-amber-600 bg-amber-500/10 px-3 py-1.5 rounded-xl w-fit">
                      <DollarSign className="w-4 h-4" />
                      {formatCurrency(item.price)}
                    </div>
                  </div>
                  
                  {item.client_phone && (
                    <Button 
                      onClick={() => handleWhatsApp(item)}
                      variant="outline"
                      className="w-full border-emerald-500/30 bg-emerald-500/5 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all gap-2 rounded-xl h-10 font-bold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Cobrar via WhatsApp
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <div className="py-20 text-center space-y-3">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-20">
                    <DollarSign className="w-8 h-8" />
                </div>
                <p className="text-muted-foreground italic">Nenhum valor pendente encontrado.</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 bg-muted/20 border-t flex items-center justify-between">
          <span className="font-medium text-muted-foreground">Total Pendente</span>
          <span className="text-xl font-bold text-amber-600">{formatCurrency(total)}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
