import { Shield, X, Check, Loader2, Fingerprint, ShieldCheck, QrCode } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SecuritySectionProps {
  isChangingPassword: boolean;
  setIsChangingPassword: (val: boolean) => void;
  passwordForm: any;
  setPasswordForm: (val: any) => void;
  savingPassword: boolean;
  onChangePassword: () => void;
  mfaFactors: any[];
  isEnrollingMFA: boolean;
  setIsEnrollingMFA: (val: boolean) => void;
  mfaEnrollData: any;
  setMfaEnrollData: (val: any) => void;
  mfaVerifyCode: string;
  setMfaVerifyCode: (val: string) => void;
  isVerifyingMFA: boolean;
  onEnrollMFA: () => void;
  onVerifyMFA: () => void;
  onUnenrollMFA: (id: string) => void;
}

export function SecuritySection({
  isChangingPassword,
  setIsChangingPassword,
  passwordForm,
  setPasswordForm,
  savingPassword,
  onChangePassword,
  mfaFactors,
  isEnrollingMFA,
  setIsEnrollingMFA,
  mfaEnrollData,
  setMfaEnrollData,
  mfaVerifyCode,
  setMfaVerifyCode,
  isVerifyingMFA,
  onEnrollMFA,
  onVerifyMFA,
  onUnenrollMFA
}: SecuritySectionProps) {
  return (
    <div className={`space-y-6`}>
      <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-4">
        <h3 className="text-lg font-serif font-bold text-foreground">Privacidade e Segurança</h3>
        <p className="text-sm text-muted-foreground font-sans">
          Gerencie sua senha e opções de segurança da sua conta Gracely.
        </p>
        {!isChangingPassword ? (
          <Button variant="outline" className="rounded-xl" onClick={() => setIsChangingPassword(true)}>
            <Shield className="w-4 h-4 mr-2" />
            Alterar Senha
          </Button>
        ) : (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nova Senha</label>
              <Input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p: any) => ({ ...p, newPassword: e.target.value }))}
                className="rounded-xl bg-muted/30 h-11"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Confirmar Nova Senha</label>
              <Input
                type="password"
                placeholder="Repita a senha"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((p: any) => ({ ...p, confirmPassword: e.target.value }))}
                className="rounded-xl bg-muted/30 h-11"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                className="rounded-xl flex-1"
                onClick={() => { setIsChangingPassword(false); setPasswordForm({ newPassword: '', confirmPassword: '' }); }}
                disabled={savingPassword}
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button
                className="rounded-xl flex-1"
                onClick={onChangePassword}
                disabled={savingPassword}
              >
                {savingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Salvar Senha
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <Fingerprint className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-foreground">Segurança Extra (2FA)</h3>
            <p className="text-sm text-muted-foreground font-sans">Proteja sua conta com autenticação em duas etapas.</p>
          </div>
        </div>

        {mfaFactors.length > 0 ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-green-500/5 border border-green-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-500/10 p-2 rounded-lg text-green-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">2FA Ativado</p>
                  <p className="text-xs text-muted-foreground">Sua conta está mais segura.</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-destructive hover:bg-destructive/5"
                onClick={() => onUnenrollMFA(mfaFactors[0].id)}
              >
                Desativar
              </Button>
            </div>
          </div>
        ) : isEnrollingMFA && mfaEnrollData ? (
          <div className="space-y-6 animate-in zoom-in-95 duration-300">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-3xl border shadow-inner flex items-center justify-center aspect-square">
                <img
                  src={mfaEnrollData.qrCode}
                  alt="Autenticação 2FA"
                  className="w-48 h-48 block"
                />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm font-medium text-foreground">Escaneie o QR Code</p>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Use o Google Authenticator ou similar para escanear e digite o código de 6 dígitos abaixo.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-center">
                <Input
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  value={mfaVerifyCode}
                  onChange={(e) => setMfaVerifyCode(e.target.value.replace(/\D/g, ''))}
                  className="rounded-xl bg-muted/30 h-12 w-32 text-center text-xl tracking-[0.5em] font-mono"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="rounded-xl flex-1"
                  onClick={() => {
                    setIsEnrollingMFA(false);
                    setMfaEnrollData(null);
                    setMfaVerifyCode('');
                  }}
                  disabled={isVerifyingMFA}
                >
                  Cancelar
                </Button>
                <Button
                  className="rounded-xl flex-1"
                  onClick={onVerifyMFA}
                  disabled={isVerifyingMFA || mfaVerifyCode.length !== 6}
                >
                  {isVerifyingMFA ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                  Ativar 2FA
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              A autenticação em duas etapas adiciona uma camada de segurança. Ao entrar, você precisará fornecer um código do seu aplicativo autenticador.
            </p>
            <Button
              variant="outline"
              className="w-full rounded-xl border-primary/20 hover:bg-primary/5 text-primary font-bold"
              onClick={onEnrollMFA}
              disabled={isVerifyingMFA}
            >
              {isVerifyingMFA ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <QrCode className="w-4 h-4 mr-2" />}
              Configurar 2FA (App Autenticador)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
