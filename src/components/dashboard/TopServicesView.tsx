import { Trophy } from 'lucide-react';

interface TopService {
  name: string;
  count: number;
  total: number;
}

interface TopServicesViewProps {
  services: TopService[];
}

export function TopServicesView({ services }: TopServicesViewProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-serif text-foreground font-bold">Serviços Populares</h3>
        <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
          <Trophy className="w-4 h-4 text-amber-500" />
        </div>
      </div>

      <div className="bg-card p-6 rounded-3xl border border-foreground/5 shadow-sm space-y-6 hover:shadow-md transition-all">
        {services.length > 0 ? (
          <div className="space-y-5">
            {services.map((service, i) => {
              const percentage = service.total > 0 ? (service.count / service.total) * 100 : 0;
              return (
                <div key={i} className="group">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {service.name}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">
                      {service.count} <span className="text-[10px] font-normal lowercase">atendimentos</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground text-sm italic">
            Sem dados de serviços este mês.
          </div>
        )}

        <div className="pt-2 border-t border-foreground/5">
          <p className="text-[10px] text-muted-foreground/60 text-center uppercase tracking-widest font-bold">
            Baseado nos atendimentos concluídos
          </p>
        </div>
      </div>
    </section>
  );
}
