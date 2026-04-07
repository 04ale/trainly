import { Clock, Plus, X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DAYS_OF_WEEK } from "@/lib/constants";

interface WorkingHoursSectionProps {
  isEditing: boolean;
  editForm: any;
  setEditForm: (val: any) => void;
  className?: string;
}

export function WorkingHoursSection({
  isEditing,
  editForm,
  setEditForm,
  className
}: WorkingHoursSectionProps) {
  return (
    <div className={`bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-6 ${className || ''}`}>
      <div className="flex items-center gap-3">
        <div className="bg-primary/10 p-2 rounded-xl text-primary">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-serif font-bold text-foreground">Horários de Atendimento</h3>
          <p className="text-sm text-muted-foreground font-sans">Defina os dias e horários em que você atende.</p>
        </div>
      </div>

      <div className="space-y-4">
        {DAYS_OF_WEEK.map((day: any) => {
          const schedule = editForm.working_hours[day.key];
          return (
            <div key={day.key} className={`p-4 rounded-2xl border transition-all ${schedule.isActive ? 'bg-primary/5 border-primary/20' : 'bg-muted/10 border-transparent opacity-60'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    onClick={() => {
                      if (!isEditing) return;
                      setEditForm((prev: any) => ({
                        ...prev,
                        working_hours: {
                          ...prev.working_hours,
                          [day.key]: { ...schedule, isActive: !schedule.isActive }
                        }
                      }));
                    }}
                    className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${schedule.isActive ? 'bg-primary' : 'bg-muted-foreground/30'
                      } ${!isEditing && 'opacity-50 cursor-default'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${schedule.isActive ? 'left-5' : 'left-1'}`} />
                  </div>
                  <span className="text-sm font-bold text-foreground">{day.label}</span>
                </div>

                {schedule.isActive ? (
                  <div className="flex flex-col gap-2 flex-1 sm:max-w-xs">
                    {schedule.timeSlots.map((slot: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 animate-in slide-in-from-right-2 duration-300">
                        <Input
                          type="time"
                          value={slot.start}
                          onChange={(e) => {
                            if (!isEditing) return;
                            const newSlots = [...schedule.timeSlots];
                            newSlots[idx] = { ...newSlots[idx], start: e.target.value };
                            setEditForm((prev: any) => ({ ...prev, working_hours: { ...prev.working_hours, [day.key]: { ...schedule, timeSlots: newSlots } } }));
                          }}
                          disabled={!isEditing}
                          className="h-9 rounded-lg bg-background font-mono text-xs"
                        />
                        <span className="text-muted-foreground">às</span>
                        <Input
                          type="time"
                          value={slot.end}
                          onChange={(e) => {
                            if (!isEditing) return;
                            const newSlots = [...schedule.timeSlots];
                            newSlots[idx] = { ...newSlots[idx], end: e.target.value };
                            setEditForm((prev: any) => ({ ...prev, working_hours: { ...prev.working_hours, [day.key]: { ...schedule, timeSlots: newSlots } } }));
                          }}
                          disabled={!isEditing}
                          className="h-9 rounded-lg bg-background font-mono text-xs"
                        />
                        {isEditing && schedule.timeSlots.length > 1 && (
                          <button
                            onClick={() => {
                              const newSlots = schedule.timeSlots.filter((_: any, i: number) => i !== idx);
                              setEditForm((prev: any) => ({ ...prev, working_hours: { ...prev.working_hours, [day.key]: { ...schedule, timeSlots: newSlots } } }));
                            }}
                            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {isEditing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-primary hover:text-primary/80 hover:bg-primary/10 mt-1 rounded-lg w-full border border-dashed border-primary/20"
                        onClick={() => {
                          const newSlots = [...schedule.timeSlots, { start: '13:00', end: '18:00' }];
                          setEditForm((prev: any) => ({ ...prev, working_hours: { ...prev.working_hours, [day.key]: { ...schedule, timeSlots: newSlots } } }));
                        }}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Adicionar Intervalo
                      </Button>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-3 py-1.5 rounded-lg border">Folga / Fechado</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
