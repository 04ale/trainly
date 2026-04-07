import { User, Mail, Sparkles, X, Loader2, Check, Briefcase } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from '../ui/button';

interface AccountDetailsFormProps {
  isEditing: boolean;
  setIsEditing: (val: boolean) => void;
  editForm: any;
  setEditForm: (val: any) => void;
  saving: boolean;
  onSave: () => void;
  onCancel: () => void;
  email: string;
}

export function AccountDetailsForm({
  isEditing,
  setIsEditing,
  editForm,
  setEditForm,
  saving,
  onSave,
  onCancel,
  email
}: AccountDetailsFormProps) {
  return (
    <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-serif font-bold text-foreground">Detalhes da Conta</h3>
        {isEditing ? (
          <div className="flex flex-col sm:flex-row items-center justify-end gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={onCancel} disabled={saving} className="rounded-xl w-full sm:w-auto order-2 sm:order-1">
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={onSave} disabled={saving} className="rounded-xl bg-primary hover:bg-primary/90 w-full sm:w-auto order-1 sm:order-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
              Salvar Alterações
            </Button>
          </div>
        ) : (
          <Button className="rounded-xl px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto" onClick={() => setIsEditing(true)}>
            Editar Perfil
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <User className="w-3 h-3" /> Nome Completo
          </label>
          {isEditing ? (
            <Input
              value={editForm.full_name}
              onChange={(e) => setEditForm((prev: any) => ({ ...prev, full_name: e.target.value }))}
              className="rounded-xl bg-muted/30 h-11"
            />
          ) : (
            <p className="text-base font-sans font-medium text-foreground py-2 border-b border-transparent">
              {editForm.full_name}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Mail className="w-3 h-3" /> E-mail
          </label>
          <p className="text-base font-sans font-medium text-foreground py-2 border-b border-transparent opacity-70">
            {email}
          </p>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Briefcase className="w-3 h-3" /> Nome do Negócio
          </label>
          {isEditing ? (
            <Input
              value={editForm.business_name || ""}
              onChange={(e) => setEditForm((prev: any) => ({ ...prev, business_name: e.target.value }))}
              placeholder="Ex: Studio Gracely"
              className="rounded-xl bg-muted/30 h-11"
            />
          ) : (
            <p className="text-base font-sans font-medium text-foreground py-2 border-b border-transparent">
              {editForm.business_name || "Não informado"}
            </p>
          )}
        </div>

        <div className="space-y-1 pt-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Especialidade Principal
          </label>
          {isEditing ? (
            <Input
              value={editForm.category || ""}
              onChange={(e) => setEditForm((prev: any) => ({ ...prev, category: e.target.value }))}
              placeholder="Ex: Cabeleireira, Manicure, Esteticista..."
              className="rounded-xl bg-muted/30 h-11"
            />
          ) : (
            <p className="text-base font-sans font-medium text-foreground py-2 border-b border-transparent">
              {editForm.category || "Não selecionada"}
            </p>
          )}
        </div>




      </div>
    </div>
  );
}
