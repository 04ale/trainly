import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import AuthLayout from '../components/layout/AuthLayout';
import { Loader2, Lock } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { toast } from 'sonner';

function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const [requiresMfa, setRequiresMfa] = useState(false);

  useEffect(() => {
    // Supabase client should automatically extract the token/session from URL hash (if PKCE is disabled) 
    // or URL query params (if PKCE is enabled).
    // Let's just ensure we subscribe to auth state changes just in case.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        // User has clicked the recovery link and is authenticated to change password
        // The form below will be used by the user to submit the new password.
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRequiresMfa(false);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      toast.success('Senha atualizada com sucesso!');
      navigate('/dashboard');
    } catch (err: any) {
      if (err.message && err.message.includes('AAL2')) {
        setError('O recurso de Autenticação em Duas Etapas (MFA) está ativado em sua conta. Você precisa verificar sua identidade com o aplicativo autenticador antes de mudar a senha.');
        setRequiresMfa(true);
      } else {
        setError(err.message || 'Erro ao redefinir a senha.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Gracely" subtitle="A beleza sustentada pela graça">
      <Helmet>
        <title>Redefinir Senha | Gracely</title>
        <meta name="description" content="Redefina sua senha do Gracely." />
      </Helmet>

      <form onSubmit={handleUpdatePassword} className="space-y-4">
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold mb-2">Redefinir Senha</h2>
          <p className="text-sm text-muted-foreground">
            Crie uma nova senha para sua conta Gracely.
          </p>
        </div>

        {error && (
          <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20 flex flex-col gap-3">
            <p>{error}</p>
            {requiresMfa && (
              <button
                type="button"
                onClick={() => navigate('/mfa-verify?redirectTo=/reset-password')}
                className="w-full py-2 bg-destructive/20 hover:bg-destructive/30 text-destructive-foreground font-medium rounded-md text-xs transition-colors"
              >
                Validar Autenticador (2FA)
              </button>
            )}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground ml-1">Nova Senha</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
            <input
              type="password"
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-sans"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <p className="text-[10px] text-muted-foreground ml-1">A senha deve ter pelo menos 6 caracteres.</p>
        </div>

        <button
          type="submit"
          disabled={loading || !password || password.length < 6}
          className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 mt-4 disabled:opacity-70 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar Nova Senha'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPasswordPage;
