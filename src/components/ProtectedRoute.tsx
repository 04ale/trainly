import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

// Cache para evitar o spinner em navegações internas e refreshes
const getCachedSession = () => {
  try {
    const s = sessionStorage.getItem('gracely_session');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
};

const getCachedStatus = () => sessionStorage.getItem('gracely_status');

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(!getCachedSession());
  const [authenticated, setAuthenticated] = useState(!!getCachedSession());
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          sessionStorage.removeItem('gracely_session');
          sessionStorage.removeItem('gracely_status');
          navigate('/sign-in');
          setLoading(false);
          return;
        }

        sessionStorage.setItem('gracely_session', JSON.stringify({ active: true }));
        
        const cachedStatus = getCachedStatus();
        // Se já temos o status em cache e não é 'none', podemos liberar o loading antes
        if (cachedStatus && cachedStatus !== 'none') {
          setAuthenticated(true);
          setLoading(false);
        }

        // Verifica o status da assinatura (em background)
        const { data: profile } = await supabase
          .from('profiles')
          .select('subscription_status')
          .eq('id', session.user.id)
          .single();

        const status = profile?.subscription_status || 'none';
        sessionStorage.setItem('gracely_status', status);

        // Se não tiver assinatura e não estiver na página de preços, redireciona
        if (status === 'none' && location.pathname !== '/pricing' && location.pathname !== '/profile') {
          navigate('/pricing');
        } else {
          setAuthenticated(true);
        }
      } catch (err) {
        console.error("Error in ProtectedRoute:", err);
        navigate('/sign-in');
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        setAuthenticated(false);
        navigate('/sign-in');
      } else {
        // No caso de mudança de estado, rodamos checkSession novamente para garantir o status mais atual
        checkSession();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return authenticated ? <>{children}</> : null;
}

export default ProtectedRoute;