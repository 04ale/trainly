import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Loader2, 
  Percent,
  Wallet,
  DollarSign,
  AlertCircle,
  Pencil,
  Check
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface PaymentMethod {
  id: string
  name: string
  fee_percentage: number
  is_default: boolean
}

export function PaymentMethodsSection() {
  const [methods, setMethods] = useState<PaymentMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState("")
  const [newFee, setNewFee] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editFee, setEditFee] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    fetchMethods()
  }, [])

  const fetchMethods = async () => {
    try {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      let { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('professional_id', user.id)
        .order('created_at', { ascending: true })

      if (error) throw error

      // Seed default methods if none exist
      if (!data || data.length === 0) {
        const defaults = [
          { professional_id: user.id, name: 'PIX', fee_percentage: 0, is_default: true },
          { professional_id: user.id, name: 'Cartão de Crédito', fee_percentage: 0, is_default: false },
          { professional_id: user.id, name: 'Cartão de Débito', fee_percentage: 0, is_default: false },
        ]
        
        const { data: seededData, error: seedError } = await supabase
          .from('payment_methods')
          .insert(defaults)
          .select()

        if (seedError) throw seedError
        setMethods(seededData || [])
      } else {
        setMethods(data)
      }
    } catch (err) {
      console.error('Error fetching payment methods:', err)
      toast.error('Erro ao carregar métodos de pagamento')
    } finally {
      setLoading(false)
    }
  }

  const handleAddMethod = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName) {
      toast.error('Informe o nome do método')
      return
    }

    setAdding(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('payment_methods')
        .insert({
          professional_id: user.id,
          name: newName,
          fee_percentage: Number(newFee.replace(',', '.')) || 0
        })
        .select()
        .single()

      if (error) {
        if (error.code === '23505') {
          toast.error('Este método já existe')
        } else {
          throw error
        }
        return
      }

      setMethods([...methods, data])
      setNewName("")
      setNewFee("")
      toast.success('Método adicionado!')
    } catch (err) {
      console.error('Error adding payment method:', err)
      toast.error('Erro ao adicionar método')
    } finally {
      setAdding(false)
    }
  }

  const handleDeleteMethod = async (id: string, name: string) => {
    if (!confirm(`Deseja realmente excluir o método "${name}"?`)) return

    try {
      const { error } = await supabase
        .from('payment_methods')
        .delete()
        .eq('id', id)

      if (error) throw error
      setMethods(methods.filter(m => m.id !== id))
      toast.success('Método excluído')
    } catch (err) {
      console.error('Error deleting payment method:', err)
      toast.error('Erro ao excluir método')
    }
  }

  const handleStartEdit = (method: PaymentMethod) => {
    setEditingId(method.id)
    setEditName(method.name)
    setEditFee(method.fee_percentage.toString())
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditName("")
    setEditFee("")
  }

  const handleSaveEdit = async () => {
    if (!editName) {
      toast.error('Informe o nome do método')
      return
    }

    setSavingEdit(true)
    try {
      const { error } = await supabase
        .from('payment_methods')
        .update({
          name: editName,
          fee_percentage: Number(editFee.replace(',', '.')) || 0
        })
        .eq('id', editingId)

      if (error) throw error

      setMethods(methods.map(m => 
        m.id === editingId 
          ? { ...m, name: editName, fee_percentage: Number(editFee.replace(',', '.')) || 0 } 
          : m
      ))
      handleCancelEdit()
      toast.success('Alterações salvas!')
    } catch (err) {
      console.error('Error saving edit:', err)
      toast.error('Erro ao salvar alterações')
    } finally {
      setSavingEdit(false)
    }
  }

  const getIcon = (name: string) => {
    const n = name.toLowerCase()
    if (n.includes('pix')) return <Wallet className="w-4 h-4 text-emerald-500" />
    if (n.includes('cartão') || n.includes('credito') || n.includes('debito')) return <CreditCard className="w-4 h-4 text-blue-500" />
    if (n.includes('dinheiro')) return <DollarSign className="w-4 h-4 text-amber-500" />
    return <DollarSign className="w-4 h-4 text-primary" />
  }

  return (
    <Card className="rounded-3xl shadow-sm border overflow-hidden">
      <div className="p-6 border-b bg-muted/20">
        <h3 className="text-lg font-serif font-bold flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          Métodos de Pagamento
        </h3>
        <p className="text-sm text-muted-foreground">Gerencie como você recebe e as taxas aplicadas.</p>
      </div>

      <div className="p-6 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {methods.map((method) => (
              <div 
                key={method.id} 
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                  editingId === method.id ? 'bg-primary/5 border-primary/30' : 'bg-card border-border hover:border-primary/30'
                }`}
              >
                {editingId === method.id ? (
                  <div className="flex flex-col gap-2 w-full">
                     <div className="flex gap-2">
                        <Input 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 rounded-lg text-xs"
                          placeholder="Nome"
                          autoFocus
                        />
                        <div className="relative w-24">
                          <Percent className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                          <Input 
                            value={editFee}
                            onChange={(e) => setEditFee(e.target.value)}
                            className="h-8 rounded-lg text-xs pl-6"
                            placeholder="Taxa"
                          />
                        </div>
                     </div>
                     <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 px-2 text-[10px] uppercase font-bold"
                          onClick={handleCancelEdit}
                          disabled={savingEdit}
                        >
                          Cancelar
                        </Button>
                        <Button 
                          size="sm" 
                          className="h-7 px-3 text-[10px] uppercase font-bold"
                          onClick={handleSaveEdit}
                          disabled={savingEdit}
                        >
                          {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3 mr-1" />}
                          Salvar
                        </Button>
                     </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-muted/50">
                        {getIcon(method.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{method.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Taxa: <span className="text-primary font-medium">{method.fee_percentage}%</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary hover:bg-primary/5"
                        onClick={() => handleStartEdit(method)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDeleteMethod(method.id, method.name)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddMethod} className="space-y-4 pt-4 border-t border-dashed">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Adicionar Novo Método</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="method-name" className="text-[10px] uppercase font-bold ml-1 text-muted-foreground">Nome (ex: Cartão Elo)</Label>
              <Input
                id="method-name"
                placeholder="Ex: Cartão Elo Especial"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-xl h-10"
              />
            </div>
            <div className="sm:w-32 space-y-1.5">
              <Label htmlFor="method-fee" className="text-[10px] uppercase font-bold ml-1 text-muted-foreground">Taxa (%)</Label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                <Input
                  id="method-fee"
                  placeholder="0,00"
                  value={newFee}
                  onChange={(e) => setNewFee(e.target.value)}
                  className="rounded-xl pl-8 h-10"
                />
              </div>
            </div>
            <div className="sm:self-end">
              <Button 
                type="submit" 
                disabled={adding || !newName}
                className="w-full sm:w-auto rounded-xl h-10 px-5 font-bold gap-2"
              >
                {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Adicionar
              </Button>
            </div>
          </div>
        </form>

        <div className="bg-blue-500/5 rounded-2xl p-4 flex gap-3 border border-blue-500/10">
          <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700/80 leading-relaxed font-medium">
            As taxas configuradas aqui serão sugeridas ao marcar um agendamento como pago no seu financeiro, 
            ajudando a calcular seu lucro real descontando as despesas da maquininha.
          </p>
        </div>
      </div>
    </Card>
  )
}
