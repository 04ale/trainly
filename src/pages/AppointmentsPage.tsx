import { useState, useEffect, useMemo } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
    getFilteredRowModel,
    getPaginationRowModel
} from '@tanstack/react-table';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { AppointmentsSkeleton } from '@/components/appointments/AppointmentsSkeleton';
import { AppointmentModal } from '@/components/calendar/AppointmentModal';
import { Search, Calendar, Clock, CheckCircle2, XCircle, Clock4, Check, Plus, CreditCard, DollarSign, Wallet } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Appointment {
    id: string;
    start_time: string;
    end_time: string;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
    is_paid: boolean;
    payment_method: string | null;
    clients: {
        full_name: string;
        phone: string;
    } | null;
    services: {
        name: string;
        price: number;
    } | null;
    fee_amount: number | null;
    fee_percentage: number | null;
}

interface PaymentMethod {
  id: string
  name: string
  fee_percentage: number
}

const columnHelper = createColumnHelper<Appointment>();

export default function AppointmentsPage() {
    const [data, setData] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [dateFilter, setDateFilter] = useState<'yesterday' | 'today' | 'week' | 'all'>('today');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    useEffect(() => {
        fetchAppointments();
        fetchPaymentMethods();
    }, [dateFilter]);

    const fetchPaymentMethods = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
            .from('payment_methods')
            .select('id, name, fee_percentage')
            .eq('professional_id', user.id);

        setPaymentMethods(data || []);
    };

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            let query = supabase
                .from('appointments')
                .select(`
                    id,
                    start_time,
                    end_time,
                    status,
                    is_paid,
                    payment_method,
                    clients (full_name, phone),
                    services (name, price)
                `)
                .eq('professional_id', user.id)
                .order('start_time', { ascending: true });

            const now = new Date();

            if (dateFilter === 'yesterday') {
                const yesterday = new Date(now);
                yesterday.setDate(now.getDate() - 1);
                const startOfDay = new Date(yesterday.setHours(0, 0, 0, 0)).toISOString();
                const endOfDay = new Date(yesterday.setHours(23, 59, 59, 999)).toISOString();
                query = query.gte('start_time', startOfDay).lte('start_time', endOfDay);
            } else if (dateFilter === 'today') {
                const startOfDay = new Date(now.setHours(0, 0, 0, 0)).toISOString();
                const endOfDay = new Date(now.setHours(23, 59, 59, 999)).toISOString();
                query = query.gte('start_time', startOfDay).lte('start_time', endOfDay);
            } else if (dateFilter === 'week') {
                // Get start of week (Sunday)
                const startOfWeek = new Date(now);
                startOfWeek.setDate(now.getDate() - now.getDay());
                startOfWeek.setHours(0, 0, 0, 0);

                // Get end of week (Saturday)
                const endOfWeek = new Date(now);
                endOfWeek.setDate(now.getDate() + (6 - now.getDay()));
                endOfWeek.setHours(23, 59, 59, 999);

                query = query.gte('start_time', startOfWeek.toISOString()).lte('start_time', endOfWeek.toISOString());
            }

            const { data: appointmentsData, error } = await query;

            if (error) throw error;

            const formattedData: Appointment[] = (appointmentsData || []).map((app: any) => ({
                id: app.id,
                start_time: app.start_time,
                end_time: app.end_time,
                status: app.status,
                is_paid: app.is_paid,
                payment_method: app.payment_method,
                clients: Array.isArray(app.clients) ? app.clients[0] : app.clients,
                services: Array.isArray(app.services) ? app.services[0] : app.services,
                fee_amount: app.fee_amount,
                fee_percentage: app.fee_percentage,
            }));

            setData(formattedData);
        } catch (err) {
            console.error("Error fetching appointments:", err);
            toast.error("Erro ao carregar agendamentos.");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (appointmentId: string, newStatus: 'scheduled' | 'confirmed' | 'completed' | 'cancelled') => {
        if (newStatus === 'cancelled') {
            toast('Excluir agendamento?', {
                description: 'Tem certeza? Esta ação não pode ser desfeita.',
                action: {
                    label: 'Excluir',
                    onClick: async () => {
                        try {
                            const { error } = await supabase
                                .from('appointments')
                                .delete()
                                .eq('id', appointmentId);

                            if (error) throw error;

                            toast.success("Agendamento excluído com sucesso!");

                            // Optimistic update - remove from list
                            setData(prevData => prevData.filter(app => app.id !== appointmentId));
                        } catch (error) {
                            console.error("Error deleting appointment:", error);
                            toast.error("Erro ao excluir o agendamento.");
                        }
                    }
                },
                cancel: {
                    label: 'Voltar',
                    onClick: () => { }
                }
            });
            return;
        }

        try {
            const { error } = await supabase
                .from('appointments')
                .update({ status: newStatus })
                .eq('id', appointmentId);

            if (error) throw error;

            toast.success("Status atualizado com sucesso!");

            // Optimistic update
            setData(prevData => prevData.map(app =>
                app.id === appointmentId ? { ...app, status: newStatus } : app
            ));

        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Erro ao atualizar o status.");
        }
    };

    const handleTogglePaid = async (appointmentId: string, currentPaidStatus: boolean, method: string | null = null) => {
        try {
            const updates: any = { is_paid: !currentPaidStatus };
            if (!currentPaidStatus) {
                updates.payment_method = method || 'PIX';
                
                // Calculate fee
                const selectedMethod = paymentMethods.find(m => m.name === updates.payment_method);
                const price = data.find(app => app.id === appointmentId)?.services?.price || 0;
                
                if (selectedMethod) {
                    updates.fee_percentage = selectedMethod.fee_percentage;
                    updates.fee_amount = (price * selectedMethod.fee_percentage) / 100;
                } else {
                    updates.fee_percentage = 0;
                    updates.fee_amount = 0;
                }
            } else {
                updates.payment_method = null;
                updates.fee_percentage = null;
                updates.fee_amount = null;
            }

            const { error } = await supabase
                .from('appointments')
                .update(updates)
                .eq('id', appointmentId);

            if (error) throw error;

            toast.success(!currentPaidStatus ? `Pagamento confirmado (${updates.payment_method})!` : "Pagamento removido.");

            // Optimistic update
            setData(prevData => prevData.map(app =>
                app.id === appointmentId ? { ...app, is_paid: !currentPaidStatus, payment_method: updates.payment_method } : app
            ));

        } catch (error) {
            console.error("Error updating payment status:", error);
            toast.error("Erro ao atualizar o pagamento.");
        }
    };

    const columns = useMemo(() => [
        columnHelper.accessor(row => row.clients?.full_name, {
            id: 'client_name',
            header: 'Cliente',
            cell: info => {
                const name = info.getValue() || 'Cliente Desconhecido';
                const phone = info.row.original.clients?.phone;
                return (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                            {name.charAt(0)}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="font-medium text-foreground truncate">{name}</span>
                            {phone && <span className="text-xs text-muted-foreground truncate">{phone}</span>}
                        </div>
                    </div>
                );
            }
        }),
        columnHelper.accessor(row => row.services?.name, {
            id: 'service_name',
            header: 'Serviço',
            cell: info => (
                <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{info.getValue() || 'Serviço Excluído'}</span>
                </div>
            )
        }),
        columnHelper.accessor('start_time', {
            header: 'Data e Hora',
            cell: info => {
                const date = new Date(info.getValue());
                return (
                    <div className="flex flex-col">
                        <div className="flex items-center gap-1 text-sm font-medium">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            {format(date, "dd 'de' MMM", { locale: ptBR })}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <Clock className="w-3 h-3" />
                            {format(date, "HH:mm")}
                        </div>
                    </div>
                );
            }
        }),
        columnHelper.accessor(row => row.services?.price, {
            id: 'price',
            header: 'Valor',
            cell: info => {
                const price = info.getValue();
                return (
                    <div className="flex items-center gap-1 font-medium">
                        {price !== undefined && price !== null ? `R$ ${price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}
                    </div>
                );
            }
        }),
        columnHelper.accessor('status', {
            header: 'Status',
            cell: info => {
                const status = info.getValue();
                const id = info.row.original.id;

                return (
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            title="Em Aberto"
                            onClick={() => handleStatusChange(id, 'scheduled')}
                            className={`px-2 h-8 ${status === 'scheduled' ? 'bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <Clock4 className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            title="Confirmado"
                            onClick={() => handleStatusChange(id, 'confirmed')}
                            className={`px-2 h-8 ${status === 'confirmed' ? 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 hover:text-blue-600' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <CheckCircle2 className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            title="Concluído"
                            onClick={() => handleStatusChange(id, 'completed')}
                            className={`px-2 h-8 ${status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-600' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            title="Cancelado"
                            onClick={() => handleStatusChange(id, 'cancelled')}
                            className={`px-2 h-8 ${status === 'cancelled' ? 'bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <XCircle className="w-4 h-4" />
                        </Button>
                    </div>
                );
            }
        }),
        columnHelper.accessor('is_paid', {
            header: 'Pago',
            cell: info => {
                const isPaid = info.getValue();
                const id = info.row.original.id;
                const status = info.row.original.status;
                const paymentMethod = info.row.original.payment_method;

                if (status !== 'completed') return (
                    <div className="w-6 h-6 rounded-md bg-muted/20 border border-border/50 flex items-center justify-center cursor-not-allowed opacity-50" title="Só permite marcar pago para concluídos">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/20" />
                    </div>
                );

                if (isPaid) {
                    return (
                        <button
                            onClick={() => handleTogglePaid(id, true)}
                            className="w-6 h-6 rounded-md flex items-center justify-center transition-all bg-emerald-500 border-emerald-500 text-white hover:bg-emerald-600 shadow-sm"
                            title={paymentMethod ? `Pago via ${paymentMethod}` : "Pago - Clique para remover"}
                        >
                            <Check className="w-3.5 h-3.5" />
                        </button>
                    );
                }

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                className="w-6 h-6 rounded-md flex items-center justify-center transition-all bg-background border border-muted-foreground/30 text-transparent hover:border-emerald-500/50 hover:text-emerald-500/50 shadow-sm"
                                title="Marcar como pago"
                            >
                                <Check className="w-3.5 h-3.5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 shadow-lg">
                            {paymentMethods.length > 0 ? (
                                paymentMethods.map((method) => (
                                    <DropdownMenuItem 
                                        key={method.id}
                                        onClick={() => handleTogglePaid(id, false, method.name)}
                                        className="flex items-center gap-2 rounded-lg cursor-pointer text-xs justify-between"
                                    >
                                        <div className="flex items-center gap-2">
                                            {method.name.toLowerCase().includes('pix') ? <Wallet className="w-3.5 h-3.5 text-emerald-500" /> :
                                             method.name.toLowerCase().includes('cartão') ? <CreditCard className="w-3.5 h-3.5 text-blue-500" /> :
                                             <DollarSign className="w-3.5 h-3.5 text-amber-500" />}
                                            <span>{method.name}</span>
                                        </div>
                                        {method.fee_percentage > 0 && (
                                            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
                                                -{method.fee_percentage}%
                                            </span>
                                        )}
                                    </DropdownMenuItem>
                                ))
                            ) : (
                                <>
                                    <DropdownMenuItem 
                                        onClick={() => handleTogglePaid(id, false, 'PIX')}
                                        className="flex items-center gap-2 rounded-lg cursor-pointer text-xs"
                                    >
                                        <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                                        <span>PIX</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                        onClick={() => handleTogglePaid(id, false, 'Cartão')}
                                        className="flex items-center gap-2 rounded-lg cursor-pointer text-xs"
                                    >
                                        <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                                        <span>Cartão</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                        onClick={() => handleTogglePaid(id, false, 'Dinheiro')}
                                        className="flex items-center gap-2 rounded-lg cursor-pointer text-xs"
                                    >
                                        <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                                        <span>Dinheiro</span>
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            }
        }),
    ], [handleStatusChange, handleTogglePaid]);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
        initialState: {
            pagination: {
                pageSize: 10,
            },
        },
    });

    if (loading) {
        return (
            <AppLayout>
                <AppointmentsSkeleton />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-foreground">Agendamentos</h1>
                        <p className="text-sm text-muted-foreground font-sans">Gerencie e atualize o status de todos os seus atendimentos.</p>
                    </div>
                    <Button 
                        onClick={() => setIsModalOpen(true)}
                        className="rounded-2xl px-6 h-12 shadow-lg shadow-primary/20 font-bold gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Novo Agendamento
                    </Button>
                </div>

                <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por cliente ou serviço..."
                                value={globalFilter ?? ''}
                                onChange={e => setGlobalFilter(e.target.value)}
                                className="pl-9 bg-background w-full"
                            />
                        </div>

                        <div className="flex bg-muted/50 p-1 rounded-xl shrink-0 w-full sm:w-auto overflow-x-auto">
                            <button
                                onClick={() => setDateFilter('yesterday')}
                                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${dateFilter === 'yesterday'
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Ontem
                            </button>
                            <button
                                onClick={() => setDateFilter('today')}
                                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${dateFilter === 'today'
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Hoje
                            </button>
                            <button
                                onClick={() => setDateFilter('week')}
                                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-all ${dateFilter === 'week'
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Esta Semana
                            </button>
                            <button
                                onClick={() => setDateFilter('all')}
                                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg transition-all ${dateFilter === 'all'
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                Todos
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="font-semibold text-muted-foreground h-12">
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={row.getIsSelected() && "selected"}
                                            className="hover:bg-muted/30 transition-colors"
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id} className="py-4">
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} className="h-48 text-center text-muted-foreground">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <Calendar className="w-8 h-8 opacity-20" />
                                                <p>Nenhum agendamento encontrado.</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="p-4 border-t bg-muted/20 flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            Mostrando {table.getRowModel().rows.length} de {data.length} resultados
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                Próxima
                            </Button>
                        </div>
                    </div>
                </div>

                <AppointmentModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={fetchAppointments}
                />
            </div>
        </AppLayout>
    );
}
