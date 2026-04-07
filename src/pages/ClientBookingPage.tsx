import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    Sparkles,
    ClipboardList,
    CheckCircle2,
    Clock,
    Loader2,
    Trash2,
    X,
    AlertTriangle,
    Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet-async';

type TimeSlot = { start: string, end: string };
type DaySchedule = { isActive: boolean, timeSlots: TimeSlot[] };
type WorkingHours = Record<string, DaySchedule>;

interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    duration_minutes: number;
}

import { toast } from 'sonner';

export default function ClientBookingPage() {
    const { id: slugOrId } = useParams();
    const [resolvedId, setResolvedId] = useState<string | null>(null);
    const [professionalName, setProfessionalName] = useState('');
    const navigate = useNavigate();

    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    // Booking state
    const [selectedServices, setSelectedServices] = useState<Service[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const [step, setStep] = useState<number>(1);

    const [workingHours, setWorkingHours] = useState<WorkingHours | null>(null);
    const [appointments, setAppointments] = useState<any[]>([]);
    const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [currentClient, setCurrentClient] = useState<any>(null);
    const [existingAppointments, setExistingAppointments] = useState<any[]>([]);
    const [anamnesisFilled, setAnamnesisFilled] = useState(false);
    const [cancellationWindow, setCancellationWindow] = useState<number>(8);

    useEffect(() => {
        const resolveId = async () => {
            if (!slugOrId) return;
            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
            if (isUUID) {
                const { data } = await supabase
                    .from('profiles')
                    .select('id, slug')
                    .eq('id', slugOrId)
                    .maybeSingle();

                if (data) {
                    setResolvedId(data.id);
                    if (data.slug) {
                        navigate(`/${data.slug}/client/booking`, { replace: true });
                    }
                } else {
                    toast.error("Profissional não encontrado.");
                }
            } else {
                const { data } = await supabase.from('profiles').select('id').eq('slug', slugOrId.toLowerCase()).maybeSingle();
                if (data) setResolvedId(data.id);
                else toast.error("Profissional não encontrado.");
            }
        };
        resolveId();
    }, [slugOrId]);

    useEffect(() => {
        if (resolvedId) {
            const clientId = sessionStorage.getItem('current_client_id');
            if (!clientId) {
                navigate(`/${slugOrId}/client`);
                return;
            }
            fetchServices(resolvedId);
            fetchProfessionalData(resolvedId);
            fetchClientAndAppointments(resolvedId);
        }
    }, [resolvedId, slugOrId, navigate]);

    useEffect(() => {
        if (resolvedId && selectedDate) {
            fetchAppointmentsForDate(resolvedId, selectedDate);
        }
    }, [resolvedId, selectedDate]);

    useEffect(() => {
        if (selectedDate && selectedServices.length > 0 && workingHours) {
            const totalDuration = selectedServices.reduce((acc, s) => acc + s.duration_minutes, 0);
            const slots = generateAvailableTimeSlots(selectedDate, totalDuration, workingHours, appointments);
            setAvailableTimeSlots(slots);
        }
    }, [selectedDate, selectedServices, workingHours, appointments]);

    const handleCancelAppointment = async (appointmentId: string) => {
        const appointment = existingAppointments.find(a => a.id === appointmentId);

        if (appointment?.status === 'confirmed') {
            toast.error('Agendamentos confirmados não podem ser cancelados.');
            return;
        }

        if (appointment?.start_time) {
            const start = new Date(appointment.start_time).getTime();
            const now = Date.now();
            if ((start - now) < cancellationWindow * 60 * 60 * 1000) {
                toast.error(`Cancelamentos só são permitidos com no mínimo ${cancellationWindow}h de antecedência.`);
                return;
            }
        }

        const clientId = sessionStorage.getItem('current_client_id');
        if (!clientId) return;

        toast('Cancelar este agendamento?', {
            description: 'Tem certeza? Esta ação excluirá seu horário permanentemente.',
            action: {
                label: 'Sim, cancelar',
                onClick: async () => {
                    try {
                        const { error } = await supabase.rpc('delete_appointment_by_client', {
                            p_appointment_id: appointmentId,
                            p_client_id: clientId
                        });

                        if (error) throw error;

                        toast.success("Agendamento cancelado com sucesso!");
                        if (resolvedId) await fetchClientAndAppointments(resolvedId);

                        // Also refresh available slots for the current selected date if any
                        if (resolvedId && selectedDate) {
                            fetchAppointmentsForDate(resolvedId, selectedDate);
                        }
                    } catch (error) {
                        console.error("Error cancelling appointment:", error);
                        toast.error("Erro ao cancelar o agendamento.");
                    }
                }
            },
            cancel: {
                label: 'Voltar',
                onClick: () => { }
            }
        });
    };

    const fetchProfessionalData = async (professionalId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('working_hours, full_name, cancellation_window_hours')
                .eq('id', professionalId)
                .single();

            if (error) throw error;
            setWorkingHours(data?.working_hours as WorkingHours);
            setProfessionalName(data?.full_name || '');
            setCancellationWindow(data?.cancellation_window_hours ?? 8);
        } catch (error) {
            console.error("Error fetching professional data:", error);
        }
    };

    const fetchAppointmentsForDate = async (professionalId: string, date: Date) => {
        try {
            setLoadingSlots(true);
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);

            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);

            const { data, error } = await supabase
                .from('appointments')
                .select('start_time, end_time')
                .eq('professional_id', professionalId)
                .neq('status', 'cancelled')
                .gte('start_time', startDate.toISOString())
                .lte('start_time', endDate.toISOString());

            if (error) throw error;
            setAppointments(data || []);
        } catch (error) {
            console.error("Error fetching appointments:", error);
        } finally {
            setLoadingSlots(false);
        }
    };

    const generateAvailableTimeSlots = (date: Date, serviceDuration: number, hours: WorkingHours, bookedAppointments: any[]) => {
        const dayKey = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
        const schedule = hours[dayKey];

        if (!schedule || !schedule.isActive) return [];

        const availableSlots: string[] = [];

        const parseTime = (time: string) => {
            const [h, m] = time.split(':').map(Number);
            return h * 60 + m;
        };

        const formatTime = (minutes: number) => {
            const h = Math.floor(minutes / 60);
            const m = minutes % 60;
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        };

        const bookedIntervals = bookedAppointments.map(app => {
            const start = new Date(app.start_time);
            const end = new Date(app.end_time);
            return {
                start: start.getHours() * 60 + start.getMinutes(),
                end: end.getHours() * 60 + end.getMinutes()
            };
        });

        // Now for this date, also don't allow times in the past if it's today
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        const currentMinutesNow = now.getHours() * 60 + now.getMinutes();

        schedule.timeSlots.forEach(slot => {
            let currentMinutes = parseTime(slot.start);
            const endMinutes = parseTime(slot.end);

            while (currentMinutes + serviceDuration <= endMinutes) {
                const slotEndMinutes = currentMinutes + serviceDuration;

                // Allow buffer time? For simplicity, exact overlap check.
                const hasOverlap = bookedIntervals.some(booked => {
                    return (currentMinutes < booked.end && slotEndMinutes > booked.start);
                });

                const isPast = isToday && currentMinutes < currentMinutesNow + 30; // 30 min future advance warning minimum

                if (!hasOverlap && !isPast) {
                    availableSlots.push(formatTime(currentMinutes));
                }

                currentMinutes += 30; // Step by 30 minutes
            }
        });

        return availableSlots;
    };

    const fetchClientAndAppointments = async (professionalId: string) => {
        try {
            const clientId = sessionStorage.getItem('current_client_id');
            if (!clientId) return;

            const [clientRes, appointmentRes, anamnesisRes] = await Promise.all([
                supabase.from('clients').select('full_name').eq('id', clientId).single(),
                supabase.from('appointments')
                    .select('id, start_time, end_time, status, services(name)')
                    .eq('client_id', clientId)
                    .eq('professional_id', professionalId)
                    .in('status', ['scheduled', 'confirmed'])
                    .order('start_time', { ascending: true }),
                supabase.from('anamnesis_forms')
                    .select('id')
                    .eq('client_id', clientId)
                    .eq('professional_id', professionalId)
                    .maybeSingle()
            ]);


            if (clientRes.data) {
                setCurrentClient(clientRes.data);
            }

            if (appointmentRes.data) {
                setExistingAppointments(appointmentRes.data);
            }

            setAnamnesisFilled(!!anamnesisRes.data);
        } catch (error) {
            console.error("Error fetching client/appointment data:", error);
        }
    };

    const fetchServices = async (professionalId: string) => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('services')
                .select('*')
                .eq('professional_id', professionalId)
                .eq('is_active', true)
                .order('name');

            if (error) throw error;
            setServices(data || []);
        } catch (error) {
            console.error("Error fetching services:", error);
        } finally {
            setLoading(false);
        }
    };

    const nextDays = Array.from({ length: 15 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
    });

    const handleServiceToggle = (service: Service) => {
        setSelectedServices(prev => {
            const isSelected = prev.some(s => s.id === service.id);
            if (isSelected) {
                return prev.filter(s => s.id !== service.id);
            }
            if (prev.length >= 2) {
                toast.error('Máximo de 2 procedimentos por agendamento.');
                return prev;
            }
            return [...prev, service];
        });
    };

    const resetBookingState = () => {
        setSelectedServices([]);
        setSelectedDate(null);
        setSelectedTime(null);
        setStep(1);
    };

    const handleRemoveService = (serviceId: string) => {
        setSelectedServices(prev => prev.filter(s => s.id !== serviceId));
        if (selectedServices.length === 1) {
            setStep(1); // go back if no services left
        }
    };

    const handleContinueToStep2 = () => {
        if (selectedServices.length === 0) return;
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleConfirmBooking = async () => {
        if (selectedServices.length === 0 || !selectedDate || !selectedTime || !slugOrId) return;

        try {
            setSubmitting(true);

            const clientId = sessionStorage.getItem('current_client_id');
            if (!clientId) {
                toast.error('Sessão do cliente não encontrada.');
                navigate(`/${slugOrId}/client`);
                return;
            }

            const [hours, minutes] = selectedTime.split(':').map(Number);
            let currentStart = new Date(selectedDate);
            currentStart.setHours(hours, minutes, 0, 0);

            for (const service of selectedServices) {
                const endTime = new Date(currentStart.getTime() + service.duration_minutes * 60000);

                const { error } = await supabase
                    .from('appointments')
                    .insert({
                        professional_id: resolvedId,
                        client_id: clientId,
                        service_id: service.id,
                        start_time: currentStart.toISOString(),
                        end_time: endTime.toISOString(),
                        status: 'scheduled'
                    });

                if (error) throw error;
                currentStart = endTime; // next service starts right after
            }

            if (resolvedId) await fetchClientAndAppointments(resolvedId);
            setStep(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            console.error('Erro ao agendar:', error);
            toast.error('Ocorreu um erro ao agendar. O horário pode não estar mais disponível.');
            if (resolvedId && selectedDate) fetchAppointmentsForDate(resolvedId, selectedDate);
            setSelectedTime(null);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-offwhite flex justify-center items-center">
                <div className="animate-spin text-primary">
                    <Sparkles className="w-8 h-8" />
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-offwhite flex flex-col items-center">
            <Helmet>
                <title>{professionalName ? `Agendar com ${professionalName} | Gracely` : 'Agendar Horário | Gracely'}</title>
                <meta name="description" content={`Agende seu horário com ${professionalName || 'seu profissional'} na Gracely. Simples, rápido e organizado.`} />
            </Helmet>
            {/* Header */}
            <div className="w-full bg-card border-b border-border sticky top-0 z-10 px-4 py-4 md:px-6">
                <div className=" mx-auto flex items-center justify-between">
                    <button
                        onClick={() => {
                            if (step === 3) resetBookingState();
                            else if (step > 1) setStep(1);
                            else navigate(-1);
                        }}
                        className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6 text-foreground" />
                    </button>
                    <div className="font-serif font-bold text-foreground text-lg">
                        {step === 1 ? 'Agendar Procedimento' : step === 2 ? 'Escolher Horário' : 'Confirmado'}
                    </div>
                    <div className="w-10"></div> {/* Spacer */}
                </div>

            </div>

            <div className="w-full md:max-w-[80%] mx-auto px-6 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {step === 1 && !anamnesisFilled && (
                    <div className="bg-linear-to-br from-primary/10 via-background to-primary/5 border border-primary/20 p-5 rounded-3xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-500 shadow-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-foreground leading-none mb-1">Ficha de Anamnese pendente</p>
                                <p className="text-[11px] text-muted-foreground font-medium">Preencha sua ficha para garantir sua segurança e melhores resultados.</p>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate(`/${slugOrId}/client/anamnesis`)}
                            className="shrink-0 px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-xl shadow-md hover:bg-primary/90 transition-all active:scale-95"
                        >
                            Preencher agora →
                        </button>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h1 className="text-3xl font-serif font-bold text-graphite">
                                    Olá, {currentClient ? currentClient.full_name.split(' ')[0] : '...'}
                                </h1>
                                <p className="text-graphite/60 font-sans italic">Qual cuidado você deseja hoje?</p>
                            </div>

                            <button
                                onClick={() => navigate(`/${slugOrId}/client/anamnesis`)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all active:scale-95 group ${anamnesisFilled
                                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/10'
                                    : 'bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 shadow-sm shadow-primary/5'
                                    }`}
                            >
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${anamnesisFilled ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground'
                                    }`}>
                                    {anamnesisFilled ? <CheckCircle2 className="w-5 h-5" /> : <ClipboardList className="w-5 h-5" />}
                                </div>
                                <div className="text-left">
                                    <p className="text-xs font-bold uppercase tracking-wider leading-none mb-1">
                                        {anamnesisFilled ? 'Sua ficha está em dia! ✅' : 'Ficha de Anamnese'}
                                    </p>
                                    <p className="text-[10px] opacity-60 font-medium leading-tight">
                                        {anamnesisFilled ? 'Deseja revisar ou atualizar?' : 'Toque para preencher sua ficha'}
                                    </p>
                                </div>
                            </button>
                        </div>

                        {existingAppointments.length > 0 && (
                            <div className="relative overflow-hidden bg-linear-to-br from-primary/10 via-background to-primary/5 border border-primary/20 p-6 rounded-3xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-1000">
                                {/* Decorative elements */}
                                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                                <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />

                                <div className="relative flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/20">
                                        <CalendarIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-serif font-bold text-xl text-foreground">Você já tem {existingAppointments.length > 1 ? 'horários marcados' : 'um horário marcado'}!</h3>
                                        <p className="text-sm text-muted-foreground">Preparamos tudo para o seu momento.</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {existingAppointments.slice(0, 3).map((app) => (
                                        <div key={app.id} className="relative group bg-white/40 dark:bg-white/5 backdrop-blur-md p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border border-white/30 dark:border-white/10 transition-all hover:bg-white/60 dark:hover:bg-white/10">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                                                    <p className="text-lg font-serif font-bold text-foreground">
                                                        {Array.isArray(app.services)
                                                            ? app.services[0]?.name
                                                            : app.services?.name || 'Serviço'}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border">
                                                        <CalendarIcon className="w-4 h-4 text-primary" />
                                                        {format(new Date(app.start_time), "dd 'de' MMMM", { locale: ptBR })}
                                                    </span>
                                                    <span className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border">
                                                        <Clock className="w-4 h-4 text-primary" />
                                                        {format(new Date(app.start_time), "HH:mm")}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                                <div className={`flex-1 sm:flex-initial px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest text-center border ${app.status === 'confirmed'
                                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                        : 'bg-primary/10 text-primary border-primary/20'
                                                    }`}>
                                                    {app.status === 'confirmed' ? 'Confirmado' : 'Agendado'}
                                                </div>
                                                <button
                                                    onClick={() => handleCancelAppointment(app.id)}
                                                    className={`p-2.5 rounded-xl transition-all ${app.status === 'confirmed' || (new Date(app.start_time).getTime() - Date.now() < cancellationWindow * 3600000)
                                                            ? 'opacity-20 cursor-not-allowed text-muted-foreground'
                                                            : 'text-muted-foreground hover:text-red-500 hover:bg-red-500/10'
                                                        }`}
                                                    title={
                                                        app.status === 'confirmed'
                                                            ? "Agendamentos confirmados não podem ser cancelados"
                                                            : (new Date(app.start_time).getTime() - Date.now() < cancellationWindow * 3600000)
                                                                ? `Cancelamentos só com ${cancellationWindow}h de antecedência`
                                                                : "Cancelar agendamento"
                                                    }
                                                    disabled={app.status === 'confirmed' || (new Date(app.start_time).getTime() - Date.now() < cancellationWindow * 3600000)}
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="px-6 py-3 bg-muted/10 border-t border-black/5">
                                        <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 leading-relaxed">
                                            <Info className="w-3.5 h-3.5 text-primary/60 shrink-0" />
                                            <span>Política de cancelamento: agendamentos confirmados ou com menos de {cancellationWindow}h de antecedência não podem ser cancelados pelo site.</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-2 pt-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-serif font-bold text-graphite">Selecione o serviço</h2>
                                {selectedServices.length > 0 && (
                                    <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                                        {selectedServices.length}/2 selecionado{selectedServices.length > 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground font-sans">Escolha até 2 procedimentos por vez. Limite total de 3 agendamentos ativos em no máximo 2 dias.</p>
                            {existingAppointments.length >= 3 && (
                                <p className="text-sm text-amber-600 font-sans">Você atingiu o limite de 3 agendamentos ativos. Realize ou cancele um para agendar novamente.</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {services.length > 0 ? services.map(service => {
                                const selIndex = selectedServices.findIndex(s => s.id === service.id);
                                const isSelected = selIndex !== -1;
                                const totalCount = existingAppointments.length + selectedServices.length;
                                const isDisabled = existingAppointments.length >= 3 || (!isSelected && (totalCount >= 3 || selectedServices.length >= 2));
                                return (
                                    <button
                                        key={service.id}
                                        onClick={() => handleServiceToggle(service)}
                                        disabled={isDisabled}
                                        className={`relative disabled:opacity-40 disabled:cursor-not-allowed w-full text-left p-5 rounded-2xl shadow-sm border transition-all active:scale-95 group ${isSelected
                                            ? 'bg-primary/5 border-primary shadow-md shadow-primary/10'
                                            : 'bg-card border-border hover:shadow-md hover:border-primary/50'
                                            }`}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-3 right-3 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold shadow">
                                                {selIndex + 1}
                                            </div>
                                        )}
                                        <h3 className={`text-lg font-serif font-bold mb-1 transition-colors ${isSelected ? 'text-primary' : 'text-foreground group-hover:text-primary'}`}>{service.name}</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2 font-sans mb-4">
                                            {service.description || 'Sem descrição.'}
                                        </p>
                                        <div className="flex items-center justify-between pt-4 border-t border-border">
                                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                                <Clock className="w-4 h-4" />
                                                <span className="text-sm">{service.duration_minutes} min</span>
                                            </div>
                                            <div className={`font-medium ${isSelected ? 'text-primary' : 'text-primary'}`}>
                                                R$ {service.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </div>
                                        </div>
                                    </button>
                                );
                            }) : (
                                <div className="col-span-full text-center py-12 text-muted-foreground">
                                    Nenhum serviço encontrado para este profissional.
                                </div>
                            )}
                        </div>

                        {/* Continue Button */}
                        {selectedServices.length > 0 && existingAppointments.length < 3 && (
                            <div className="pt-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-center justify-between gap-4 mb-4">
                                    <div className="space-y-0.5">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total estimado</p>
                                        <p className="font-serif font-bold text-foreground">
                                            R$ {selectedServices.reduce((a, s) => a + s.price, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            <span className="text-xs font-sans font-normal text-muted-foreground ml-2">
                                                · {selectedServices.reduce((a, s) => a + s.duration_minutes, 0)} min
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    onClick={handleContinueToStep2}
                                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-xl text-lg font-medium shadow-lg shadow-primary/20 transition-all active:scale-95"
                                >
                                    Continuar → Escolher Horário
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {step === 2 && selectedServices.length > 0 && (
                    <div className="space-y-8">
                        {/* Selected Services Summary */}
                        <div className="bg-primary/5 border border-primary/20 p-4 rounded-2xl space-y-2">
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Procedimentos selecionados</p>
                                <button onClick={() => setStep(1)} className="text-xs font-semibold text-primary hover:underline">Alterar</button>
                            </div>
                            {selectedServices.map((s, i) => (
                                <div key={s.id} className="flex items-center justify-between group/service px-2 py-1 rounded-lg hover:bg-primary/5 transition-colors">
                                    <div className="flex items-center gap-2">
                                        <span className="w-5 h-5 bg-primary text-primary-foreground rounded-full text-xs font-bold flex items-center justify-center">{i + 1}</span>
                                        <span className="font-medium text-foreground text-sm">{s.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{s.duration_minutes} min</span>
                                            <span className="text-xs font-bold text-primary">R$ {s.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveService(s.id)}
                                            className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all opacity-0 group-hover/service:opacity-100"
                                            title="Remover procedimento"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {selectedServices.length > 1 && (
                                <div className="pt-2 border-t border-primary/10 flex justify-between text-xs font-bold">
                                    <span className="text-muted-foreground">Total · {selectedServices.reduce((a, s) => a + s.duration_minutes, 0)} min</span>
                                    <span className="text-primary">R$ {selectedServices.reduce((a, s) => a + s.price, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}
                        </div>

                        {/* Date Selection */}
                        <div className="space-y-4">
                            <h3 className="font-serif font-bold text-lg text-graphite flex items-center gap-2">
                                <CalendarIcon className="w-5 h-5 text-primary" />
                                Data
                            </h3>
                            <div className="flex gap-3 overflow-x-auto md:flex-wrap pb-4 pt-1 snap-x no-scrollbar md:mx-0 md:px-0 md:overflow-visible">
                                {nextDays.map((date, i) => {
                                    const isSelected = selectedDate?.toDateString() === date.toDateString();
                                    const dayName = date.toLocaleDateString('pt-BR', { weekday: 'short' });
                                    const dayNumber = date.getDate();

                                    // Day Limit Logic (Max 2 distinct days)
                                    const scheduledDays = new Set(existingAppointments.map(app =>
                                        new Date(app.start_time).toDateString()
                                    ));
                                    const isExistingDay = scheduledDays.has(date.toDateString());
                                    const isDayLimitReached = scheduledDays.size >= 2 && !isExistingDay;

                                    return (
                                        <button
                                            key={i}
                                            onClick={() => {
                                                if (!isDayLimitReached) setSelectedDate(date);
                                                else toast.error('Limite de 2 dias diferentes atingido.');
                                            }}
                                            disabled={isDayLimitReached}
                                            className={`snap-start shrink-0 w-18 md:w-20 lg:flex-1 h-20 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all ${isSelected
                                                ? 'bg-primary border-primary text-primary-foreground shadow-md shadow-primary/20'
                                                : isDayLimitReached
                                                    ? 'bg-muted/50 border-border text-muted-foreground cursor-not-allowed opacity-50'
                                                    : 'bg-card border-border text-foreground hover:border-primary/50'
                                                }`}
                                        >
                                            <span className={`text-xs capitalize ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                                                {dayName.replace('.', '')}
                                            </span>
                                            <span className="text-xl font-medium">{dayNumber}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Time Selection */}
                        {selectedDate && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                <h3 className="font-serif font-bold text-lg text-graphite flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-primary" />
                                    Horários
                                </h3>
                                {loadingSlots ? (
                                    <div className="flex items-center justify-center p-8">
                                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                    </div>
                                ) : availableTimeSlots.length > 0 ? (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                                        {availableTimeSlots.map((time) => {
                                            const isSelected = selectedTime === time;
                                            return (
                                                <button
                                                    key={time}
                                                    onClick={() => setSelectedTime(time)}
                                                    className={`py-3 rounded-xl border font-medium transition-all ${isSelected
                                                        ? 'bg-primary border-primary text-primary-foreground shadow-sm shadow-primary/20'
                                                        : 'bg-card border-border text-foreground hover:border-primary/50'
                                                        }`}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground bg-card rounded-2xl border">
                                        Nenhum horário disponível para esta data.
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Footer Action */}
                        {selectedDate && selectedTime && (
                            <div className="pt-4 border-t border-border animate-in fade-in duration-300">
                                <Button
                                    onClick={handleConfirmBooking}
                                    disabled={submitting}
                                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-xl text-lg font-medium shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                                >
                                    {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Confirmar Agendamento'}
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {step === 3 && selectedServices.length > 0 && selectedDate && selectedTime && (
                    <div className="text-center space-y-8 py-8 animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-12 h-12" />
                        </div>
                        <h2 className="text-3xl font-serif font-bold text-graphite">Agendamento Confirmado!</h2>
                        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm text-left space-y-4 max-w-lg mx-auto">
                            {selectedServices.map((s, i) => (
                                <div key={s.id}>
                                    <p className="text-sm text-muted-foreground">Procedimento {selectedServices.length > 1 ? i + 1 : ''}</p>
                                    <p className="font-medium text-foreground">{s.name}</p>
                                </div>
                            ))}
                            <div className="flex gap-8">
                                <div>
                                    <p className="text-sm text-muted-foreground">Data</p>
                                    <p className="font-medium text-foreground">
                                        {selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Horário</p>
                                    <p className="font-medium text-foreground">{selectedTime}</p>
                                </div>
                            </div>
                        </div>
                        <div className="max-w-lg mx-auto pt-6 text-center space-y-4">
                            <p className="font-serif text-lg text-graphite font-medium">Tudo pronto para o seu momento!</p>
                            <p className="text-muted-foreground font-sans text-sm pb-4">
                                Você já pode fechar esta página com segurança.
                            </p>
                            <Button
                                onClick={resetBookingState}
                                variant="outline"
                                className="w-full border-primary text-primary hover:bg-primary/5 py-6 rounded-xl text-lg font-medium transition-all active:scale-95"
                            >
                                Agendar novo horário
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Custom scrollbar hiding for horizontal scroll */}
            <style dangerouslySetInnerHTML={{
                __html: `
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />
        </div>
    );
}
