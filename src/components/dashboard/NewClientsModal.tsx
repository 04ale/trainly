import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { X, UserPlus, Phone, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface NewClient {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
}

interface NewClientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  count: number;
}

export function NewClientsModal({ isOpen, onClose, count }: NewClientsModalProps) {
  const [clients, setClients] = useState<NewClient[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
        .from('clients')
        .select('id, full_name, phone, created_at')
        .eq('professional_id', user.id)
        .gte('created_at', mStart)
        .lte('created_at', mEnd)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      console.error('Error fetching new clients:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const monthLabel = format(new Date(), 'MMMM yyyy', { locale: ptBR });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-card rounded-3xl shadow-2xl border w-full max-w-lg max-h-[85vh] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-rose-500/10 p-2.5 rounded-2xl">
              <UserPlus className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground">Novas Clientes</h2>
              <p className="text-xs text-muted-foreground capitalize">{monthLabel}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Count Banner */}
        <div className="px-6 py-4 bg-rose-500/5 border-b flex items-center justify-between shrink-0">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Cadastradas este mês</p>
            <p className="text-3xl font-serif font-bold text-foreground">{count} <span className="text-base font-sans font-normal text-muted-foreground">cliente{count !== 1 ? 's' : ''}</span></p>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-primary/20 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-primary/40">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-bold text-foreground">Nenhuma nova cliente</p>
              <p className="text-sm text-muted-foreground mt-1">Clientes cadastradas este mês aparecerão aqui.</p>
            </div>
          ) : (
            clients.map((client) => (
              <div
                key={client.id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-muted/20 border border-border/50 hover:bg-muted/40 transition-colors cursor-pointer group"
                onClick={() => { onClose(); navigate(`/clients/${client.id}`); }}
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold font-serif text-lg shrink-0">
                  {client.full_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-sm truncate group-hover:text-primary transition-colors">{client.full_name}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="w-2.5 h-2.5" />
                      {client.phone}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" />
                    {format(new Date(client.created_at), "dd/MM", { locale: ptBR })}
                  </p>
                </div>
              </div>
            ))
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
