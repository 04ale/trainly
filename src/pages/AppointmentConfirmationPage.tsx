import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, Calendar, User, Sparkles, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

export default function AppointmentConfirmationPage() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'error'>('pending');

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const fetchAppointment = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          start_time,
          status,
          profiles:professional_id (full_name),
          services:service_id (name)
        `)
        .eq('id', id)
        .single();

      if (error || !data) throw new Error('Agendamento não encontrado');

      setAppointment(data);
      if (data.status === 'confirmed') {
        setStatus('confirmed');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'confirmed' })
        .eq('id', id);

      if (error) throw error;

      setStatus('confirmed');
      toast.success('Agendamento confirmado com sucesso!');
    } catch (err) {
      console.error(err);
      toast.error('Erro ao confirmar agendamento.');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-offwhite flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-primary/20 rounded-full" />
          <div className="h-4 w-32 bg-primary/10 rounded" />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center px-6 text-center">
        <AlertCircle className="w-16 h-16 text-destructive mb-6" />
        <h1 className="text-2xl font-serif font-bold text-graphite mb-2">Ops! Algo deu errado.</h1>
        <p className="text-graphite/60 mb-8">Não conseguimos encontrar este agendamento ou o link expirou.</p>
        <Button onClick={() => window.location.href = '/'} variant="outline" className="rounded-xl px-8">
          Voltar para o início
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md space-y-8">
        
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-2">
            {status === 'confirmed' ? (
              <CheckCircle2 className="w-10 h-10 text-primary animate-in zoom-in duration-500" />
            ) : (
              <Sparkles className="w-10 h-10 text-primary" />
            )}
          </div>
          <h1 className="text-3xl font-serif font-bold text-graphite">
            {status === 'confirmed' ? 'Tudo pronto!' : 'Confirme seu horário'}
          </h1>
          <p className="text-graphite/60">
            {status === 'confirmed' 
              ? 'Seu agendamento foi confirmado. Mal podemos esperar por você!' 
              : 'Verifique os detalhes abaixo e confirme sua presença.'}
          </p>
        </div>

        <div className="bg-card p-8 rounded-[32px] shadow-sm border border-border space-y-8">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-graphite/40" />
              </div>
              <div>
                <p className="text-xs text-graphite/40 font-medium uppercase tracking-wider">Profissional</p>
                <p className="text-graphite font-medium">{appointment.profiles?.full_name}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-graphite/40" />
              </div>
              <div>
                <p className="text-xs text-graphite/40 font-medium uppercase tracking-wider">Serviço</p>
                <p className="text-graphite font-medium">{appointment.services?.name}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-graphite/40" />
                </div>
                <div>
                  <p className="text-xs text-graphite/40 font-medium uppercase tracking-wider">Data</p>
                  <p className="text-graphite font-medium capitalize">
                    {format(new Date(appointment.start_time), "dd 'de' MMM", { locale: ptBR })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-graphite/40" />
                </div>
                <div>
                  <p className="text-xs text-graphite/40 font-medium uppercase tracking-wider">Hora</p>
                  <p className="text-graphite font-medium">
                    {format(new Date(appointment.start_time), "HH:mm")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {status === 'pending' && (
            <Button
              onClick={handleConfirm}
              disabled={confirming}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-7 rounded-2xl text-lg font-medium shadow-lg transition-all active:scale-95"
            >
              {confirming ? 'Confirmando...' : 'Confirmar Presença'}
            </Button>
          )}

          {status === 'confirmed' && (
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-center">
              <p className="text-primary font-medium text-sm">Presença confirmada!</p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-graphite/40 font-sans italic">
          Beauty sustained by grace — Gracely
        </p>
      </div>
    </div>
  );
}
