import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Zap, Sparkles, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface CategorySelectionModalProps {
  isOpen: boolean;
  onSuccess: () => void;
}

export function CategorySelectionModal({ isOpen, onSuccess }: CategorySelectionModalProps) {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('');

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!category.trim()) return;
    
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({ category: category.trim() })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Perfil configurado com sucesso!');
      onSuccess();
    } catch (err: any) {
      console.error('Error saving category:', err);
      toast.error('Erro ao salvar sua especialidade. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 overflow-hidden">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-500" />
      <div className="relative bg-card rounded-[2.5rem] shadow-2xl border-2 border-primary/20 w-full max-w-lg p-8 md:p-10 space-y-8 animate-in zoom-in-95 duration-300">
        
        <div className="text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-foreground">Bem-vinda ao Gracely! ✨</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
            Para personalizar sua experiência, conte-nos qual a sua especialidade principal.
          </p>
        </div>

        <div className="space-y-4 text-left">
          <label className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wider ml-1">
            Sua Especialidade
          </label>
          <div className="relative group transition-all">
            <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/40 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Ex: Cabeleireira, Lash Designer, Nutricionista..."
              className="w-full pl-12 pr-4 py-4 bg-muted/30 border-2 border-border/40 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all font-sans placeholder:text-muted-foreground/40 shadow-inner"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
            />
          </div>
        </div>

        <Button
          size="lg"
          className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 group transition-all active:scale-95"
          disabled={!category.trim() || loading}
          onClick={handleSave}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          ) : (
            <>
              Começar Minha Jornada
              <Check className="ml-2 w-5 h-5 transition-transform group-hover:scale-125" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
