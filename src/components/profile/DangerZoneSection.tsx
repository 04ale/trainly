import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface DangerZoneSectionProps {
  isDeletingAccount: boolean;
  onDeleteAccount: () => void;
}

export function DangerZoneSection({ isDeletingAccount, onDeleteAccount }: DangerZoneSectionProps) {
  return (
    <div className="bg-destructive/5 border border-destructive/10 p-6 md:p-8 rounded-3xl space-y-6 mt-8 animate-in fade-in duration-1000">
      <div className="flex items-center gap-3">
        <div className="bg-destructive/10 p-2 rounded-xl text-destructive group-hover:bg-destructive/20 transition-colors">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-destructive uppercase tracking-widest">Zona de Perigo</h3>
          <p className="text-[10px] text-destructive/70 font-sans uppercase tracking-tight">Obrigatório cuidado: ações permanentes e irreversíveis.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <h4 className="text-xl font-serif font-bold text-foreground">Excluir Conta Permanentemente</h4>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
            Ao excluir sua conta, removeremos todos os seus dados, clientes e histórico. 
            Esta ação não pode ser desfeita.
          </p>
        </div>
        
        <Button
          variant="destructive"
          className="rounded-xl w-full sm:w-auto font-bold h-12 px-8 shadow-sm hover:shadow-destructive/20 transition-all border-none bg-destructive hover:bg-destructive/90 text-white"
          onClick={onDeleteAccount}
          disabled={isDeletingAccount}
        >
          {isDeletingAccount ? (
            <Loader2 className="w-4 h-4 animate-spin mr-3" />
          ) : (
            <Trash2 className="w-4 h-4 mr-3" />
          )}
          {isDeletingAccount ? 'Excluindo tudo...' : 'Excluir Minha Conta Gracely'}
        </Button>
      </div>
    </div>
  );
}
