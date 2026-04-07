import { useState, useEffect } from 'react';
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from '@/lib/supabaseClient';
import { Button } from "@/components/ui/button";
import { Plus, Clock, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { AddServiceModal } from '@/components/services/AddServiceModal';
import { ServicesSkeleton } from '@/components/services/ServicesSkeleton';
import { toast } from 'sonner';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);

  const openAddModal = () => {
    setServiceToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (service: Service) => {
    setServiceToEdit(service);
    setIsModalOpen(true);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('professional_id', user.id)
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setServices(data || []);
    } catch (err) {
      console.error("Error fetching services:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = (serviceId: string) => {
    toast.error('Excluir este serviço?', {
      description: 'Esta ação removerá o serviço e pode afetar agendamentos vinculados. Tem certeza?',
      action: {
        label: 'Excluir',
        onClick: async () => {
          try {
            const { error } = await supabase
              .from('services')
              .update({ is_active: false })
              .eq('id', serviceId);

            if (error) throw error;
            toast.success('Serviço removido do seu cardápio!');
            fetchServices();
          } catch (err: any) {
            console.error('Error deleting service:', err);
            toast.error('Erro ao excluir serviço.');
          }
        }
      },
      cancel: { label: 'Cancelar', onClick: () => {} }
    });
  };

  if (loading) {
    return (
      <AppLayout>
        <ServicesSkeleton />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Seus Serviços</h1>
            <p className="text-sm text-muted-foreground font-sans">Personalize seu cardápio de procedimentos e preços.</p>
          </div>
          <Button
            onClick={openAddModal}
            className="bg-primary text-white hover:bg-primary/90 rounded-xl py-3 px-4 h-auto shadow-sm transition-all active:scale-95 font-medium flex gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Serviço
          </Button>
        </div>

        {services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="group relative bg-card p-6 rounded-3xl shadow-sm border hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 overflow-hidden"
              >
                  <div className="absolute top-0 right-0 p-4 transition-opacity opacity-0 group-hover:opacity-100 flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                      onClick={() => openEditModal(service)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/5 hover:text-destructive transition-colors"
                      onClick={() => handleDeleteService(service.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                    <Sparkles className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="text-lg font-serif font-bold text-foreground mb-1">{service.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 h-10 font-sans">
                      {service.description || "Nenhuma descrição informada."}
                    </p>
                  </div>

                  <div className="pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium">{service.duration_minutes} min</span>
                    </div>
                    <div className="text-xl font-bold text-primary">
                      R$ {service.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card/50 border-2 border-dashed border-border rounded-3xl p-20 text-center animate-in zoom-in-95 duration-500">
            <div className="max-w-xs mx-auto space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-serif font-bold text-foreground">Comece agora!</h2>
              <p className="text-sm text-muted-foreground font-sans">
                Você ainda não cadastrou nenhum serviço. Adicione seu primeiro procedimento para começar a agendar.
              </p>
              <Button
                onClick={openAddModal}
                variant="outline"
                className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 mt-4"
              >
                Cadastrar agora
              </Button>
            </div>
          </div>
        )}
      </div>

      <AddServiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchServices}
        service={serviceToEdit}
      />
    </AppLayout>
  );
}
