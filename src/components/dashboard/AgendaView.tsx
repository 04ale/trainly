import { CheckCircle2 } from 'lucide-react';

interface AgendaItem {
  time: string;
  client: string;
  service: string;
  status: string;
}

interface AgendaViewProps {
  agenda: AgendaItem[];
}

export function AgendaView({ agenda }: AgendaViewProps) {
  return (
    <section className="lg:col-span-2 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-serif text-foreground font-bold">Sua Agenda de Hoje</h3>
      </div>

      <div className="bg-card rounded-3xl shadow-sm border border-foreground/5 overflow-hidden">
        <div className="divide-y">
          {agenda.length > 0 ? agenda.map((item, i) => (
            <div key={i} className="p-4 hover:bg-muted/50 transition-colors flex items-center gap-4">
              <div className="text-sm font-semibold text-muted-foreground/40 w-12">{item.time}</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{item.client}</p>
                <p className="text-xs text-muted-foreground/60">{item.service}</p>
              </div>
              <div>
                {item.status === 'concluído' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500/50" />
                ) : (
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.status === 'confirmado' ? 'bg-primary/10 text-primary' : 'bg-orange-500/10 text-orange-500'
                    }`}>
                    {item.status}
                  </div>
                )}
              </div>
            </div>
          )) : (
            <div className="p-10 text-center text-muted-foreground italic text-sm">
              Nenhum agendamento para hoje. Aproveite para organizar sua mesa! ✨
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
