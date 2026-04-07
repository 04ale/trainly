import { useState } from "react"
import { 
  Loader2, 
  DollarSign, 
  Type, 
  Calendar as CalendarIcon,
  Package,
  Home,
  Zap,
  ShoppingBag,
  MoreHorizontal
} from "lucide-react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface ExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const CATEGORIES = [
  { id: 'materiais', label: 'Materiais', icon: Package },
  { id: 'aluguel', label: 'Aluguel/Infra', icon: Home },
  { id: 'marketing', label: 'Marketing', icon: Zap },
  { id: 'produtos', label: 'Produtos p/ Venda', icon: ShoppingBag },
  { id: 'outros', label: 'Outros', icon: MoreHorizontal },
]

export function ExpenseModal({ isOpen, onClose, onSuccess }: ExpenseModalProps) {
  const [loading, setLoading] = useState(false)
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("materiais")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || isNaN(Number(amount))) {
      toast.error("Por favor, insira um valor válido")
      return
    }

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase
        .from('expenses')
        .insert({
          professional_id: user.id,
          amount: Number(amount),
          category,
          description,
          date
        })

      if (error) throw error

      toast.success("Despesa registrada com sucesso!")
      setAmount("")
      setDescription("")
      onSuccess()
      onClose()
    } catch (err) {
      console.error('Error saving expense:', err)
      toast.error("Erro ao registrar despesa")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-serif font-bold">Nova Despesa</DialogTitle>
          <DialogDescription>
            Registre um gasto para manter seu lucro atualizado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-4">
            {/* Valor */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                Valor do Gasto (R$)
              </Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                <Input
                  id="amount"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-9 h-12 rounded-2xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-bold"
                  required
                />
              </div>
            </div>

            {/* Categoria Grid */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                Categoria
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`
                      flex flex-col items-center justify-center p-3 rounded-2xl border transition-all gap-1.5
                      ${category === cat.id 
                        ? 'bg-primary/10 border-primary/30 text-primary shadow-sm' 
                        : 'bg-card border-border text-muted-foreground hover:bg-muted/50'}
                    `}
                  >
                    <cat.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase tracking-tight">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                O que foi comprado?
              </Label>
              <div className="relative">
                <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="description"
                  placeholder="Ex: Cola para cílios, aluguel sala..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="pl-9 h-11 rounded-2xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary/20 text-sm"
                />
              </div>
            </div>

            {/* Data */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">
                Data do Gasto
              </Label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-9 h-11 rounded-2xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary/20 text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 rounded-2xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Registrar Despesa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
