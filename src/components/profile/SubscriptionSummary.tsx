import { Sparkles, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface SubscriptionSummaryProps {
  subscriptionStatus: string | null;
  cancelAtPeriodEnd: boolean;
  isCancelling: boolean;
  isReactivating: boolean;
  onCancel: () => void;
  onReactivate: () => void;
  onPricingClick: () => void;
}

export function SubscriptionSummary({
  subscriptionStatus,
  cancelAtPeriodEnd,
  isCancelling,
  isReactivating,
  onCancel,
  onReactivate,
  onPricingClick
}: SubscriptionSummaryProps) {
  const isNoneOrCanceled = subscriptionStatus === 'none' || subscriptionStatus === 'canceled';

  if (isNoneOrCanceled) {
    return (
      <div className="bg-primary/5 border border-primary/20 p-5 md:p-6 rounded-3xl space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Sparkles className="w-5 h-5" />
          <p className="font-serif font-bold">Assinatura Necessária</p>
        </div>
        <p className="text-sm text-foreground/70 leading-relaxed">
          {subscriptionStatus === 'canceled'
            ? 'Sua assinatura expirou. Reative para continuar usando todos os recursos.'
            : 'Aproveite todos os recursos premium do Gracely com o plano Profissional.'}
        </p>
        <Button
          className="w-full rounded-xl shadow-lg shadow-primary/20 font-bold"
          onClick={onPricingClick}
        >
          Garantir Assinatura
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-muted/30 border p-5 md:p-6 rounded-3xl space-y-5">
      <div className="space-y-1.5 text-foreground/90">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <p className="font-serif font-bold text-lg">Plano Profissional Ativo</p>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {cancelAtPeriodEnd 
            ? 'Sua assinatura foi cancelada e você terá acesso até o fim do período pago.' 
            : 'Você tem acesso ilimitado a todas as ferramentas e recursos premium do Gracely!'}
        </p>
      </div>

      {subscriptionStatus === 'active' && (
        <>
          {cancelAtPeriodEnd ? (
            <div className="border border-amber-500/20 p-3 rounded-2xl flex items-center gap-3 animate-in fade-in duration-500">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <p className="text-[11px] text-amber-700 leading-snug font-medium">
                Sua assinatura foi cancelada e você terá acesso até o fim do período pago.
              </p>
            </div>
          ) : (
            <div className="border border-green-500/20 p-3 rounded-2xl flex items-center gap-3 animate-in fade-in duration-500">
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              <p className="text-[11px] text-green-700 font-bold uppercase tracking-wider">
                Sua assinatura está em dia!
              </p>
            </div>
          )}
        </>
      )}
      
      <Button
        variant={cancelAtPeriodEnd ? "default" : "outline"}
        className={`w-full rounded-xl font-bold ${!cancelAtPeriodEnd ? 'border-foreground/10 hover:bg-foreground/5' : ''}`}
        onClick={cancelAtPeriodEnd ? onReactivate : onCancel}
        disabled={isCancelling || isReactivating}
      >
        {isCancelling || isReactivating
          ? 'Processando...'
          : cancelAtPeriodEnd
            ? 'Reativar Assinatura'
            : subscriptionStatus === 'cancelling'
              ? 'Cancelamento Agendado'
              : 'Cancelar Plano'}
      </Button>
    </div>
  );
}
