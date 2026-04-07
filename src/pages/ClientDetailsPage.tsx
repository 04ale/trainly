import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import { Button } from "@/components/ui/button";
import { Phone, Calendar, ArrowLeft, Clock, ImagePlus, Loader2, Trash2, X, ClipboardList, CheckCircle2, AlertCircle, Sparkles, Info, Pencil } from 'lucide-react';
import { AddClientModal } from '@/components/clients/AddClientModal';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { ClientDetailsSkeleton } from '@/components/clients/ClientDetailsSkeleton';

interface Client {
    id: string;
    full_name: string;
    phone: string;
    created_at: string;
    notes?: string;
}

interface Appointment {
    id: string;
    start_time: string;
    end_time: string;
    status: string;
    services: any;
}

interface ClientImage {
    id: string;
    name: string;
    url: string;
}

interface AnamnesisForm {
    id: string;
    health_data: Record<string, any>;
    observations: string;
    last_updated?: string;
    client_ip?: string;
    signature_date?: string;
    accepted_terms: boolean;
    professional_id?: string;
}

const ESSENTIAL_QUESTIONS: Record<string, string> = {
    alergias: 'Possui alguma alergia (medicamentos, cosméticos)?',
    diabetes: 'É diabética?',
    gestante: 'Está gestante ou amamentando?',
};

const ImageWithLoader = ({ src, alt, className, onClick }: { src: string, alt: string, className?: string, onClick?: (e: React.MouseEvent) => void }) => {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <div className="relative w-full h-full" onClick={onClick}>
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin text-primary/30" />
                </div>
            )}
            <img
                src={src}
                alt={alt}
                className={`${className} transition-all duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setIsLoaded(true)}
            />
        </div>
    );
};

export default function ClientDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [client, setClient] = useState<Client | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [images, setImages] = useState<ClientImage[]>([]);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [anamnesis, setAnamnesis] = useState<AnamnesisForm | null>(null);
    const [profQuestions, setProfQuestions] = useState<any[]>([]);
    const [professional, setProfessional] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchClientDetails(id);
        }
    }, [id]);

    const fetchClientDetails = async (clientId: string) => {
        try {
            setLoading(true);

            // Fetch client details
            const { data: clientData, error: clientError } = await supabase
                .from('clients')
                .select('*')
                .eq('id', clientId)
                .single();

            if (clientError) throw clientError;
            setClient(clientData);

            // Fetch appointments for this client
            const { data: appointmentsData, error: appointmentsError } = await supabase
                .from('appointments')
                .select(`
                    id,
                    start_time,
                    end_time,
                    status,
                    services (id, name, price)
                `)
                .eq('client_id', clientId)
                .order('start_time', { ascending: false })
                .limit(5);
            if (appointmentsError) throw appointmentsError;
            setAppointments(appointmentsData || []);

            // Fetch anamnesis
            const { data: anamnesisData, error: anamnesisError } = await supabase
                .from('anamnesis_forms')
                .select('*')
                .eq('client_id', clientId)
                .maybeSingle();

            console.log('[Anamnesis] data:', anamnesisData, '| error:', anamnesisError);
            setAnamnesis(anamnesisData);

            // Fetch professional questions for labels
            if (anamnesisData?.professional_id) {
                const { data: profData } = await supabase
                    .from('profiles')
                    .select('anamnesis_questions')
                    .eq('id', anamnesisData.professional_id)
                    .single();

                if (profData?.anamnesis_questions) {
                    setProfQuestions(profData.anamnesis_questions);
                }
            }

            // Fetch active professional profile for slug
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profData } = await supabase
                    .from('profiles')
                    .select('full_name, slug')
                    .eq('id', user.id)
                    .single();
                setProfessional(profData);
            }

            // Fetch images initially
            await fetchClientImages(clientId);

        } catch (err) {
            console.error("Error fetching client details:", err);
            navigate('/clients');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClient = async () => {
        if (!client) return;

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
                        navigate('/clients');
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

    const fetchClientImages = async (clientId: string) => {
        try {
            const { data, error } = await supabase.storage.from('clients').list(clientId);
            if (error) {
                console.error("Storage list error:", error);
                return;
            }

            if (data) {
                const files = data.filter(file => file.name !== '.emptyFolderPlaceholder');
                const imageObjects = files.map(file => {
                    const { data: { publicUrl } } = supabase.storage.from('clients').getPublicUrl(`${clientId}/${file.name}`);
                    return {
                        id: file.id || file.name,
                        name: file.name,
                        url: publicUrl
                    };
                });
                setImages(imageObjects);
            }
        } catch (error) {
            console.error('Error fetching images:', error);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !id) return;

        try {
            setUploadingImage(true);
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `${id}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('clients')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // Fetch the updated images
            await fetchClientImages(id);
            toast.success('Imagem enviada com sucesso!');
        } catch (error: any) {
            console.error('Error uploading image:', error);
            toast.error('Erro ao fazer upload da imagem.');
        } finally {
            setUploadingImage(false);
            if (e.target) e.target.value = '';
        }
    };

    const handleDeleteImage = (fileName: string) => {
        if (!id) return;

        toast('Excluir foto?', {
            description: 'Tem certeza? Essa ação não pode ser desfeita.',
            action: {
                label: 'Excluir',
                onClick: async () => {
                    try {
                        const { error } = await supabase.storage.from('clients').remove([`${id}/${fileName}`]);
                        if (error) throw error;
                        // Fetch the updated images after deletion
                        await fetchClientImages(id);
                        toast.success('Imagem excluída com sucesso!');
                    } catch (error: any) {
                        console.error('Error deleting image:', error);
                        toast.error('Erro ao excluir a imagem.');
                    }
                }
            },
            cancel: {
                label: 'Cancelar',
                onClick: () => { }
            }
        });
    };

    const handleSendAnamnesis = () => {
        if (!client || !professional?.slug) {
            toast.error("Você precisa configurar seu link personalizado no perfil primeiro!");
            return;
        }

        const phone = client.phone.replace(/\D/g, '');
        const anamnesisUrl = `${window.location.origin}/${professional.slug}/client/anamnesis`;

        const message = `Olá ${client.full_name}! 👋\n\nPara agilizar seu atendimento, por favor preencha sua *Ficha de Anamnese Digital* pelo link abaixo:\n\n${anamnesisUrl}\n\nÉ rapidinho e ajuda muito no seu procedimento! ✨`;

        const whatsappUrl = `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    if (loading) {
        return (
            <AppLayout>
                <ClientDetailsSkeleton />
            </AppLayout>
        );
    }

    if (!client) {
        return (
            <AppLayout>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Cliente não encontrada.</p>
                    <Button variant="link" onClick={() => navigate('/clients')} className="mt-4">
                        Voltar para a lista
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate('/clients')}
                            className="rounded-full hover:bg-muted/50"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-foreground">Detalhes da Cliente</h1>
                            <p className="text-sm text-muted-foreground font-sans">Histórico e informações do perfil.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="rounded-xl border-border hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all active:scale-95"
                            onClick={() => setIsEditModalOpen(true)}
                            title="Editar cliente"
                        >
                            <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="rounded-xl border-border hover:bg-destructive/5 text-muted-foreground hover:text-destructive transition-all active:scale-95"
                            onClick={handleDeleteClient}
                            title="Excluir cliente"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    {/* Client Profile Card */}
                    <div className="space-y-6">
                        <div className="bg-card p-8 rounded-3xl shadow-sm border text-center space-y-4">
                            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto">
                                <span className="text-4xl font-serif font-bold">{client.full_name.charAt(0)}</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-serif font-bold text-foreground mb-1">{client.full_name}</h2>
                                <p className="text-sm text-muted-foreground">Cliente desde {format(new Date(client.created_at), 'MMM/yyyy', { locale: ptBR })}</p>
                            </div>

                            <div className="pt-6 border-t border-border mt-6 space-y-3">
                                <div className="flex items-center gap-3 text-sm font-medium text-foreground bg-muted/30 p-3 rounded-xl border">
                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                    {client.phone}
                                </div>
                            </div>
                        </div>

                        <div className="bg-card p-8 rounded-3xl shadow-sm border mt-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                                <h3 className="text-xl font-serif font-bold text-foreground flex items-center gap-2">
                                    <ImagePlus className="w-5 h-5 text-primary" />
                                    Galeria de Fotos
                                </h3>
                                <div>
                                    <input
                                        type="file"
                                        id="client-image-upload"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                        disabled={uploadingImage}
                                    />
                                    <Button
                                        onClick={() => document.getElementById('client-image-upload')?.click()}
                                        variant="outline"
                                        className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 gap-2 w-full sm:w-auto font-medium"
                                        disabled={uploadingImage}
                                    >
                                        {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                                        {uploadingImage ? 'Enviando...' : 'Adicionar Foto'}
                                    </Button>
                                </div>
                            </div>

                            {images.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {images.map((image) => (
                                        <div
                                            key={image.id}
                                            className="group relative aspect-square rounded-2xl overflow-hidden border bg-muted cursor-pointer"
                                            onClick={() => setSelectedImage(image.url)}
                                        >
                                            <ImageWithLoader
                                                src={image.url}
                                                alt="Cliente"
                                                className="w-full h-full object-cover group-hover:scale-110"
                                                onClick={() => setSelectedImage(image.url)}
                                            />
                                            {/* Top right floating delete button visible on hover */}
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="destructive"
                                                    size="icon"
                                                    className="w-8 h-8 rounded-full shadow-lg"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteImage(image.name);
                                                    }}
                                                    title="Excluir imagem"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 px-4 border-2 border-dashed rounded-2xl">
                                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground/50">
                                        <ImagePlus className="w-8 h-8" />
                                    </div>
                                    <h4 className="text-lg font-bold text-foreground mb-1">Galeria Vazia</h4>
                                    <p className="text-sm text-muted-foreground">Adicione fotos do antes e depois dos procedimentos.</p>
                                </div>
                            )}
                        </div>

                        {/* Summary Stats Card */}

                    </div>

                    {/* Appointment History */}
                    <div className="flex flex-col h-full">
                        <div className="bg-card p-8 rounded-3xl shadow-sm border flex-1">
                            <h3 className="text-xl font-serif font-bold text-foreground mb-6 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-primary" />
                                Últimos Agendamentos
                            </h3>

                            {appointments.length > 0 ? (
                                <div className="space-y-4">
                                    {appointments.map((appointment) => (
                                        <div key={appointment.id} className="p-4 rounded-2xl border bg-muted/10 hover:bg-muted/30 transition-colors flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="bg-background rounded-xl p-3 border text-center shadow-sm min-w-[70px] shrink-0">
                                                    <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                                                        {format(new Date(appointment.start_time), 'MMM', { locale: ptBR })}
                                                    </div>
                                                    <div className="text-lg font-serif font-bold text-primary leading-tight">
                                                        {format(new Date(appointment.start_time), 'dd')}
                                                    </div>
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-foreground truncate">
                                                        {appointment.services ? appointment.services.name : 'Serviço excluído'}
                                                    </h4>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-medium text-muted-foreground">
                                                        <span className="flex items-center gap-1 shrink-0">
                                                            <Clock className="w-3.5 h-3.5" />
                                                            {format(new Date(appointment.start_time), 'HH:mm')}
                                                        </span>
                                                        {appointment.status === 'completed' && (
                                                            <span className="text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full shrink-0">Concluído</span>
                                                        )}
                                                        {appointment.status === 'cancelled' && (
                                                            <span className="text-destructive bg-destructive/10 px-2 py-0.5 rounded-full shrink-0">Cancelado</span>
                                                        )}
                                                        {appointment.status === 'scheduled' && (
                                                            <span className="text-primary bg-primary/10 px-2 py-0.5 rounded-full shrink-0">Agendado</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="font-bold text-foreground whitespace-nowrap">
                                                    {appointment.services ? `R$ ${appointment.services.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 px-4 border-2 border-dashed rounded-2xl">
                                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Calendar className="w-8 h-8 text-muted-foreground/50" />
                                    </div>
                                    <h4 className="text-lg font-bold text-foreground mb-1">Nenhum agendamento</h4>
                                    <p className="text-sm text-muted-foreground">Esta cliente ainda não possui histórico de atendimentos no sistema.</p>
                                </div>
                            )}
                        </div>

                        {/* Image Gallery */}

                    </div>
                </div>
                {/* --- SEÇÃO DA FICHA DE ANAMNESE --- */}
                <div className="bg-card p-8 rounded-3xl shadow-sm border mt-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-border pb-6">
                        <div>
                            <h3 className="text-2xl font-serif font-bold text-foreground flex items-center gap-3">
                                <ClipboardList className="w-6 h-6 text-primary" />
                                Ficha de Anamnese Digital
                            </h3>
                            <p className="text-sm text-muted-foreground font-sans mt-1">Histórico de saúde e termos de consentimento.</p>
                        </div>

                        {anamnesis ? (
                            <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-600 px-4 py-2 rounded-full border border-emerald-500/20 text-xs font-bold uppercase tracking-widest">
                                <CheckCircle2 className="w-4 h-4" />
                                Ficha Assinada
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 bg-amber-500/10 text-amber-600 px-4 py-2 rounded-full border border-amber-500/20 text-xs font-bold uppercase tracking-widest">
                                <AlertCircle className="w-4 h-4" />
                                Pendente
                            </div>
                        )}
                    </div>

                    {anamnesis ? (
                        <div className="space-y-8">
                            {/* Grid de Perguntas e Respostas */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {Object.entries(anamnesis.health_data).map(([key, value]) => {
                                    const label = ESSENTIAL_QUESTIONS[key] ||
                                        profQuestions.find(q => q.id === key)?.label ||
                                        key.replace(/_/g, ' ');

                                    return (
                                        <div key={key} className="p-4 rounded-2xl bg-muted/20 border border-border/50">
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">
                                                {label}
                                            </p>
                                            <div className="flex items-center gap-2">
                                                {typeof value === 'boolean' ? (
                                                    <>
                                                        <div className={`w-2 h-2 rounded-full ${value ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                        <span className={`text-sm font-medium ${value ? 'text-red-600' : 'text-emerald-700'}`}>
                                                            {value ? 'Sim' : 'Não'}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-sm font-medium text-foreground">{value || 'Não informado'}</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Observações Adicionais */}
                            <div className="bg-muted/30 p-6 rounded-2xl border border-dashed">
                                <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                                    <Info className="w-4 h-4 text-primary" />
                                    Observações Adicionais da Cliente
                                </h4>
                                <p className="text-sm text-muted-foreground italic leading-relaxed">
                                    {anamnesis.observations || "Nenhuma observação adicional informada pela cliente."}
                                </p>
                            </div>

                            {/* Selo de Segurança Jurídica */}
                            <div className="pt-6 border-t border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">Certificado Digital Gracely</p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground/60">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            Assinado em: {anamnesis.signature_date ? format(new Date(anamnesis.signature_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'Data indisponível'}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Sparkles className="w-3 h-3" />
                                            IP: {anamnesis.client_ip || 'Protegido'}
                                        </span>
                                    </div>
                                </div>
                                <div className="px-4 py-2 bg-foreground/5 rounded-lg border border-foreground/10 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                    <span className="text-[10px] font-bold text-foreground/70 uppercase">Documento Imutável (RLS Protected)</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-muted/10 rounded-3xl border-2 border-dashed border-border/50">
                            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground/30">
                                <ClipboardList className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-serif font-bold text-foreground">Nenhuma ficha encontrada</h4>
                            <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-2">
                                A cliente ainda não preencheu o formulário de anamnese para este profissional.
                            </p>
                            <Button
                                onClick={handleSendAnamnesis}
                                variant="outline"
                                className="mt-6 rounded-xl border-primary/20 text-primary hover:bg-primary/5 gap-2"
                            >
                                <Phone className="w-4 h-4" />
                                Enviar Link via WhatsApp
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Fullscreen Image Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute -top-12 right-0 sm:-right-12 rounded-full text-foreground hover:bg-muted/50 bg-background/50 border shadow-sm backdrop-blur-md"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedImage(null);
                            }}
                        >
                            <X className="w-5 h-5" />
                        </Button>
                        <div className="max-w-full max-h-[85vh] overflow-hidden rounded-xl shadow-2xl">
                            <ImageWithLoader
                                src={selectedImage}
                                alt="Visualização expandida"
                                className="max-w-full max-h-[85vh] object-contain"
                                onClick={(e: any) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                </div>
            )}

            <AddClientModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={() => id && fetchClientDetails(id)}
                clientToEdit={client}
            />
        </AppLayout>
    );
}
