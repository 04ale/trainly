import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import { Calendar, TrendingUp, MessageSquare, Check, X, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subMonths } from 'date-fns';

import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { AgendaView } from '@/components/dashboard/AgendaView';
import { RetentionView } from '@/components/dashboard/RetentionView';
import { TopServicesView } from '@/components/dashboard/TopServicesView';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RevenueModal } from '@/components/dashboard/RevenueModal';
import { NewClientsModal } from '@/components/dashboard/NewClientsModal';
import { RetentionModal } from '@/components/dashboard/RetentionModal';
import { Button } from '@/components/ui/button';

function Dashboard() {
  const [searchParams] = useSearchParams();
  const showSuccess = searchParams.get('success') === 'true';
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any[]>([]);
  const [agenda, setAgenda] = useState<any[]>([]);
  const [nextReturns, setNextReturns] = useState<any[]>([]);
  const [topServices, setTopServices] = useState<any[]>([]);
  const [revenueModalOpen, setRevenueModalOpen] = useState(false);
  const [newClientsModalOpen, setNewClientsModalOpen] = useState(false);
  const [retentionModalOpen, setRetentionModalOpen] = useState(false);
  const [revenueData, setRevenueData] = useState<{
    total: number;
    trend?: string;
    trendType?: 'positive' | 'neutral' | 'negative';
  }>({ total: 0 });
  const [newClientsCount, setNewClientsCount] = useState(0);
  const [retentionCount, setRetentionCount] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    // Apenas mostra o prompt se for mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) return;

    const handlePrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    return () => window.removeEventListener('beforeinstallprompt', handlePrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const now = new Date();
      const tStart = startOfDay(now).toISOString();
      const tEnd = endOfDay(now).toISOString();
      const mStart = startOfMonth(now).toISOString();
      const mEnd = endOfMonth(now).toISOString();

      // Previous month dates for comparison
      const prevMonth = subMonths(now, 1);
      const pmStart = startOfMonth(prevMonth).toISOString();
      const pmEnd = endOfMonth(prevMonth).toISOString();

      // 1. Fetch Today's Appointments
      const { data: appointmentsToday, error: appError } = await supabase
        .from('appointments')
        .select(`
          id, start_time, status,
          clients (full_name),
          services (name, price)
        `)
        .eq('professional_id', user.id)
        .gte('start_time', tStart)
        .lte('start_time', tEnd)
        .order('start_time', { ascending: true });

      if (appError) throw appError;

      // 2. Fetch Retention Queue
      const { data: retentionQueue, error: retError } = await supabase
        .from('whatsapp_queue')
        .select(`
          id, scheduled_for, status,
          clients (full_name, phone)
        `)
        .eq('professional_id', user.id)
        .gte('scheduled_for', tStart)
        .lte('scheduled_for', tEnd)
        .eq('status', 'pending');

      if (retError) throw retError;
      setRetentionCount(retentionQueue?.length || 0);

      // 3. Monthly Revenue (Completed only)
      const { data: monthlyRev, error: revError } = await supabase
        .from('appointments')
        .select('services(price)')
        .eq('professional_id', user.id)
        .eq('status', 'completed')
        .gte('start_time', mStart)
        .lte('start_time', mEnd);

      if (revError) throw revError;

      const totalRevenue = (monthlyRev || []).reduce((acc, curr: any) => acc + (curr.services?.price || 0), 0);

      // 4. Previous Monthly Revenue for Growth
      const { data: prevMonthlyRev, error: prevRevError } = await supabase
        .from('appointments')
        .select('services(price)')
        .eq('professional_id', user.id)
        .eq('status', 'completed')
        .gte('start_time', pmStart)
        .lte('start_time', pmEnd);

      if (prevRevError) throw prevRevError;

      const prevTotalRev = (prevMonthlyRev || []).reduce((acc, curr: any) => acc + (curr.services?.price || 0), 0);
      let revenueGrowth = 0;
      if (prevTotalRev > 0) {
        revenueGrowth = Math.round(((totalRevenue - prevTotalRev) / prevTotalRev) * 100);
      }

      // 5. New Clients this month
      const { count: newClientsCountResult, error: clientError } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('professional_id', user.id)
        .gte('created_at', mStart)
        .lte('created_at', mEnd);

      if (clientError) throw clientError;
      setNewClientsCount(newClientsCountResult || 0);

      // 6. Top Services
      const { data: topServicesData, error: topServError } = await supabase
        .from('appointments')
        .select('services(name)')
        .eq('professional_id', user.id)
        .eq('status', 'completed')
        .gte('start_time', mStart)
        .lte('start_time', mEnd);

      if (topServError) throw topServError;

      const serviceCounts: Record<string, number> = {};
      (topServicesData || []).forEach((app: any) => {
        const name = app.services?.name || 'Serviço';
        serviceCounts[name] = (serviceCounts[name] || 0) + 1;
      });

      const sortedServices = Object.entries(serviceCounts)
        .map(([name, count]) => ({ name, count, total: topServicesData?.length || 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

      setTopServices(sortedServices);

      const trendValue = revenueGrowth !== 0 ? `${revenueGrowth > 0 ? '+' : ''}${revenueGrowth}%` : undefined;
      const trendType = revenueGrowth > 0 ? 'positive' : revenueGrowth < 0 ? 'negative' : 'neutral';

      // Update Stats State
      setStats([
        {
          label: 'Agenda de Hoje',
          value: appointmentsToday?.length.toString() || '0',
          sub: 'atendimentos para hoje',
          icon: Calendar,
          color: 'text-amber-500'
        },
        {
          label: 'Retenção Ativa',
          value: retentionQueue?.length.toString() || '0',
          sub: 'mensagens agendadas',
          icon: MessageSquare,
          color: 'text-indigo-500'
        },
        {
          label: 'Faturamento',
          value: `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          sub: 'receita mensal total',
          icon: TrendingUp,
          color: 'text-emerald-500',
          trend: trendValue,
          trendType
        },
        {
          label: 'Novas Clientes',
          value: (newClientsCountResult || 0).toString(),
          sub: 'cadastradas este mês',
          icon: UserPlus,
          color: 'text-rose-500'
        }
      ]);

      setRevenueData({ total: totalRevenue, trend: trendValue, trendType });

      // Transform and Update Agenda
      setAgenda(appointmentsToday?.map((app: any) => ({
        time: format(new Date(app.start_time), 'HH:mm'),
        client: app.clients?.full_name || 'Cliente oculto',
        service: app.services?.name || 'Procedimento',
        status: app.status === 'completed' ? 'concluído' : app.status === 'scheduled' ? 'confirmado' : app.status
      })) || []);

      setNextReturns(retentionQueue?.slice(0, 3).map((msg: any) => ({
        name: msg.clients?.full_name,
        phone: msg.clients?.phone,
        days: 'Hoje',
        service: 'Retorno Previsto',
        status: 'Pendente'
      })) || []);

    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <DashboardSkeleton />
      </AppLayout>
    );
  }

  return (
    <>
      <AppLayout>
        <div className="space-y-10 mx-auto animate-in fade-in duration-500">
          {showSuccess && (
            <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl flex items-center justify-between gap-4 animate-in slide-in-from-top-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shrink-0">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-serif font-bold text-foreground">Assinatura Ativada!</p>
                  <p className="text-xs text-muted-foreground">Bem-vinda ao Gracely! Sua conta Premium agora está ativa.</p>
                </div>
              </div>
              <button
                onClick={() => window.history.replaceState({}, '', window.location.pathname)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-col gap-8">
            <header className="-mb-2">
              <h1 className="text-3xl font-serif font-bold text-foreground leading-tight">Olá, bem-vinda de volta! ✨</h1>
              <p className="text-sm text-muted-foreground mt-1">Aqui está o que está acontecendo no seu negócio hoje.</p>
            </header>

            <StatsCards
              stats={stats}
              onStatClick={(i) => {
                if (i === 1) setRetentionModalOpen(true);
                if (i === 2) setRevenueModalOpen(true);
                if (i === 3) setNewClientsModalOpen(true);
              }}
            />

            <QuickActions onRefresh={fetchDashboardData} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2">
                <AgendaView agenda={agenda} />
              </div>
              <div className="space-y-10">
                <TopServicesView services={topServices} />
                <RetentionView nextReturns={nextReturns} />
              </div>
            </div>
          </div>
        </div>

      </AppLayout>

      <RevenueModal
        isOpen={revenueModalOpen}
        onClose={() => setRevenueModalOpen(false)}
        totalRevenue={revenueData.total}
        trend={revenueData.trend}
        trendType={revenueData.trendType}
      />
      <NewClientsModal
        isOpen={newClientsModalOpen}
        onClose={() => setNewClientsModalOpen(false)}
        count={newClientsCount}
      />
      <RetentionModal
        isOpen={retentionModalOpen}
        onClose={() => setRetentionModalOpen(false)}
        count={retentionCount}
      />
      {installPrompt && (
        <div className="fixed bottom-24 left-4 right-4 lg:bottom-10 lg:left-1/2 lg:-translate-x-1/2 z-50 animate-in slide-in-from-bottom-10">
          <div className="bg-primary/95 backdrop-blur-md text-white p-4 rounded-3xl shadow-2xl flex items-center gap-4 border border-white/10 max-w-md mx-auto">
            <div className="bg-white/20 p-2.5 rounded-2xl">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold leading-tight">Instalar App Gracely</p>
              <p className="text-[10px] text-white/70">Agiliza seu acesso e funciona offline!</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleInstallClick}
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90 font-bold px-4 rounded-xl h-9"
              >
                Instalar
              </Button>
              <button
                onClick={() => setInstallPrompt(null)}
                className="p-1.5 hover:bg-white/10 rounded-xl transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>

  );
}

export default Dashboard;
