import { MessageSquare, Sparkles } from 'lucide-react';
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MessageTemplatesSectionProps {
  isEditing: boolean;
  editForm: any;
  setEditForm: (val: any) => void;
  profileData: any;
  className?: string;
}

const MESSAGE_PRESETS = {
  booking_confirmation_template: [
    { name: '🌟 Elegante', content: 'Olá {{nome_cliente}}! ✨ Que alegria! Seu momento de cuidado com {{nome_profissional}} está confirmado para o dia {{data}} às {{horario}}. Preparamos tudo com muito carinho para receber você. Até logo! 💖' },
    { name: '✅ Prático', content: 'Agendamento confirmado! Olá {{nome_cliente}}, seu horário no estúdio da {{nome_profissional}} está reservado: dia {{data}} às {{horario}}. Te vejo em breve! ✨' },
    { name: '🌸 Amigável', content: 'Ei {{nome_cliente}}! Tudo certo para o nosso encontro? Seu agendamento foi confirmado para o dia {{data}} às {{horario}}. Nos vemos lá! 🥰' }
  ],
  appointment_reminder_template: [
    { name: '✨ Brilhante', content: 'Olá {{nome_cliente}}! ✨ Passando para lembrar do nosso encontro amanhã, dia {{data}} às {{horario}}. Sua beleza merece esse destaque! 🌸 Por favor, confirme sua presença clicando no link: ' },
    { name: '📅 Lembrete', content: 'Lembrete de agendamento: Olá {{nome_cliente}}, temos um horário marcado para amanhã às {{horario}}. Confirma sua ida? Basta clicar no link:  ✨' },
    { name: '💎 Premium', content: 'Prepare-se para o seu momento! ✨ {{nome_cliente}}, seu atendimento está marcado para amanhã às {{horario}}. Te esperamos com todo o conforto. Confirme sua presença: ' }
  ],
  retention_reminder_template: [
    { name: '💖 Saudades', content: 'Olá {{nome_cliente}}! ✨ Sentimos sua falta! Já faz um tempinho desde a sua última visita aqui na Gracely. Que tal reservar um momento só seu esta semana? Sua beleza e bem-estar agradecem! 💅✨' },
    { name: '💅 Renovação', content: 'Ei {{nome_cliente}}, que tal renovar seu visual? ✨ Notamos que seu último procedimento foi há alguns dias. Temos alguns horários disponíveis para esta semana! Vamos agendar? 🌸' },
    { name: '🌟 Especial', content: 'Olá {{nome_cliente}}! ✨ Você merece um tempo para você. Já faz algumas semanas desde o seu último cuidado. Clique no link abaixo e veja nossos horários disponíveis para renovar sua beleza! 💖' }
  ]
};

export function MessageTemplatesSection({
  isEditing,
  editForm,
  setEditForm,
  profileData,
  className
}: MessageTemplatesSectionProps) {
  const applyTemplate = (field: string, content: string) => {
    setEditForm((prev: any) => ({ ...prev, [field]: content }));
  };

  const TemplateSelector = ({ field, label }: { field: string, label: string }) => (
    <div className="flex justify-between items-center w-full">
      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{label}</label>
      {isEditing && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 text-[10px] gap-1 px-2 border border-primary/20 hover:bg-primary/5 text-primary hover:text-primary transition-all">
              <Sparkles className="w-3 h-3" />
              💡 Sugestões
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[240px] rounded-xl shadow-xl">
            {MESSAGE_PRESETS[field as keyof typeof MESSAGE_PRESETS].map((preset) => (
              <DropdownMenuItem
                key={preset.name}
                onClick={() => applyTemplate(field, preset.content)}
                className="text-xs font-medium cursor-pointer py-2 px-3 hover:bg-primary/5 transition-colors"
              >
                {preset.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );

  return (
    <div className={`bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-6 ${className || ''}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-primary/10 p-2 rounded-xl text-primary">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-serif font-bold text-foreground">Configurações de Mensagem</h3>
          <p className="text-xs text-muted-foreground font-sans">Personalize as mensagens enviadas para suas clientes.</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center gap-4">
            <TemplateSelector field="booking_confirmation_template" label="Confirmação de Agendamento" />
            <span className="text-[10px] text-primary bg-primary/5 px-2 py-0.5 rounded-full whitespace-nowrap">Na hora</span>
          </div>
          <Textarea
            placeholder="Escolha um modelo ou escreva sua mensagem..."
            value={isEditing ? editForm.booking_confirmation_template : (profileData?.booking_confirmation_template || '')}
            onChange={(e) => setEditForm((prev: any) => ({ ...prev, booking_confirmation_template: e.target.value }))}
            disabled={!isEditing}
            className="min-h-[120px] rounded-2xl bg-muted/20 border-muted-foreground/10 focus:border-primary/30 transition-all resize-none font-sans text-sm leading-relaxed"
          />
          {!isEditing && !profileData?.booking_confirmation_template && (
            <p className="text-[10px] text-muted-foreground italic">Usando mensagem padrão do sistema.</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center gap-4">
            <TemplateSelector field="appointment_reminder_template" label="Lembrete / Confirmação de presença" />
            <span className="text-[10px] text-primary bg-primary/5 px-2 py-0.5 rounded-full whitespace-nowrap">Automática</span>
          </div>
          <Textarea
            placeholder="Escolha um modelo ou escreva sua mensagem..."
            value={isEditing ? editForm.appointment_reminder_template : (profileData?.appointment_reminder_template || '')}
            onChange={(e) => setEditForm((prev: any) => ({ ...prev, appointment_reminder_template: e.target.value }))}
            disabled={!isEditing}
            className="min-h-[120px] rounded-2xl bg-muted/20 border-muted-foreground/10 focus:border-primary/30 transition-all resize-none font-sans text-sm leading-relaxed"
          />
          {!isEditing && !profileData?.appointment_reminder_template && (
            <p className="text-[10px] text-muted-foreground italic">Usando mensagem padrão do sistema.</p>
          )}
          <p className="text-[10px] text-blue-500 font-medium flex items-center gap-1.5 px-1">
            <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500" />
            Um link de confirmação será enviado automaticamente no final desta mensagem.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center gap-4">
            <TemplateSelector field="retention_reminder_template" label="Lembrete de Retorno" />
            <span className="text-[10px] text-primary bg-primary/5 px-2 py-0.5 rounded-full whitespace-nowrap">Automática</span>
          </div>
          <Textarea
            placeholder="Escolha um modelo ou escreva sua mensagem..."
            value={isEditing ? editForm.retention_reminder_template : (profileData?.retention_reminder_template || '')}
            onChange={(e) => setEditForm((prev: any) => ({ ...prev, retention_reminder_template: e.target.value }))}
            disabled={!isEditing}
            className="min-h-[120px] rounded-2xl bg-muted/20 border-muted-foreground/10 focus:border-primary/30 transition-all resize-none font-sans text-sm leading-relaxed"
          />
          {!isEditing && !profileData?.retention_reminder_template && (
            <p className="text-[10px] text-muted-foreground italic">Usando mensagem padrão do sistema.</p>
          )}
        </div>

        <div className="bg-muted/30 p-4 rounded-2xl border border-dashed text-xs space-y-2">
          <p className="font-bold text-foreground/80">Variáveis disponíveis:</p>
          <div className="grid grid-cols-2 gap-2">
            <code className="text-[10px] bg-background p-1 rounded border">{"{{nome_cliente}}"}</code>
            <code className="text-[10px] bg-background p-1 rounded border">{"{{nome_profissional}}"}</code>
            <code className="text-[10px] bg-background p-1 rounded border">{"{{data}}"}</code>
            <code className="text-[10px] bg-background p-1 rounded border">{"{{horario}}"}</code>
          </div>
          <p className="text-muted-foreground leading-relaxed mt-2 text-[10px]">
            O sistema substituirá automaticamente esses termos pelos dados reais do agendamento.
          </p>
        </div>
      </div>
    </div>
  );
}
