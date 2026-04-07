import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Clock } from 'lucide-react';

interface BookingRulesSectionProps {
    isEditing: boolean;
    editForm: any;
    setEditForm: (form: any) => void;
}

export function BookingRulesSection({ isEditing, editForm, setEditForm }: BookingRulesSectionProps) {
    return (
        <div className={`bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-6`}>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                    <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h3 className="text-lg font-serif font-bold text-foreground">Regras de Agendamento</h3>
                    <p className="text-sm text-muted-foreground font-sans">Configure as políticas de cancelamento para seus clientes.</p>
                </div>
            </div>

            <div className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="cancellation_window" className="text-sm font-medium">
                        Antecedência mínima para cancelamento (horas)
                    </Label>
                    <div className="flex items-center gap-4">
                        <Input
                            id="cancellation_window"
                            type="number"
                            min="0"
                            max="72"
                            disabled={!isEditing}
                            value={editForm.cancellation_window_hours}
                            onChange={(e) => setEditForm({ ...editForm, cancellation_window_hours: parseInt(e.target.value) || 0 })}
                            className="max-w-[120px] rounded-xl"
                        />
                        <p className="text-sm text-muted-foreground">
                            O cliente não poderá cancelar o agendamento se faltar menos de {editForm.cancellation_window_hours} horas.
                        </p>
                    </div>
                </div>

                <div className="space-y-2 pt-6 border-t border-border/50">
                    <Label htmlFor="retention_days" className="text-sm font-medium">
                        Intervalo para mensagens de Retenção (dias)
                    </Label>
                    <div className="flex items-center gap-4">
                        <Input
                            id="retention_days"
                            type="number"
                            min="1"
                            max="365"
                            disabled={!isEditing}
                            value={editForm.retention_days}
                            onChange={(e) => setEditForm({ ...editForm, retention_days: parseInt(e.target.value) || 30 })}
                            className="max-w-[120px] rounded-xl"
                        />
                        <p className="text-sm text-muted-foreground">
                            O lembrete de retorno será agendado para {editForm.retention_days} dias após o último atendimento.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
