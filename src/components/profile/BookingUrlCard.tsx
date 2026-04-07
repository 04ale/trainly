import { useState, useEffect } from 'react';
import { Link as LinkIcon, Copy, ExternalLink, Edit2, Check, X as CloseIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabaseClient';

interface BookingUrlCardProps {
  profileId: string;
  initialSlug?: string | null;
}

export function BookingUrlCard({ profileId, initialSlug }: BookingUrlCardProps) {
  const [slug, setSlug] = useState(initialSlug || '');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSlug(initialSlug || '');
  }, [initialSlug]);

  if (!profileId) return null;

  const handleSaveSlug = async () => {
    if (slug === initialSlug) {
      setIsEditing(false);
      return;
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
    if (!cleanSlug) {
      setError('O link não pode estar vazio');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // Check if slug is already taken
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('slug', cleanSlug)
        .neq('id', profileId)
        .maybeSingle();

      if (existing) {
        setError('Este link já está em uso, tente outro');
        setSaving(false);
        return;
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ slug: cleanSlug })
        .eq('id', profileId);

      if (updateError) throw updateError;

      setIsEditing(false);
      setSlug(cleanSlug);
      toast.success('Link personalizado atualizado!');
      // Trigger a refresh if needed or just let local state handle it
      window.location.reload(); // Simple way to refresh the parent profile data
    } catch (err) {
      console.error('Error saving slug:', err);
      toast.error('Erro ao salvar o link personalizado');
    } finally {
      setSaving(false);
    }
  };

  const displaySlug = slug || profileId;
  const bookingUrl = `https://gracely.com.br/${displaySlug}/client`;

  return (
    <div className="bg-card p-5 md:p-6 rounded-3xl shadow-sm border space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <LinkIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-serif font-bold text-foreground">Link de Agendamento</h3>
            <p className="text-xs text-muted-foreground">Compartilhe com suas clientes</p>
          </div>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            title="Personalizar link"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className={`flex-1 flex items-center bg-muted/40 border rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary/20 transition-all ${
              error ? 'border-destructive' : 'border-border'
            }`}>
              <span className="text-[10px] md:text-xs font-mono text-muted-foreground whitespace-nowrap">
                gracely.com.br/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="seu-negocio"
                className="flex-1 bg-transparent border-none p-0 ml-1 text-xs font-mono focus:outline-none min-w-0"
                autoFocus
              />
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={handleSaveSlug}
                disabled={saving}
                className="flex-1 sm:flex-none p-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center min-w-[44px]"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setSlug(initialSlug || '');
                  setError(null);
                }}
                disabled={saving}
                className="flex-1 sm:flex-none p-2.5 bg-muted rounded-xl hover:bg-muted/80 transition-all flex items-center justify-center min-w-[44px]"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          {error && <p className="text-[10px] text-destructive px-1">{error}</p>}
          <p className="text-[10px] text-muted-foreground px-1">
            Recomendado: minúsculas, números e hífens.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-muted/40 border rounded-xl px-3 py-2.5">
          <span className="text-xs font-mono text-muted-foreground truncate flex-1">
            gracely.com.br/<span className="text-primary font-bold">{displaySlug}</span>
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(bookingUrl);
              toast.success('Link copiado!');
            }}
            className="shrink-0 p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            title="Copiar link"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            title="Abrir link"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
