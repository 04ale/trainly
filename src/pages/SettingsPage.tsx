import { useState, useEffect } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SettingsSkeleton } from '@/components/profile/SettingsSkeleton';
import { toast } from 'sonner';

// Settings Components
import { WorkingHoursSection } from '@/components/profile/WorkingHoursSection';
import { MessageTemplatesSection } from '@/components/profile/MessageTemplatesSection';
import { AnamnesisQuestionsSection } from '@/components/profile/AnamnesisQuestionsSection';
import { BookingRulesSection } from '@/components/profile/BookingRulesSection';
import { SecuritySection } from '@/components/profile/SecuritySection';

type TimeSlot = { start: string, end: string };
type DaySchedule = { isActive: boolean, timeSlots: TimeSlot[] };
type WorkingHours = Record<string, DaySchedule>;

const DEFAULT_WORKING_HOURS: WorkingHours = {
  monday: { isActive: true, timeSlots: [{ start: "09:00", end: "18:00" }] },
  tuesday: { isActive: true, timeSlots: [{ start: "09:00", end: "18:00" }] },
  wednesday: { isActive: true, timeSlots: [{ start: "09:00", end: "18:00" }] },
  thursday: { isActive: true, timeSlots: [{ start: "09:00", end: "18:00" }] },
  friday: { isActive: true, timeSlots: [{ start: "09:00", end: "18:00" }] },
  saturday: { isActive: false, timeSlots: [] },
  sunday: { isActive: false, timeSlots: [] }
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    working_hours: DEFAULT_WORKING_HOURS,
    booking_confirmation_template: '',
    appointment_reminder_template: '',
    retention_reminder_template: '',
    anamnesis_questions: [] as any[],
    cancellation_window_hours: 8,
    retention_days: 21
  });

  // Security State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);
  const [mfaFactors, setMfaFactors] = useState<any[]>([]);
  const [isEnrollingMFA, setIsEnrollingMFA] = useState(false);
  const [mfaEnrollData, setMfaEnrollData] = useState<{ id: string; qrCode: string } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState('');
  const [isVerifyingMFA, setIsVerifyingMFA] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    fetchMFAFactors();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/sign-in');
        return;
      }

      const { data: profileRecord } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setProfile({
        ...user,
        profileData: profileRecord
      });

      setEditForm({
        working_hours: profileRecord?.working_hours || DEFAULT_WORKING_HOURS,
        booking_confirmation_template: profileRecord?.booking_confirmation_template || '',
        appointment_reminder_template: profileRecord?.appointment_reminder_template || '',
        retention_reminder_template: profileRecord?.retention_reminder_template || '',
        anamnesis_questions: profileRecord?.anamnesis_questions || [],
        cancellation_window_hours: profileRecord?.cancellation_window_hours ?? 8,
        retention_days: profileRecord?.retention_days ?? 30
      });
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMFAFactors = async () => {
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      setMfaFactors([...(data?.totp || []), ...(data?.phone || [])]);
    } catch (err) {
      console.error("Error fetching MFA factors:", err);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          working_hours: editForm.working_hours,
          booking_confirmation_template: editForm.booking_confirmation_template,
          appointment_reminder_template: editForm.appointment_reminder_template,
          retention_reminder_template: editForm.retention_reminder_template,
          anamnesis_questions: editForm.anamnesis_questions,
          cancellation_window_hours: editForm.cancellation_window_hours,
          retention_days: editForm.retention_days
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setIsEditing(false);
      toast.success('Configurações atualizadas com sucesso!');
      await fetchProfile();
    } catch (err) {
      console.error("Error saving settings:", err);
      toast.error('Erro ao salvar as configurações.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm({
      working_hours: profile?.profileData?.working_hours || DEFAULT_WORKING_HOURS,
      booking_confirmation_template: profile?.profileData?.booking_confirmation_template || '',
      appointment_reminder_template: profile?.profileData?.appointment_reminder_template || '',
      retention_reminder_template: profile?.profileData?.retention_reminder_template || '',
      anamnesis_questions: profile?.profileData?.anamnesis_questions || [],
      cancellation_window_hours: profile?.profileData?.cancellation_window_hours ?? 8,
      retention_days: profile?.profileData?.retention_days ?? 30
    });
    setIsEditing(false);
  };

  // Security Handlers
  const handleEnrollMFA = async () => {
    try {
      setIsVerifyingMFA(true);
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
      if (error) throw error;
      setMfaEnrollData({ id: data.id, qrCode: data.totp.qr_code });
      setIsEnrollingMFA(true);
    } catch (err: any) {
      toast.error('Erro ao iniciar 2FA: ' + err.message);
    } finally {
      setIsVerifyingMFA(false);
    }
  };

  const handleVerifyMFA = async () => {
    if (!mfaEnrollData || !mfaVerifyCode) return;
    try {
      setIsVerifyingMFA(true);
      const challenge = await supabase.auth.mfa.challenge({ factorId: mfaEnrollData.id });
      if (challenge.error) throw challenge.error;
      const verify = await supabase.auth.mfa.verify({
        factorId: mfaEnrollData.id,
        challengeId: challenge.data.id,
        code: mfaVerifyCode,
      });
      if (verify.error) throw verify.error;
      toast.success('2FA ativado!');
      setIsEnrollingMFA(false);
      setMfaEnrollData(null);
      setMfaVerifyCode('');
      fetchMFAFactors();
    } catch (err: any) {
      toast.error('Erro ao verificar código: ' + err.message);
    } finally {
      setIsVerifyingMFA(false);
    }
  };

  const handleUnenrollMFA = async (factorId: string) => {
    toast.error('DESATIVAR 2FA?', {
      action: {
        label: 'Desativar',
        onClick: async () => {
          try {
            const { error } = await supabase.auth.mfa.unenroll({ factorId });
            if (error) throw error;
            toast.success('2FA desativado.');
            fetchMFAFactors();
          } catch (err: any) {
            toast.error('Erro ao desativar: ' + err.message);
          }
        }
      },
      cancel: { label: 'Voltar', onClick: () => { } }
    });
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword.length < 6) {
      toast.error('Mínimo 6 caracteres.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Senhas não coincidem.');
      return;
    }
    try {
      setSavingPassword(true);
      const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalError) throw aalError;
      if (aalData.nextLevel === 'aal2' && aalData.currentLevel !== 'aal2') {
        toast.error('Verificação 2FA necessária. Saia e entre novamente.');
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: passwordForm.newPassword });
      if (error) throw error;
      toast.success('Senha alterada!');
      setPasswordForm({ newPassword: '', confirmPassword: '' });
      setIsChangingPassword(false);
    } catch (err: any) {
      toast.error('Erro ao alterar senha: ' + err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <SettingsSkeleton />
      </AppLayout>
    );
  }

  const profileData = profile?.profileData;

  return (
    <AppLayout>
      <div className="mx-auto px-4 py-6 md:py-8 space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">Configurações</h1>
            <p className="text-xs md:text-sm text-muted-foreground font-sans">Ajuste o funcionamento do seu negócio e regras de agendamento.</p>
          </div>
          {isEditing ? (
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={handleCancel} disabled={saving} className="rounded-xl w-full sm:w-auto">
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-primary hover:bg-primary/90 w-full sm:w-auto">
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Salvar Configurações
              </Button>
            </div>
          ) : (
            <Button className="rounded-xl px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto" onClick={() => setIsEditing(true)}>
              Editar Configurações
            </Button>
          )}
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <WorkingHoursSection
            isEditing={isEditing}
            editForm={editForm}
            setEditForm={setEditForm}
            className="h-full"
          />

          <MessageTemplatesSection
            isEditing={isEditing}
            editForm={editForm}
            setEditForm={setEditForm}
            profileData={profileData}
            className="h-full"
          />

          <div className='space-y-6'>
            <BookingRulesSection
              isEditing={isEditing}
              editForm={editForm}
              setEditForm={setEditForm}
            />
            <SecuritySection
              isChangingPassword={isChangingPassword}
              setIsChangingPassword={setIsChangingPassword}
              passwordForm={passwordForm}
              setPasswordForm={setPasswordForm}
              savingPassword={savingPassword}
              onChangePassword={handleChangePassword}
              mfaFactors={mfaFactors}
              isEnrollingMFA={isEnrollingMFA}
              setIsEnrollingMFA={setIsEnrollingMFA}
              mfaEnrollData={mfaEnrollData}
              setMfaEnrollData={setMfaEnrollData}
              mfaVerifyCode={mfaVerifyCode}
              setMfaVerifyCode={setMfaVerifyCode}
              isVerifyingMFA={isVerifyingMFA}
              onEnrollMFA={handleEnrollMFA}
              onVerifyMFA={handleVerifyMFA}
              onUnenrollMFA={handleUnenrollMFA}
            />
          </div>

          <AnamnesisQuestionsSection
            isEditing={isEditing}
            editForm={editForm}
            setEditForm={setEditForm}
            profileData={profileData}
          />


        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 border-t pt-6">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={handleCancel} disabled={saving} className="rounded-xl w-full sm:w-auto order-2 sm:order-1">
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Salvar Configurações
              </Button>
            </>
          ) : (
            <Button className="rounded-xl px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto" onClick={() => setIsEditing(true)}>
              Editar Configurações
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
