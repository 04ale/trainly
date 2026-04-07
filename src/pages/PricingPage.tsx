import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Loader2, Sparkles, Zap, Shield, ChevronRight, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/layout/AppLayout';
import { toast } from 'sonner';

const FEATURES = [
  "Gestão de Agenda Ilimitada",
  "Cadastro de Clientes e Prontuários",
  "Lembretes Automáticos via WhatsApp",
  "Controle Financeiro Completo",
  "Suporte Premium 24/7",
  "30 dias de teste grátis"
];

export default function PricingPage() {
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubscriptionStatus();
  }, []);

  const fetchSubscriptionStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_status')
        .eq('id', user.id)
        .single();

      if (profile) {
        setSubscriptionStatus(profile.subscription_status);
      }
    } catch (err) {
      console.error("Error fetching subscription status:", err);
    }
  };

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        navigate('/sign-in');
        return;
      }

      const priceId = import.meta.env.VITE_STRIPE_PRICE_ID_STANDARD;
      console.log(priceId);
      // Chama a Edge Function para criar a sessão do Checkout
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId: priceId, // TODO: Usar ID real de produção/teste do Stripe
          email: user.email,
          userId: user.id
        }
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Error creating checkout session:", err);
      toast.error("Erro ao iniciar assinatura. Verifique se a Edge Function está configurada corretamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto py-12 px-4 space-y-12 animate-in fade-in duration-700">
        {subscriptionStatus === 'none' && (
          <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-[2rem] flex items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-amber-700">Ação Necessária</h3>
                <p className="text-sm text-amber-700/80 leading-relaxed max-w-xl">
                  Seu período de teste ainda não foi ativado. Para liberar o acesso completo ao sistema, escolha o plano profissional abaixo. Você terá <strong>30 dias grátis</strong> antes de qualquer cobrança.
                </p>
              </div>
            </div>
            <Zap className="w-12 h-12 text-amber-500/20 hidden md:block" />
          </div>
        )}

        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest border border-primary/20">
            <Sparkles className="w-3 h-3" />
            Planos & Preços
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
            Escolha o plano ideal para sua carreira
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
            Comece hoje mesmo a transformar sua gestão. Experimente o Gracely grátis por 30 dias.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Main Plan Card */}
          <div className="bg-card rounded-[2.5rem] border-2 border-primary shadow-2xl p-8 md:p-10 space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Zap className="w-24 h-24 text-primary fill-primary" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold text-foreground">Plano Profissional</h2>
              <p className="text-muted-foreground text-sm">Tudo o que você precisa para decolar.</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-serif font-bold text-foreground">R$89,90</span>
                <span className="text-muted-foreground mr-1">/mês</span>
              </div>
              
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 space-y-2 group-hover:bg-primary/10 transition-colors">
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Oferta de Lançamento</span>
                </div>
                <p className="text-sm text-foreground/80 leading-snug">
                  As 20 primeiras usam o cupom <span className="font-bold text-primary underline">FUNDADORA</span> e pagam apenas <span className="font-bold text-foreground">R$49,90</span> para sempre!
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {FEATURES.map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground/80">{feature}</span>
                </div>
              ))}
            </div>

            <Button
              className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform"
              onClick={handleSubscribe}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Processando...
                </>
              ) : (
                <>
                  Assinar Agora
                  <ChevronRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Cancelamento fácil a qualquer momento. Sem fidelidade.
            </p>
          </div>

          {/* Benefits Info */}
          <div className="space-y-8 p-4">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-card border flex items-center justify-center shrink-0 shadow-sm">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-foreground">Segurança Total</h3>
                <p className="text-sm text-muted-foreground">Suas informações e de suas clientes estão protegidas com criptografia de ponta.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-card border flex items-center justify-center shrink-0 shadow-sm">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-foreground">Agilidade na Gestão</h3>
                <p className="text-sm text-muted-foreground">Esqueça os papéis e as planilhas. Tenha tudo na palma da sua mão em segundos.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-card border flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-foreground">Suporte Especializado</h3>
                <p className="text-sm text-muted-foreground">Conte com nosso time para tirar dúvidas e ajudar você a crescer sua carreira.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
