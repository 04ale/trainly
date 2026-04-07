import { ClipboardList, Plus, Trash2, GripVertical } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface Question {
  id: string;
  label: string;
  type: 'boolean' | 'text';
  required: boolean;
}

interface AnamnesisQuestionsSectionProps {
  isEditing: boolean;
  editForm: any;
  setEditForm: (val: any) => void;
  profileData: any;
}

export function AnamnesisQuestionsSection({
  isEditing,
  editForm,
  setEditForm,
  profileData
}: AnamnesisQuestionsSectionProps) {

  const questions: Question[] = isEditing
    ? (editForm.anamnesis_questions || [])
    : (profileData?.anamnesis_questions || []);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      label: '',
      type: 'boolean',
      required: false
    };
    setEditForm((prev: any) => ({
      ...prev,
      anamnesis_questions: [...(prev.anamnesis_questions || []), newQuestion]
    }));
  };

  const removeQuestion = (id: string) => {
    setEditForm((prev: any) => ({
      ...prev,
      anamnesis_questions: (prev.anamnesis_questions || []).filter((q: Question) => q.id !== id)
    }));
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setEditForm((prev: any) => ({
      ...prev,
      anamnesis_questions: (prev.anamnesis_questions || []).map((q: Question) =>
        q.id === id ? { ...q, ...updates } : q
      )
    }));
  };

  return (
    <div className={`bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-foreground">Ficha de Anamnese Personalizada</h3>
            <p className="text-xs text-muted-foreground font-sans">Adicione perguntas específicas para seus serviços.</p>
          </div>
        </div>
        {isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addQuestion}
            className="rounded-xl border-primary/20 hover:bg-primary/5 text-primary gap-2 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            Nova Pergunta
          </Button>
        )}
      </div>

      {/* Essential Questions (Read-only notice) */}
      <div className="bg-muted/30 p-4 rounded-2xl border border-dashed text-xs space-y-3 mb-6">
        <p className="font-bold text-foreground/80">Perguntas Essenciais (Inclusas para todos):</p>
        <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-2">
          <li>Possui alguma alergia?</li>
          <li>É diabética?</li>
          <li>Está gestante ou amamentando?</li>
        </ul>
        <p className="text-[10px] text-muted-foreground italic mt-2">
          Essas perguntas são fundamentais para a segurança de qualquer procedimento e não podem ser removidas.
        </p>
      </div>

      <div className="space-y-4">
        {questions.length === 0 && !isEditing && (
          <p className="text-sm text-muted-foreground italic text-center py-4">
            Nenhuma pergunta personalizada adicionada.
          </p>
        )}

        {questions.map((q: Question) => (
          <div
            key={q.id}
            className={`group bg-muted/20 p-4 rounded-2xl border transition-all ${isEditing ? 'border-muted-foreground/10 hover:border-primary/20' : 'border-transparent'
              }`}
          >
            <div className="flex gap-4">
              {isEditing && (
                <div className="pt-2 text-muted-foreground/30">
                  <GripVertical className="w-4 h-4 cursor-grab" />
                </div>
              )}

              <div className="flex-1 space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    {isEditing ? (
                      <Input
                        placeholder="Ex: Possui problemas de circulação?"
                        value={q.label}
                        onChange={(e) => updateQuestion(q.id, { label: e.target.value })}
                        className="rounded-xl border-muted-foreground/10 focus:border-primary/30 font-sans text-sm"
                      />
                    ) : (
                      <p className="text-sm font-bold text-foreground font-serif">{q.label || '(Sem título)'}</p>
                    )}
                  </div>

                  {isEditing && (
                    <div className="w-full sm:w-32">
                      <Select
                        value={q.type}
                        onValueChange={(val: 'boolean' | 'text') => updateQuestion(q.id, { type: val })}
                      >
                        <SelectTrigger className="rounded-xl border-muted-foreground/10 text-xs h-10">
                          <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="boolean">Sim / Não</SelectItem>
                          <SelectItem value="text">Texto livre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <div className="flex items-center justify-between pt-2 border-t border-muted-foreground/5">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`req-${q.id}`}
                          checked={q.required}
                          onCheckedChange={(checked) => updateQuestion(q.id, { required: checked })}
                        />
                        <Label htmlFor={`req-${q.id}`} className="text-[10px] font-bold text-muted-foreground uppercase cursor-pointer">
                          Obrigatória
                        </Label>
                      </div>
                      <span className="text-[10px] text-muted-foreground italic">
                        Tipo: {q.type === 'boolean' ? 'Resposta curta (Sim/Não)' : 'Resposta longa (Texto)'}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeQuestion(q.id)}
                      className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-primary/5 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      {q.type === 'boolean' ? 'Sim/Não' : 'Texto'}
                    </span>
                    {q.required && (
                      <span className="text-[10px] bg-destructive/5 text-destructive px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        Obrigatória
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
