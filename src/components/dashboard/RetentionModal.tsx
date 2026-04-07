import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { format, startOfDay, endOfDay } from 'date-fns';
import { X, MessageSquare, Phone, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RetentionMessage {
  id: string;
  scheduled_for: string;
  status: string;
  clients: {
    id: string;
    full_name: string;
    phone: string;
  };
}

interface RetentionModalProps {
  isOpen: boolean;
  onClose: () => void;
  count: number;
}

export function RetentionModal({ isOpen, onClose, count }: RetentionModalProps) {
  const [messages, setMessages] = useState<RetentionMessage[]>([]);
  const [loading, setLoading] = useState(false);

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
      const tStart = startOfDay(now).toISOString();
      const tEnd = endOfDay(now).toISOString();

      const { data, error } = await supabase
        .from('whatsapp_queue')
        .select(`
          id, scheduled_for, status,
          clients (id, full_name, phone)
        `)
        .eq('professional_id', user.id)
        .gte('scheduled_for', tStart)
        .lte('scheduled_for', tEnd)
        .eq('status', 'pending')
        .order('scheduled_for', { ascending: true });

      if (error) throw error;
      setMessages(data as any || []);
    } catch (err) {
      console.error('Error fetching retention messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (phone: string, name: string) => {
    const message = `Olá ${name}! Passando para lembrar do seu retorno...`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  if (!isOpen) return null;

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
            <div className="bg-indigo-500/10 p-2.5 rounded-2xl">
              <MessageSquare className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground">Retenção Ativa</h2>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Mensagens para hoje</p>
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
        <div className="px-6 py-4 bg-indigo-500/5 border-b flex items-center justify-between shrink-0">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Pendentes</p>
            <p className="text-3xl font-serif font-bold text-foreground">{count} <span className="text-base font-sans font-normal text-muted-foreground">mensagem{count !== 1 ? 's' : ''}</span></p>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-primary/20 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-primary/40">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-bold text-foreground">Tudo em dia!</p>
              <p className="text-sm text-muted-foreground mt-1">Nenhuma mensagem de retenção pendente para hoje.</p>
            </div>
          ) : (
            messages.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-5 rounded-2xl bg-muted/20 border border-border/50 hover:bg-muted/40 transition-colors group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-bold font-serif text-lg shrink-0">
                      {item.clients?.full_name?.charAt(0) || '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-foreground text-sm truncate group-hover:text-primary transition-colors">
                        {item.clients?.full_name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5" />
                          {item.clients?.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] text-indigo-500 font-bold flex items-center gap-1 justify-end">
                      <Clock className="w-2.5 h-2.5" />
                      {format(new Date(item.scheduled_for), "HH:mm")}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() => handleSendMessage(item.clients.phone, item.clients.full_name)}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl h-10 gap-2 font-bold transition-all shadow-sm active:scale-95"
                >
                  <MessageSquare className="w-4 h-4" />
                  Enviar Lembrete
                </Button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t shrink-0">
          <Button variant="outline" className="w-full rounded-xl h-11" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
