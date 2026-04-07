import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
}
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Clock, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

interface AddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  service?: Service | null;
}

export function AddServiceModal({ isOpen, onClose, onSuccess, service }: AddServiceModalProps) {
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');

  // Load/Reset form when service prop or modal state changes
  useEffect(() => {
    if (isOpen) {
      if (service) {
        setName(service.name);
        setDescription(service.description || '');
        setPrice(service.price.toString().replace('.', ','));

        const h = Math.floor(service.duration_minutes / 60);
        const m = service.duration_minutes % 60;
        setHours(h.toString());
        setMinutes(m.toString());
      } else {
        setName('');
        setDescription('');
        setPrice('');
        setHours('1');
        setMinutes('0');
      }
    }
  }, [service, isOpen]);

  const handleSave = async () => {
    const totalMinutes = (parseInt(hours) * 60) + parseInt(minutes);

    if (!name || !price || totalMinutes <= 0) {
      toast.error("Por favor, preencha o nome, preço e uma duração válida.");
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const serviceData = {
        professional_id: user.id,
        name,
        description,
        price: parseFloat(price.replace(',', '.')),
        duration_minutes: totalMinutes,
      };

      let error;
      if (service?.id) {
        ({ error } = await supabase
          .from('services')
          .update(serviceData)
          .eq('id', service.id));
      } else {
        ({ error } = await supabase.from('services').insert(serviceData));
      }

      if (error) throw error;

      toast.success(service?.id ? 'Serviço atualizado!' : 'Serviço criado com sucesso!');
      onSuccess();
      onClose();

      if (!service) {
        setName('');
        setDescription('');
        setPrice('');
        setHours('0');
        setMinutes('0');
      }
    } catch (err: any) {
      toast.error("Erro ao salvar serviço: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-card border-none rounded-3xl shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            {service ? 'Editar Serviço' : 'Novo Serviço'}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-foreground/70">Nome do Serviço</Label>
            <Input
              id="name"
              placeholder="Ex: Extensão de Cílios Volume Russo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-muted border-foreground/5 rounded-2xl h-11 focus-visible:ring-primary/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price" className="text-sm font-medium text-foreground/70 flex items-center gap-2">
                <DollarSign className="w-3.5 h-3.5" /> Preço (R$)
              </Label>
              <Input
                id="price"
                placeholder="0,00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="bg-muted border-foreground/5 rounded-2xl h-11 focus-visible:ring-primary/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground/70 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Duração Total
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Select value={hours} onValueChange={setHours}>
                    <SelectTrigger className="w-full bg-muted border-foreground/5 rounded-2xl h-11! focus-visible:ring-primary/20 transition-all font-medium">
                      <SelectValue placeholder="Horas" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-xl max-h-[200px]">
                      {['0', '1', '2', '3', '4'].map((h) => (
                        <SelectItem key={h} value={h} className="rounded-xl cursor-pointer font-medium">
                          {h}h
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Select value={minutes} onValueChange={setMinutes}>
                    <SelectTrigger className="w-full bg-muted border-foreground/5 rounded-2xl h-11! focus-visible:ring-primary/20 transition-all font-medium">
                      <SelectValue placeholder="Minutos" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-xl max-h-[200px]">
                      {['0', '15', '30', '45'].map((m) => (
                        <SelectItem key={m} value={m} className="rounded-xl cursor-pointer font-medium">
                          {m}m
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-foreground/70">Descrição (Opcional)</Label>
            <Textarea
              id="description"
              placeholder="Detalhes sobre o procedimento..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-muted border-foreground/5 rounded-2xl min-h-[80px] resize-none focus-visible:ring-primary/20 transition-all p-4"
            />
          </div>
        </div>

        <DialogFooter className="pt-2 gap-2 sm:gap-0">
          <Button variant="ghost" onClick={onClose} className="text-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-2xl px-6">
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-primary text-white hover:bg-primary/90 rounded-2xl px-8 h-11 shadow-lg shadow-primary/20 transition-all active:scale-95 font-bold"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Salvar Serviço
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
