import { Clock, MessageSquare } from 'lucide-react';

interface ReturnItem {
  name: string;
  phone?: string;
  days: string;
  service: string;
  status: string;
}

interface RetentionViewProps {
  nextReturns: ReturnItem[];
}

export function RetentionView({ nextReturns }: RetentionViewProps) {
  const handleSendMessage = (phone?: string, name?: string) => {
    if (!phone) return;

    // Default message for retention
    const message = `Olá ${name}!\n\nNotamos que já faz um tempinho desde seu último procedimento conosco. Que tal agendarmos seu próximo horário para manter sua beleza em dia?\n\nEstamos ansiosas para te ver novamente!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-serif text-foreground font-bold">Próximos Retornos</h3>
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
          <Clock className="w-4 h-4 text-primary" />
        </div>
      </div>

      <div className="space-y-4">
        {nextReturns.length > 0 ? nextReturns.map((item, i) => (
          <div key={i} className="bg-card p-5 rounded-3xl border border-foreground/5 shadow-sm space-y-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{item.days}</span>
              <span className="text-[10px] font-semibold text-primary px-1.5 py-0.5 bg-primary/10 rounded">
                {item.service}
              </span>
            </div>
            <p className="text-sm font-medium text-foreground">{item.name}</p>
            <button
              onClick={() => handleSendMessage(item.phone, item.name)}
              className="w-full py-3 bg-muted hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all border border-foreground/5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <MessageSquare className="w-4 h-4" />
              Enviar Mensagem
            </button>
          </div>
        )) : (
          <div className="p-6 rounded-xl bg-accent border border-dashed text-center text-muted-foreground text-sm">
            Sem retornos pendentes.
          </div>
        )}
      </div>
    </section>
  );
}
