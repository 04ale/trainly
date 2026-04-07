import { useState, useEffect } from 'react';
import { Smartphone, ChevronRight, Sparkles, User, Hash } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';

export default function ClientAuthPage() {
    const { id: slugOrId } = useParams();
    const navigate = useNavigate();

    const [resolvedId, setResolvedId] = useState<string | null>(null);
    const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    // Formatação do telefone (Mantive sua lógica que já funciona bem!)
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // 1. Pega apenas os números
        let value = e.target.value.replace(/\D/g, '');

        // 2. Garante que sempre comece com 55 (DDI Brasil)
        // Se o usuário apagar o 55, a gente coloca de volta
        if (value.length > 0 && !value.startsWith('55')) {
            value = '55' + value;
        }

        // Limita ao tamanho máximo (2 do DDI + 2 do DDD + 9 do número)
        if (value.length > 13) value = value.slice(0, 13);

        let formattedValue = '';

        // 3. Aplica a máscara: +55 (XX) XXXXX-XXXX
        if (value.length > 0) {
            formattedValue = `+${value.slice(0, 2)}`; // +55
        }
        if (value.length > 2) {
            formattedValue += ` (${value.slice(2, 4)}`; // (XX
        }
        if (value.length > 4) {
            formattedValue += `) ${value.slice(4, 9)}`; // ) XXXXX
        }
        if (value.length > 9) {
            formattedValue += `-${value.slice(9, 13)}`; // -XXXX
        }

        setPhone(formattedValue);
    };

    // Resolve professional ID
    useEffect(() => {
        const resolveId = async () => {
            if (!slugOrId) return;
            
            // Check if it's already a UUID
            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
            
            if (isUUID) {
                const { data } = await supabase
                    .from('profiles')
                    .select('id, slug')
                    .eq('id', slugOrId)
                    .maybeSingle();

                if (data) {
                    setResolvedId(data.id);
                    // Se existe um slug, redireciona para a URL amigável
                    if (data.slug) {
                        navigate(`/${data.slug}/client`, { replace: true });
                    }
                } else {
                    toast.error("Profissional não encontrado.");
                }
            } else {
                const { data } = await supabase
                    .from('profiles')
                    .select('id')
                    .eq('slug', slugOrId.toLowerCase())
                    .maybeSingle();
                
                if (data) {
                    setResolvedId(data.id);
                } else {
                    toast.error("Profissional não encontrado.");
                }
            }
        };
        resolveId();
    }, [slugOrId]);

    // 1. Enviar código via WhatsApp
    const handleSendOtp = async () => {
        if (!resolvedId) return;
        const cleanPhone = phone.replace(/\D/g, '');
        // ... rest of the code should use resolvedId instead of professionalId

        // Validação: DDI(2) + DDD(2) + Celular(9) = 13 dígitos
        if (cleanPhone.length < 12) {
            toast.error("Por favor, insira o número completo com DDD.");
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase.functions.invoke('send-client-otp', {
                body: {
                    phone: cleanPhone, // Ex: 5511999998888
                    professionalId: resolvedId
                }
            });

            if (error) {
                // Tenta extrair a mensagem de erro detalhada do corpo da resposta (data)
                const errorMsg = data?.error || error.message || "Erro ao enviar código";
                throw new Error(errorMsg);
            }
            setStep('otp');
        } catch (error: any) {
            console.error("Erro:", error);
            toast.error(error.message || "Erro ao enviar código.");
        } finally {
            setLoading(false);
        }
    };

    // 2. Verificar código e buscar/criar cliente
    const handleVerifyOtp = async () => {
        const cleanPhone = phone.replace(/\D/g, '');
        setLoading(true);
        try {
            console.log({ phone: cleanPhone, code: otp })
            const { data, error } = await supabase.functions.invoke('verify-client-otp', {
                body: { phone: cleanPhone, code: otp, professionalId: resolvedId }
            });

            if (error) throw error;

            const client = data.client;
            sessionStorage.setItem('current_client_id', client.id);

            // Se for novo cliente (nome padrão), pede o nome
            if (client.full_name === 'Novo Cliente') {
                setStep('name');
            } else {
                navigate(`/${slugOrId}/client/booking`);
            }
        } catch (error: any) {
            toast.error(error.message || "Código inválido ou expirado.");
        } finally {
            setLoading(false);
        }
    };

    // 3. Atualizar nome e finalizar (Apenas para novos)
    const handleUpdateName = async () => {
        if (!name.trim()) return;
        setLoading(true);
        try {
            const clientId = sessionStorage.getItem('current_client_id');
            const { error } = await supabase
                .from('clients')
                .update({ full_name: name.trim() })
                .eq('id', clientId);

            if (error) throw error;
            navigate(`/${slugOrId}/client/booking`);
        } catch (_error) {
            toast.error('Erro ao salvar o nome. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center px-6">
            <div className="w-full max-w-md space-y-8 text-center">

                <div className="flex justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="text-primary w-8 h-8" />
                    </div>
                </div>

                <div className="space-y-2">
                    <h1 className="text-3xl font-serif font-bold text-graphite">
                        {step === 'phone' && "Bem-vinda ao seu momento"}
                        {step === 'otp' && "Verifique seu WhatsApp"}
                        {step === 'name' && "Só mais um detalhe..."}
                    </h1>
                    <p className="text-graphite/60 font-sans">
                        {step === 'phone' && "Insira seu número para acessar sua agenda."}
                        {step === 'otp' && `Enviamos um código para o número ${phone}`}
                        {step === 'name' && "Como gostaria de ser chamada?"}
                    </p>
                </div>

                <div className="bg-card p-8 rounded-[32px] shadow-sm border border-border space-y-6">

                    {/* PASSO 1: TELEFONE */}
                    {step === 'phone' && (
                        <div className="relative animate-in fade-in duration-500">
                            <Smartphone className="absolute left-4 top-3.5 w-5 h-5 text-graphite/40" />
                            <Input
                                type="tel"
                                placeholder="(00) 00000-0000"
                                className="pl-12 py-6 border-input focus:border-primary rounded-xl"
                                value={phone}
                                onChange={handlePhoneChange}
                                disabled={loading}
                            />
                        </div>
                    )}

                    {/* PASSO 2: CÓDIGO OTP */}
                    {step === 'otp' && (
                        <div className="relative animate-in zoom-in-95 duration-300">
                            <Hash className="absolute left-4 top-3.5 w-5 h-5 text-graphite/40" />
                            <Input
                                type="text"
                                maxLength={6}
                                placeholder="000000"
                                className="pl-12 py-6 text-center text-2xl tracking-[0.5em] font-bold border-input focus:border-primary rounded-xl"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                disabled={loading}
                            />
                        </div>
                    )}

                    {/* PASSO 3: NOME (NEW CLIENT) */}
                    {step === 'name' && (
                        <div className="relative animate-in slide-in-from-bottom-4 duration-300">
                            <User className="absolute left-4 top-3.5 w-5 h-5 text-graphite/40" />
                            <Input
                                type="text"
                                placeholder="Seu nome completo"
                                className="pl-12 py-6 border-input focus:border-primary rounded-xl"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={loading}
                                autoFocus
                            />
                        </div>
                    )}

                    <Button
                        onClick={() => {
                            if (step === 'phone') handleSendOtp();
                            else if (step === 'otp') handleVerifyOtp();
                            else handleUpdateName();
                        }}
                        disabled={loading || !resolvedId}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-xl text-lg font-medium shadow-lg transition-all active:scale-95 group"
                    >
                        {loading ? 'Aguarde...' : 'Continuar'}
                        {!loading && <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                    </Button>

                    {step === 'otp' && (
                        <button
                            onClick={() => setStep('phone')}
                            className="text-xs text-graphite/40 hover:text-primary transition-colors underline"
                        >
                            Mudar número de telefone
                        </button>
                    )}
                </div>

                <p className="text-xs text-graphite/40 font-sans italic">
                    Beauty sustained by grace — Seus dados estão protegidos conosco.
                </p>
            </div>
        </div>
    );
}