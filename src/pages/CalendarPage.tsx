import { useState, useEffect } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { supabase } from '@/lib/supabaseClient';
import { Plus } from 'lucide-react';
import { AppointmentModal } from '@/components/calendar/AppointmentModal';
import { CalendarSkeleton } from '@/components/calendar/CalendarSkeleton';

function CalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          start_time,
          end_time,
          status,
          client_id,
          service_id,
          clients (full_name),
          services (name, price)
        `)
        .eq('professional_id', user.id);

      if (error) throw error;

      const formattedEvents = data.map((app: any) => ({
        id: app.id,
        title: `${app.clients?.full_name || 'Cliente'} - ${app.services?.name || 'Serviço'}`,
        start: app.start_time,
        end: app.end_time,
        backgroundColor: app.status === 'completed' ? '#10b981' : app.status === 'confirmed' ? '#3b82f6' : app.status === 'cancelled' ? '#ef4444' : '#E2B49A',
        borderColor: app.status === 'completed' ? '#10b981' : app.status === 'confirmed' ? '#3b82f6' : app.status === 'cancelled' ? '#ef4444' : '#E2B49A',
        extendedProps: {
          client_id: app.client_id,
          service_id: app.service_id,
          status: app.status,
          price: app.services?.price
        }
      }));

      setEvents(formattedEvents);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (info: any) => {
    setSelectedEvent({
      id: info.event.id,
      start: info.event.start,
      end: info.event.end,
      ...info.event.extendedProps
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  };

  if (loading) {
    return (
      <AppLayout>
        <CalendarSkeleton />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-4 md:space-y-6 animate-in fade-in duration-500">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground truncate">Agenda Digital</h1>
            <p className="text-xs md:text-sm text-muted-foreground font-sans hidden sm:block">Gerencie seus horários com elegância e precisão.</p>
          </div>
          <button
            onClick={() => {
              setSelectedEvent(null);
              setIsModalOpen(true);
            }}
            className="bg-primary text-white px-3 md:px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-primary/90 transition-all active:scale-95 shadow-sm shrink-0 text-sm"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            <span className="hidden sm:inline">Novo Agendamento</span>
            <span className="sm:hidden">Novo</span>
          </button>
        </div>

        {/* Calendar Card */}
        <div className="bg-card p-3 md:p-6 rounded-2xl shadow-sm border calendar-container text-foreground overflow-hidden">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={isMobile ? 'timeGridDay' : 'timeGridWeek'}
            headerToolbar={isMobile ? {
              left: 'prev,next',
              center: 'title',
              right: 'today'
            } : {
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            footerToolbar={isMobile ? {
              center: 'dayGridMonth,timeGridWeek,timeGridDay'
            } : undefined}
            events={events}
            locale="pt-br"
            buttonText={{
              today: 'Hoje',
              month: 'Mês',
              week: 'Semana',
              day: 'Dia'
            }}
            slotMinTime="07:00:00"
            slotMaxTime="21:00:00"
            allDaySlot={false}
            height="auto"
            nowIndicator={true}
            stickyHeaderDates={true}
            eventClassNames="rounded-md border-0 shadow-sm px-1 py-0.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90"
            eventClick={handleEventClick}
          />
        </div>
      </div>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={fetchAppointments}
        initialData={selectedEvent}
      />
    </AppLayout>
  );
}

export default CalendarPage;
