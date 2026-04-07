import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { Plus, Search, User, Phone, Calendar, CheckCircle2, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AddClientModal } from '@/components/clients/AddClientModal';
import { ClientsSkeleton } from '@/components/clients/ClientsSkeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Client {
    id: string;
    full_name: string;
    phone: string;
    created_at: string;
    last_appointment?: string;
    has_anamnesis: boolean;
    notes?: string;
}

const columnHelper = createColumnHelper<Client>();

function ClientsPage() {
    const navigate = useNavigate();
    const [data, setData] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

    useEffect(() => {
        fetchClients();
    }, []);

    const handleDeleteClient = async (client: Client) => {
        toast('Excluir cliente?', {
            description: `Deseja realmente excluir ${client.full_name}? Todos os agendamentos e fichas também serão excluídos.`,
            action: {
                label: 'Excluir',
                onClick: async () => {
                    try {
                        const { error } = await supabase
                            .from('clients')
                            .delete()
                            .eq('id', client.id);

                        if (error) throw error;

                        toast.success('Cliente excluída com sucesso!');
                        fetchClients();
                    } catch (err: any) {
                        toast.error("Erro ao excluir cliente: " + err.message);
                    }
                }
            },
            cancel: {
                label: 'Cancelar',
                onClick: () => { }
            }
        });
    };

    const fetchClients = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: clientsData, error } = await supabase
                .from('clients')
                .select(`
          id, 
          full_name, 
          phone, 
          created_at,
          notes,
          appointments (start_time),
          anamnesis_forms (id)
        `)
                .eq('professional_id', user.id)
                .order('full_name');

            if (error) throw error;

            const formattedData = clientsData.map((client: any) => {
                const sortedAppointments = client.appointments?.sort((a: any, b: any) =>
                    new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
                );

                return {
                    id: client.id,
                    full_name: client.full_name,
                    phone: client.phone,
                    created_at: client.created_at,
                    notes: client.notes,
                    last_appointment: sortedAppointments?.[0]?.start_time,
                    has_anamnesis: Array.isArray(client.anamnesis_forms) && client.anamnesis_forms.length > 0
                };
            });

            setData(formattedData);
        } catch (err) {
            console.error("Error fetching clients:", err);
        } finally {
            setLoading(false);
        }
    };

    const columns = useMemo(() => [
        columnHelper.accessor('full_name', {
            header: 'Cliente',
            cell: info => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {info.getValue().charAt(0)}
                    </div>
                    <span className="font-medium text-foreground">{info.getValue()}</span>
                </div>
            ),
        }),
        columnHelper.accessor('phone', {
            header: 'WhatsApp',
            cell: info => (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{info.getValue()}</span>
                </div>
            ),
        }),
        columnHelper.accessor('last_appointment', {
            header: 'Última Visita',
            cell: info => {
                const date = info.getValue();
                return (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{date ? format(new Date(date), "dd 'de' MMM", { locale: ptBR }) : 'Nenhuma'}</span>
                    </div>
                );
            },
        }),
        columnHelper.accessor('has_anamnesis', {
            header: 'Anamnese',
            cell: info => (
                info.getValue() ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Preenchida
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Pendente
                    </span>
                )
            ),
        }),
        columnHelper.display({
            id: 'actions',
            header: 'Ações',
            cell: info => (
                <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5"
                        onClick={() => {
                            setClientToEdit(info.row.original);
                            setIsModalOpen(true);
                        }}
                    >
                        <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                        onClick={() => handleDeleteClient(info.row.original)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            ),
        }),
    ], []);

    const table = useReactTable({
        data,
        columns,
        state: {
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    if (loading) {
        return (
            <AppLayout>
                <ClientsSkeleton />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-foreground">Suas Clientes</h1>
                        <p className="text-sm text-muted-foreground font-sans">Gestão de contatos e histórico de atendimentos.</p>
                    </div>
                    <Button
                        onClick={() => {
                            setClientToEdit(null);
                            setIsModalOpen(true);
                        }}
                        className="bg-primary text-white hover:bg-primary/90 rounded-xl px-4 py-3 h-auto shadow-sm transition-all active:scale-95 font-medium flex gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Nova Cliente
                    </Button>
                </div>

                <div className="bg-card p-2 rounded-2xl shadow-sm border flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Buscar cliente pelo nome ou telefone..."
                            value={globalFilter}
                            onChange={e => setGlobalFilter(e.target.value)}
                            className="pl-10 bg-muted border-none rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                    </div>
                </div>

                <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
                    <Table>
                        <TableHeader className="bg-muted/50">
                            {table.getHeaderGroups().map(headerGroup => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                    {headerGroup.headers.map(header => (
                                        <TableHead key={header.id} className="text-muted-foreground font-bold text-xs uppercase tracking-wider py-4">
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows.length > 0 ? (
                                table.getRowModel().rows.map(row => (
                                    <TableRow key={row.id} className="hover:bg-muted/30 transition-colors">
                                        {row.getVisibleCells().map(cell => (
                                            <TableCell key={cell.id} className="py-4" onClick={() => navigate(`/clients/${row.original.id}`)}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length} className="h-48 text-center text-muted-foreground">
                                        <User className="w-10 h-10 mx-auto mb-3 opacity-20" />
                                        <p>Nenhuma cliente encontrada.</p>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="p-4 bg-muted/30 border-t flex items-center justify-between">
                        <p className="text-xs text-muted-foreground/60">
                            Mostrando {table.getRowModel().rows.length} de {data.length} clientes
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                                className="rounded-lg h-8 text-xs font-medium"
                            >
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                                className="rounded-lg h-8 text-xs font-medium"
                            >
                                Próxima
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <AddClientModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setClientToEdit(null);
                }}
                onSuccess={fetchClients}
                clientToEdit={clientToEdit}
            />
        </AppLayout>
    );
}

export default ClientsPage;