import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import AuthLayout from '../components/layout/AuthLayout';
import { Loader2, Mail, ArrowLeft } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://gracely.com.br/reset-password',
      });

      if (error) throw error;
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar e-mail de recuperação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Gracely" subtitle="A beleza sustentada pela graça">
      <Helmet>
        <title>Recuperar Senha | Gracely</title>
        <meta name="description" content="Recupere sua senha do Gracely." />
      </Helmet>

      {success ? (
        <div className="space-y-6 text-center py-4">
          <div className="p-5 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-500/20">
            <h3 className="font-semibold text-sm mb-2">E-mail enviado!</h3>
            <p className="text-xs opacity-90 leading-relaxed">
              Enviamos um link para redefinir sua senha. Verifique sua caixa de entrada e também a pasta de spam.
            </p>
          </div>
          <Link to="/sign-in" className="inline-flex items-center gap-2 text-sm text-primary hover:underline font-medium">
            <ArrowLeft className="w-4 h-4" />
            Voltar para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold mb-2">Esqueceu sua senha?</h2>
            <p className="text-sm text-muted-foreground">
              Digite seu e-mail e enviaremos um link para você redefinir sua senha.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground ml-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
              <input
                type="email"
                placeholder="seu@email.com"
                className="w-full pl-10 pr-4 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-sans"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !email}
            className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 mt-4 disabled:opacity-70 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar link de recuperação'}
          </button>

          <div className="text-center pt-4">
            <Link to="/sign-in" className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center justify-center gap-1 transition-colors">
              <ArrowLeft className="w-3 h-3" /> Voltar para o login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
