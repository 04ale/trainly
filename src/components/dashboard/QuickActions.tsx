import { useState } from 'react';
import { Plus, UserPlus } from 'lucide-react';
import { AppointmentModal } from '@/components/calendar/AppointmentModal';
import { AddClientModal } from '@/components/clients/AddClientModal';

interface QuickActionsProps {
  onRefresh?: () => void;
}

export function QuickActions({ onRefresh }: QuickActionsProps) {
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [isClientOpen, setIsClientOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap gap-4 items-center">
        <button 
          onClick={() => setIsAppointmentOpen(true)}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/20 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          Novo Agendamento
        </button>
        
        <button 
          onClick={() => setIsClientOpen(true)}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-card border border-foreground/5 text-foreground rounded-2xl font-bold text-sm hover:bg-muted transition-all active:scale-95 shadow-sm group"
        >
          <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
          Novo Cliente
        </button>

        <div className="hidden lg:block h-8 w-px bg-foreground/10 mx-2" />
        
        <p className="hidden lg:block text-xs text-muted-foreground font-medium">
          Atalhos rápidos para agilizar seu dia.
        </p>
      </div>

      <AppointmentModal 
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
        onSuccess={() => {
          setIsAppointmentOpen(false);
          onRefresh?.();
        }}
      />

      <AddClientModal 
        isOpen={isClientOpen}
        onClose={() => setIsClientOpen(false)}
        onSuccess={() => {
          setIsClientOpen(false);
          onRefresh?.();
        }}
      />
    </>
  );
}
