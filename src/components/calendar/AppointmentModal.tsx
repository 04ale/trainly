import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Repeat } from 'lucide-react';
import { format, addMinutes, addDays, isBefore, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any; // New prop for editing
}

export function AppointmentModal({ isOpen, onClose, onSuccess, initialData }: AppointmentModalProps) {
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  // Form State
  const [clientId, setClientId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState(format(new Date(), 'HH:mm'));
  const [duration, setDuration] = useState(60);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState(format(addDays(new Date(), 28), 'yyyy-MM-dd'));

  useEffect(() => {
    if (isOpen) {
      fetchData();
      if (initialData) {
        setClientId(initialData.client_id || '');
        setServiceId(initialData.service_id || '');
        const d = new Date(initialData.start);
        setDate(format(d, 'yyyy-MM-dd'));
        setTime(format(d, 'HH:mm'));
        
        if (initialData.start && initialData.end) {
          const diff = (new Date(initialData.end).getTime() - new Date(initialData.start).getTime()) / (1000 * 60);
          setDuration(diff);
        }
      } else {
        // Reset for new appointment
        setClientId('');
        setServiceId('');
        setDate(format(new Date(), 'yyyy-MM-dd'));
        setTime(format(new Date(), 'HH:mm'));
        setDuration(60);
      }
    }
  }, [isOpen, initialData]);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [clientsRes, servicesRes] = await Promise.all([
        supabase.from('clients').select('id, full_name').eq('professional_id', user.id).order('full_name'),
        supabase.from('services').select('id, name, price, duration_minutes').eq('professional_id', user.id).eq('is_active', true).order('name')
      ]);

      setClients(clientsRes.data || []);
      setServices(servicesRes.data || []);
    } catch (err) {
      console.error("Error fetching modal data:", err);
    }
  };

  const handleServiceChange = (id: string) => {
    setServiceId(id);
    if (!initialData) {
      const selected = services.find(s => s.id === id);
      if (selected) setDuration(selected.duration_minutes);
    }
  };

  const handleSave = async () => {
    if (!clientId || !serviceId || !date || !time) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const startDateTime = new Date(`${date}T${time}:00`);
      const endDateTime = addMinutes(startDateTime, duration);

      if (initialData?.id) {
        // Mode: Edit
        const { error } = await supabase
          .from('appointments')
          .update({
            client_id: clientId,
            service_id: serviceId,
            start_time: startDateTime.toISOString(),
            end_time: endDateTime.toISOString(),
          })
          .eq('id', initialData.id);

        if (error) throw error;
        toast.success('Agendamento atualizado com sucesso!');
      } else {
        // Mode: Create
        const appointmentsToInsert = [];
        const recurrenceId = isRecurring ? crypto.randomUUID() : null;

        if (isRecurring) {
          const endDate = new Date(`${recurrenceEndDate}T23:59:59`);
          let currentStartDate = startDateTime;
          let currentEndDate = endDateTime;

          while (isBefore(currentStartDate, endDate) || isSameDay(currentStartDate, endDate)) {
            appointmentsToInsert.push({
              professional_id: user.id,
              client_id: clientId,
              service_id: serviceId,
              start_time: currentStartDate.toISOString(),
              end_time: currentEndDate.toISOString(),
              status: 'scheduled',
              recurrence_id: recurrenceId
            });

            currentStartDate = addDays(currentStartDate, 7);
            currentEndDate = addDays(currentEndDate, 7);
          }
        } else {
          appointmentsToInsert.push({
            professional_id: user.id,
            client_id: clientId,
            service_id: serviceId,
            start_time: startDateTime.toISOString(),
            end_time: endDateTime.toISOString(),
            status: 'scheduled',
            recurrence_id: null
          });
        }

        const { error } = await supabase.from('appointments').insert(appointmentsToInsert);
        if (error) throw error;
        toast.success(isRecurring ? 'Agendamentos recorrentes criados!' : 'Agendamento confirmado com sucesso!');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Erro ao salvar agendamento: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id || !confirm('Deseja realmente excluir este agendamento?')) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', initialData.id);

      if (error) throw error;
      toast.success('Agendamento excluído!');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Erro ao excluir: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-card border-none rounded-3xl shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">Novo Agendamento</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Client Selection */}
          <div className="space-y-2">
            <Label htmlFor="client" className="text-sm font-medium text-foreground/70">Cliente</Label>
            <Select onValueChange={setClientId} value={clientId}>
              <SelectTrigger id="client" className="w-full bg-muted border-foreground/5 rounded-2xl h-11">
                <SelectValue placeholder="Selecione a cliente" />
              </SelectTrigger>
              <SelectContent className="bg-card border-foreground/5 rounded-2xl shadow-xl">
                {clients.map(client => (
                  <SelectItem key={client.id} value={client.id} className="cursor-pointer hover:bg-primary/10 rounded-xl transition-colors">
                    {client.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Service Selection */}
          <div className="space-y-2">
            <Label htmlFor="service" className="text-sm font-medium text-foreground/70">Serviço</Label>
            <Select onValueChange={handleServiceChange} value={serviceId}>
              <SelectTrigger id="service" className="w-full bg-muted border-foreground/5 rounded-2xl h-11">
                <SelectValue placeholder="O que vamos fazer?" />
              </SelectTrigger>
              <SelectContent className="bg-card border-foreground/5 rounded-2xl shadow-xl">
                {services.map(service => (
                  <SelectItem key={service.id} value={service.id} className="cursor-pointer hover:bg-primary/10 rounded-xl transition-colors">
                    {service.name} — R$ {service.price}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground/70">Duração</Label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-1.5 order-2 sm:order-1">
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => setDuration(prev => Math.max(15, prev - 30))}
                  className="rounded-xl h-10 px-3 border-foreground/5 bg-muted/30 text-[10px] font-bold hover:bg-red-500/10 hover:text-red-500 transition-colors"
                >
                  -30
                </Button>
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => setDuration(prev => Math.max(15, prev - 15))}
                  className="rounded-xl h-10 px-3 border-foreground/5 bg-muted/30 text-[10px] font-bold hover:bg-red-500/10 hover:text-red-500 transition-colors"
                >
                  -15
                </Button>
              </div>
              
              <div className="flex-1 min-w-[80px] bg-muted border border-foreground/5 rounded-2xl h-10 flex items-center justify-center font-bold text-primary text-sm order-1 sm:order-2">
                {duration} min
              </div>
              
              <div className="flex gap-1.5 order-3">
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => setDuration(prev => prev + 15)}
                  className="rounded-xl h-10 px-3 border-foreground/5 bg-muted/30 text-[10px] font-bold hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors"
                >
                  +15
                </Button>
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  onClick={() => setDuration(prev => prev + 30)}
                  className="rounded-xl h-10 px-3 border-foreground/5 bg-muted/30 text-[10px] font-bold hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors"
                >
                  +30
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Date Input */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-medium text-foreground/70">Data</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-muted border-foreground/5 rounded-2xl h-11 transition-all focus:ring-primary/20"
              />
            </div>

            {/* Time Input */}
            <div className="space-y-2">
              <Label htmlFor="time" className="text-sm font-medium text-foreground/70">Horário</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-muted border-foreground/5 rounded-2xl h-11 transition-all focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Recurrence Selection */}
          {!initialData && (
            <div className="pt-2 space-y-4">
              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <Repeat className="w-5 h-5" />
                  </div>
                  <div>
                    <Label htmlFor="repeat" className="text-sm font-bold text-foreground block">Repetir semanalmente</Label>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
                      {(() => {
                        try {
                          const d = new Date(`${date}T12:00:00`);
                          if (isNaN(d.getTime())) return 'Selecione uma data válida';
                          return `Toda ${format(d, 'EEEE', { locale: ptBR })}`;
                        } catch {
                          return 'Selecione uma data válida';
                        }
                      })()}
                    </p>
                  </div>
                </div>
                <Switch
                  id="repeat"
                  checked={isRecurring}
                  onCheckedChange={setIsRecurring}
                />
              </div>

              {isRecurring && (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <Label htmlFor="recurrenceEnd" className="text-sm font-medium text-foreground/70">Repetir até qual data?</Label>
                  <Input
                    id="recurrenceEnd"
                    type="date"
                    value={recurrenceEndDate}
                    onChange={(e) => setRecurrenceEndDate(e.target.value)}
                    className="bg-muted border-foreground/5 rounded-2xl h-11 transition-all focus:ring-primary/20"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 gap-2 sm:gap-0 flex-col-reverse sm:flex-row">
          <div className="flex-1 flex gap-2 w-full sm:w-auto">
            {initialData && (
              <Button 
                variant="ghost" 
                onClick={handleDelete} 
                disabled={loading}
                className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-2xl px-4 text-xs font-bold"
              >
                Excluir
              </Button>
            )}
            <div className="flex-1" />
            <Button variant="ghost" onClick={onClose} className="text-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-2xl px-6">
              Cancelar
            </Button>
          </div>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-primary text-white hover:bg-primary/90 rounded-2xl px-8 shadow-lg shadow-primary/20 transition-all active:scale-95 font-bold w-full sm:w-auto"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {initialData ? 'Salvar Alterações' : 'Confirmar Agendamento'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
