import { useState, useEffect } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import { AlertTriangle } from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';
import { toast } from 'sonner';

// Profile Components
import { ProfileCard } from '@/components/profile/ProfileCard';
import { BookingUrlCard } from '@/components/profile/BookingUrlCard';
import { AccountDetailsForm } from '@/components/profile/AccountDetailsForm';
import { SubscriptionSummary } from '@/components/profile/SubscriptionSummary';
import { DangerZoneSection } from '@/components/profile/DangerZoneSection';
import { PaymentMethodsSection } from '@/components/profile/PaymentMethodsSection';
import { WhatsAppConnectionSection } from '@/components/profile/WhatsAppConnectionSection';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: '',
    business_name: '',
    category: '' as 'lash' | 'nail'
  });
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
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
        full_name: profileRecord?.full_name || user.user_metadata?.full_name || '',
        business_name: profileRecord?.business_name || '',
        category: (profileRecord?.category || user.user_metadata?.category || 'lash') as 'lash' | 'nail'
      });
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: editForm.full_name,
          category: editForm.category
        }
      });

      if (error) throw error;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: editForm.full_name,
          business_name: editForm.business_name,
          category: editForm.category
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setIsEditing(false);
      toast.success('Perfil atualizado!');
      await fetchProfile();
    } catch (err) {
      console.error("Error saving profile:", err);
      toast.error('Erro ao salvar o perfil.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm({
      full_name: profile?.profileData?.full_name || profile?.user_metadata?.full_name || '',
      business_name: profile?.profileData?.business_name || '',
      category: profile?.profileData?.category || profile?.user_metadata?.category || 'lash'
    });
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/sign-in");
  };

  const handleCancelPlan = async () => {
    toast('Confirmar cancelamento?', {
      description: 'Você manterá seu acesso até o final do período atual.',
      action: {
        label: 'Confirmar',
        onClick: async () => {
          setIsCancelling(true);
          try {
            const { error } = await supabase.functions.invoke('cancel-subscription');
            if (error) throw error;
            toast.success("Plano cancelado com sucesso.");
            await fetchProfile();
          } catch (error: any) {
            toast.error(error.message || "Erro ao cancelar o plano.");
          } finally {
            setIsCancelling(false);
          }
        }
      },
      cancel: { label: 'Voltar', onClick: () => { } }
    });
  };

  const handleReactivatePlan = async () => {
    setIsReactivating(true);
    try {
      const { error } = await supabase.functions.invoke('reactivate-subscription');
      if (error) throw error;
      toast.success("Assinatura reativada!");
      await fetchProfile();
    } catch (error: any) {
      toast.error(error.message || "Erro ao reativar.");
    } finally {
      setIsReactivating(false);
    }
  };

  const handleDeleteAccount = async () => {
    const status = profile?.profileData?.subscription_status;
    if (status !== 'none' && status !== 'canceled' && status !== 'cancelling') {
      toast.error('Cancele seu plano antes de excluir a conta.');
      return;
    }

    toast.error('EXCLUIR CONTA?', {
      description: 'Ação irreversível. Tem certeza?',
      action: {
        label: 'EXCLUIR',
        onClick: async () => {
          setIsDeletingAccount(true);
          try {
            const { error } = await supabase.functions.invoke('delete-account');
            if (error) throw error;
            toast.success('Conta excluída.');
            await supabase.auth.signOut();
            navigate('/');
          } catch (err: any) {
            console.error('Delete account error:', err);
            toast.error('Erro inesperado: ' + err.message);
          } finally {
            setIsDeletingAccount(false);
          }
        }
      },
      cancel: { label: 'Cancelar', onClick: () => { } }
    });
  };

  if (loading) {
    return (
      <AppLayout>
        <ProfileSkeleton />
      </AppLayout>
    );
  }

  const profileData = profile?.profileData;
  const category = profileData?.category || profile?.user_metadata?.category;
  const fullName = profileData?.full_name || profile?.user_metadata?.full_name || 'Profissional';
  const subscriptionStatus = profileData?.subscription_status;
  const cancelAtPeriodEnd = profileData?.cancel_at_period_end;

  return (
    <AppLayout>
      <div className="mx-auto px-4 py-6 md:py-8 space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">Seu Perfil</h1>
            <p className="text-xs md:text-sm text-muted-foreground font-sans">Gerencie suas informações básicas de apresentação e segurança da conta.</p>
          </div>
        </div>

        {!profileData?.slug && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="bg-amber-500/20 p-2 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-400">Personalize seu Link de Agendamento</h3>
              <p className="text-xs text-amber-700 dark:text-amber-500/80 mt-1">
                Você ainda não criou um link amigável para suas clientes. Ter um link como <strong>gracely.com.br/seu-nome</strong> passa muito mais profissionalismo!
              </p>
              <p className="text-[10px] text-amber-600/70 mt-2 font-medium">Use o cartão de "Link de Agendamento" abaixo para definir o seu.</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="space-y-6">
            <ProfileCard
              fullName={fullName}
              category={category}
              avatarUrl={profileData?.avatar_url}
              businessName={isEditing ? editForm.business_name : profileData?.business_name}
              isEditing={isEditing}
              editFormName={editForm.full_name}
              onLogout={handleLogout}
              onUpdate={fetchProfile}
            />

            <SubscriptionSummary
              subscriptionStatus={subscriptionStatus}
              cancelAtPeriodEnd={cancelAtPeriodEnd}
              isCancelling={isCancelling}
              isReactivating={isReactivating}
              onCancel={handleCancelPlan}
              onReactivate={handleReactivatePlan}
              onPricingClick={() => navigate('/pricing')}
            />

            <WhatsAppConnectionSection />

            <BookingUrlCard profileId={profile?.id} initialSlug={profileData?.slug} />

          </div>

          <div className="space-y-6">
            <AccountDetailsForm
              isEditing={isEditing}
              setIsEditing={setIsEditing}
              editForm={editForm as any}
              setEditForm={setEditForm as any}
              saving={saving}
              onSave={handleSave}
              onCancel={handleCancel}
              email={profile?.email || ''}
            />

            <PaymentMethodsSection />

            <DangerZoneSection
              isDeletingAccount={isDeletingAccount}
              onDeleteAccount={handleDeleteAccount}
            />


          </div>
        </div>
      </div>
    </AppLayout>
  );
}
