import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Save, ClipboardList, Info, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface Question {
    id: string;
    label: string;
    type: 'boolean' | 'text';
    category?: string[];
    required?: boolean;
}

const ESSENTIAL_QUESTIONS: Question[] = [
    { id: 'alergias', label: 'Possui alguma alergia (medicamentos, cosméticos)?', type: 'text', required: true },
    { id: 'diabetes', label: 'É diabética?', type: 'boolean', required: true },
    { id: 'gestante', label: 'Está gestante ou amamentando?', type: 'boolean', required: true },
];

// (Removed hardcoded QUESTÕES list)

export default function ClientAnamnesisPage() {
    const { id: slugOrId } = useParams();
    const navigate = useNavigate();
    const [resolvedId, setResolvedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [healthData, setHealthData] = useState<Record<string, any>>({});
    const [observations, setObservations] = useState('');
    const [clientName, setClientName] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [customQuestions, setCustomQuestions] = useState<Question[]>([]);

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
                        navigate(`/${data.slug}/client/anamnesis`, { replace: true });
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
        const clientId = sessionStorage.getItem('current_client_id');
        if (resolvedId && clientId) {
            fetchData(resolvedId, clientId);
        } else if (!clientId && slugOrId) {
            navigate(`/${slugOrId}/client`);
        }
    }, [resolvedId, slugOrId]);

    const fetchData = async (professionalId: string, clientId: string) => {
        try {
            setLoading(true);

            // 1. Fetch professional to get category and custom questions
            const { data: prof, error: profError } = await supabase
                .from('profiles')
                .select('full_name, category, anamnesis_questions')
                .eq('id', professionalId)
                .single();
            if (profError) throw profError;
            setCustomQuestions(prof.anamnesis_questions || []);

            // 2. Fetch client name
            const { data: client, error: clientError } = await supabase
                .from('clients')
                .select('full_name')
                .eq('id', clientId)
                .single();
            if (clientError) throw clientError;
            setClientName(client.full_name);

            // 3. Fetch existing anamnesis if any
            const { data: existing } = await supabase
                .from('anamnesis_forms')
                .select('health_data, observations')
                .eq('client_id', clientId)
                .single();

            if (existing) {
                setHealthData(existing.health_data || {});
                setObservations(existing.observations || '');
            }

        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Erro ao carregar os dados.");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {

        if (!acceptedTerms) {
            toast.error("Você precisa aceitar os termos de consentimento.");
            return;
        }

        const clientId = sessionStorage.getItem('current_client_id');
        if (!clientId) return;

        try {
            setSubmitting(true);
            const userAgent = navigator.userAgent;
            const { error } = await supabase.rpc('save_anamnesis_by_client', {
                p_client_id: clientId,
                p_professional_id: resolvedId,
                p_health_data: healthData,
                p_observations: observations,
                p_user_agent: userAgent,
                p_accepted_terms: acceptedTerms
            });

            if (error) throw error;

            toast.success("Ficha de anamnese salva com sucesso!");
            setTimeout(() => navigate(`/${slugOrId}/client/booking`), 1500);
        } catch (error) {
            console.error("Error saving anamnesis:", error);
            toast.error("Erro ao salvar a ficha.");
        } finally {
            setSubmitting(false);
        }
    };

    const setBooleanValue = (questionId: string, value: boolean) => {
        setHealthData(prev => ({
            ...prev,
            [questionId]: value
        }));
    };

    const handleTextChange = (questionId: string, value: string) => {
        setHealthData(prev => ({
            ...prev,
            [questionId]: value
        }));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-offwhite flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    const allQuestions = [...ESSENTIAL_QUESTIONS, ...customQuestions];

    return (
        <div className="min-h-screen bg-offwhite pb-12">
            {/* Elegant Header */}
            <div className="bg-background border-b border-border sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <h1 className="font-serif font-bold text-lg">Ficha de Anamnese</h1>
                    <div className="w-10"></div> {/* Spacer */}
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-6 pt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Intro Card */}
                <div className="bg-linear-to-br from-primary/10 to-background border border-primary/20 p-6 rounded-3xl shadow-sm relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                    <div className="relative flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                            <ClipboardList className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-graphite">Olá, {clientName.split(' ')[0]}</h2>
                            <p className="text-sm text-graphite/60 font-sans">Sua saúde e segurança são nossa prioridade.</p>
                        </div>
                    </div>
                </div>

                {/* Info Tip */}
                <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-2xl flex gap-3 items-start">
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-700/80 font-medium leading-relaxed">
                        Estas informações nos ajudam a realizar o procedimento de forma segura, evitando reações alérgicas ou complicações. Todos os dados são confidenciais.
                    </p>
                </div>

                <div className="space-y-6">
                    {allQuestions.map(q => (
                        <div key={q.id} className="bg-card p-6 rounded-3xl border border-border shadow-sm space-y-4">
                            <label className="text-base font-bold text-graphite font-serif block">
                                {q.label}
                            </label>

                            {q.type === 'boolean' ? (
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setBooleanValue(q.id, true)}
                                        className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm flex items-center justify-center gap-2 ${healthData[q.id] === true
                                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700'
                                            : 'bg-background border-border text-graphite/40 hover:border-graphite/20'
                                            }`}
                                    >
                                        <CheckCircle2 className={`w-4 h-4 ${healthData[q.id] === true ? 'opacity-100' : 'opacity-0'}`} />
                                        Sim
                                    </button>
                                    <button
                                        onClick={() => setBooleanValue(q.id, false)}
                                        className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm flex items-center justify-center gap-2 ${healthData[q.id] === false
                                            ? 'bg-destructive/10 border-destructive text-destructive'
                                            : 'bg-background border-border text-graphite/40 hover:border-graphite/20'
                                            }`}
                                    >
                                        Não
                                    </button>
                                </div>
                            ) : (
                                <Textarea
                                    placeholder="Descreva aqui..."
                                    value={healthData[q.id] || ''}
                                    onChange={(e) => handleTextChange(q.id, e.target.value)}
                                    className="rounded-xl border-border focus:border-primary min-h-[100px]"
                                />
                            )}
                        </div>
                    ))}

                    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm space-y-4">
                        <label className="text-base font-bold text-graphite font-serif block">
                            Outras observações importantes?
                        </label>
                        <Textarea
                            placeholder="Alguma condição de saúde não mencionada ou observação relevante..."
                            value={observations}
                            onChange={(e) => setObservations(e.target.value)}
                            className="rounded-xl border-border focus:border-primary min-h-[120px]"
                        />
                    </div>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-3xl space-y-4">
                    <div className="flex gap-3">
                        <input
                            type="checkbox"
                            id="terms"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className="mt-1 h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor="terms" className="text-sm text-graphite/80 leading-relaxed font-sans">
                            Declaro que as informações acima são verdadeiras e que fui informada sobre os cuidados pós-procedimento. Autorizo a realização do serviço.
                        </label>
                    </div>
                </div>

                {/* Footer / Submit */}
                <div className="pt-6">
                    <Button
                        onClick={handleSave}
                        disabled={submitting}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-8 rounded-[24px] text-lg font-bold shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3">
                        {submitting ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <>
                                <Save className="w-5 h-5 focus:animate-pulse" />
                                Salvar Atendimento
                            </>
                        )}
                    </Button>
                    <p className="text-center text-[10px] text-graphite/30 mt-6 uppercase tracking-widest font-bold">
                        Beauty sustained by grace — Gracely
                    </p>
                </div>
            </div>
        </div>
    );
}
