import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import {
  Smartphone,
  Loader2,
  CheckCircle2,
  QrCode,
  RefreshCw,
  Unplug,
  Wifi,
  WifiOff,
  Signal
} from 'lucide-react';
import { toast } from 'sonner';

type ConnectionStatus = 'none' | 'disconnected' | 'connecting' | 'connected';

export function WhatsAppConnectionSection() {
  const [status, setStatus] = useState<ConnectionStatus>('none');
  const [phone, setPhone] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const pollRef = useRef<number | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await supabase.functions.invoke('evolution-instance-manager', {
        body: { action: 'status' }
      });

      console.log('[WA Status] Response:', res);

      if (res.error) {
        console.error('[WA Status] Error:', res.error);
        return;
      }

      const data = res.data;
      if (!data) return;

      setStatus(data.status || 'none');
      setPhone(data.phone || null);

      // Se conectou, parar o polling e limpar QR
      if (data.status === 'connected') {
        setQrCode(null);
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
      }
    } catch (err: any) {
      console.error('Status check error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [checkStatus]);

  const handleConnect = async () => {
    try {
      setActionLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Sessão expirada');

      console.log('[WA Connect] Starting...');

      const res = await supabase.functions.invoke('evolution-instance-manager', {
        body: { action: 'create' }
      });

      console.log('[WA Connect] Response:', res);

      if (res.error) {
        const errMsg = typeof res.error === 'object'
          ? (res.error?.message || JSON.stringify(res.error))
          : String(res.error);
        throw new Error(errMsg);
      }

      const data = res.data;
      if (!data) throw new Error('Resposta vazia do servidor');

      if (data.error) throw new Error(data.error);

      if (data.instance?.status === 'connected') {
        setStatus('connected');
        setPhone(data.instance.phone_connected);
        toast.success('WhatsApp já está conectado!');
        return;
      }

      setQrCode(data.qrCode || null);
      setStatus('connecting');

      toast.success('QR Code gerado! Escaneie com seu WhatsApp.');

      // Iniciar polling a cada 5 segundos para checar se conectou
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = window.setInterval(() => {
        checkStatus();
      }, 5000);

    } catch (err: any) {
      console.error('Connect error:', err);
      toast.error(err.message || 'Erro ao conectar WhatsApp');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefreshQR = async () => {
    try {
      setActionLoading(true);

      const res = await supabase.functions.invoke('evolution-instance-manager', {
        body: { action: 'qrcode' }
      });

      if (res.error) throw res.error;

      const data = res.data;
      setQrCode(data?.qrCode || null);
      if (!data?.qrCode) {
        toast.info('QR Code não disponível. A instância pode já estar conectada.');
        checkStatus();
      }
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar QR Code');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setDisconnecting(true);

      const res = await supabase.functions.invoke('evolution-instance-manager', {
        body: { action: 'disconnect' }
      });

      if (res.error) throw res.error;

      setStatus('none');
      setPhone(null);
      setQrCode(null);
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }

      toast.success('WhatsApp desconectado com sucesso.');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao desconectar');
    } finally {
      setDisconnecting(false);
    }
  };

  const formatPhone = (p: string) => {
    if (!p) return '';
    const clean = p.replace(/\D/g, '');
    if (clean.length >= 12) {
      return `+${clean.substring(0, 2)} (${clean.substring(2, 4)}) ${clean.substring(4, 9)}-${clean.substring(9)}`;
    }
    return p;
  };

  if (loading) {
    return (
      <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2 rounded-xl">
            <Smartphone className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-foreground">Conexão WhatsApp</h3>
            <p className="text-sm text-muted-foreground font-sans">Carregando...</p>
          </div>
        </div>
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card p-5 md:p-6 rounded-3xl shadow-sm border space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl">
          <Smartphone className={`w-5 h-5 ${status === 'connected' ? 'text-emerald-500' : 'text-primary'}`} />
        </div>
        <div>
          <h3 className="text-lg font-serif font-bold text-foreground">Conexão WhatsApp</h3>
          <p className="text-sm text-muted-foreground font-sans">
            Conecte seu WhatsApp para enviar mensagens automáticas pelo seu número.
          </p>
        </div>
      </div>

      {/* ===== ESTADO: CONECTADO ===== */}
      {status === 'connected' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  Conectado
                </p>
                {phone && (
                  <p className="text-xs text-muted-foreground">{formatPhone(phone)}</p>
                )}
              </div>
            </div>
            <div className="relative flex items-center justify-center">
              <span className="absolute w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping opacity-40" />
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-muted/30 border border-border/50">
            <p className="text-xs text-muted-foreground leading-relaxed">
              ✅ Suas mensagens de <strong>confirmação de agendamento</strong>, <strong>lembretes 24h</strong> e <strong>retenção de clientes</strong> serão enviadas pelo seu número pessoal.
            </p>
          </div>

          <Button
            variant="outline"
            className="w-full rounded-xl border-destructive/20 text-destructive hover:bg-destructive/5 hover:border-destructive/30 font-medium"
            onClick={handleDisconnect}
            disabled={disconnecting}
          >
            {disconnecting ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Unplug className="w-4 h-4 mr-2" />
            )}
            Desconectar WhatsApp
          </Button>
        </div>
      )}

      {/* ===== ESTADO: CONECTANDO (QR CODE) ===== */}
      {status === 'connecting' && (
        <div className="space-y-5 animate-in zoom-in-95 duration-300">
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center gap-3">
            <Signal className="w-4 h-4 text-amber-500 animate-pulse" />
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              Aguardando conexão... Escaneie o QR Code abaixo.
            </p>
          </div>

          {qrCode ? (
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-3xl border shadow-inner flex items-center justify-center">
                <img
                  src={qrCode.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`}
                  alt="QR Code WhatsApp"
                  className="w-52 h-52 block"
                />
              </div>
              <div className="text-center space-y-1.5">
                <p className="text-sm font-medium text-foreground">Escaneie com seu WhatsApp</p>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Abra o WhatsApp no celular → Menu (⋮) → Aparelhos Conectados → Conectar Aparelho
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={handleRefreshQR}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 mr-2" />
                )}
                Atualizar QR Code
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Gerando QR Code...</p>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={handleRefreshQR}
                disabled={actionLoading}
              >
                <RefreshCw className="w-3.5 h-3.5 mr-2" />
                Tentar novamente
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ===== ESTADO: DESCONECTADO / NENHUM ===== */}
      {(status === 'none' || status === 'disconnected') && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="p-4 rounded-2xl bg-muted/30 border border-border/50 flex items-center gap-3">
            <div className="bg-muted p-2 rounded-lg">
              <WifiOff className="w-5 h-5 text-muted-foreground/60" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Não conectado</p>
              <p className="text-xs text-muted-foreground">
                As mensagens serão enviadas pelo número padrão do Gracely.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed">
              💡 <strong>Recomendado:</strong> Conecte seu WhatsApp para que as mensagens automáticas (confirmações, lembretes e retenção) sejam enviadas pelo seu próprio número. Isso gera muito mais confiança para suas clientes!
            </p>
          </div>

          <Button
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 shadow-md transition-all active:scale-[0.98] group"
            onClick={handleConnect}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <QrCode className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
            )}
            Conectar meu WhatsApp
          </Button>
        </div>
      )}
    </div>
  );
}
