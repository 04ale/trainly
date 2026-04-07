import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import AuthLayout from '../components/layout/AuthLayout';
import { Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function MFAVerificationPage() {
  const [verifyCode, setVerifyCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [factorId, setFactorId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeMFA = async () => {
      try {
        const { data, error } = await supabase.auth.mfa.listFactors();
        if (error) throw error;

        const totpFactor = data.totp?.[0];
        if (!totpFactor) {
          toast.error('Nenhum fator de autenticação encontrado.');
          navigate('/sign-in');
          return;
        }

        setFactorId(totpFactor.id);
      } catch (err: any) {
        console.error('Error listing MFA factors:', err);
        toast.error('Erro ao carregar autenticação: ' + err.message);
        navigate('/sign-in');
      } finally {
        setIsInitializing(false);
      }
    };

    initializeMFA();
  }, [navigate]);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!factorId || verifyCode.length !== 6) return;

    setLoading(true);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId });
      if (challenge.error) throw challenge.error;

      const verify = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code: verifyCode,
      });

      if (verify.error) throw verify.error;

      toast.success('Autenticação confirmada!');
      const searchParams = new URLSearchParams(window.location.search);
      const redirectTo = searchParams.get('redirectTo') || '/dashboard';
      navigate(redirectTo);
    } catch (err: any) {
      console.error('MFA verification error:', err);
      toast.error('Código inválido ou expirado.');
      setVerifyCode('');
    } finally {
      setLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <AuthLayout title="Gracely" subtitle="Verificando segurança...">
        <div className="flex justify-center p-8">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Segurança Extra" subtitle="Digite o código do seu app autenticador">
      <div className="space-y-6">
        <div className="flex justify-center">
          <div className="bg-primary/10 p-4 rounded-full text-primary">
            <ShieldCheck className="w-12 h-12" />
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-center">
              <Input
                type="text"
                placeholder="000000"
                maxLength={6}
                value={verifyCode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setVerifyCode(val);
                  if (val.length === 6) {
                    // Auto-submit?
                  }
                }}
                className="rounded-xl bg-muted/30 h-14 w-40 text-center text-2xl tracking-[0.5em] font-mono focus:ring-primary/40"
                autoFocus
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading || verifyCode.length !== 6}
            className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Verificar e Entrar'}
          </Button>

          <Button
            variant="ghost"
            type="button"
            onClick={() => navigate('/sign-in')}
            className="w-full text-muted-foreground hover:text-foreground text-xs"
          >
            <ArrowLeft className="w-3 h-3 mr-2" />
            Voltar para o login
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
