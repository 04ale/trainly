import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clientToEdit?: {
    id: string;
    full_name: string;
    phone: string;
    notes?: string;
  } | null;
}

export function AddClientModal({ isOpen, onClose, onSuccess, clientToEdit }: AddClientModalProps) {
  const [loading, setLoading] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (clientToEdit && isOpen) {
      setFullName(clientToEdit.full_name);
      setPhone(clientToEdit.phone);
      setNotes(clientToEdit.notes || '');
    } else if (!clientToEdit && isOpen) {
      setFullName('');
      setPhone('');
      setNotes('');
    }
  }, [clientToEdit, isOpen]);

  const supportsContacts = 'contacts' in navigator && 'ContactsManager' in window;

  const formatPhone = (value: string) => {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('55')) digits = digits.slice(2);
    digits = digits.slice(0, 11);

    if (digits.length === 0) return '';

    let formatted = '+55';
    if (digits.length > 0) formatted += ` (${digits.slice(0, 2)}`;
    if (digits.length > 2) formatted += `) ${digits.slice(2, 7)}`;
    if (digits.length > 7) formatted += `-${digits.slice(7)}`;

    return formatted;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
  };

  const handleImportContact = async () => {
    try {
      if (!supportsContacts) {
        toast.error("Seu navegador não suporta importação de contatos.");
        return;
      }

      const props = ['name', 'tel'];
      const opts = { multiple: false };

      const contacts = await (navigator as any).contacts.select(props, opts);

      if (contacts && contacts.length > 0) {
        const contact = contacts[0];
        if (contact.name && contact.name.length > 0) {
          setFullName(contact.name[0]);
        }
        if (contact.tel && contact.tel.length > 0) {
          // Clean the phone number and format it
          const rawPhone = contact.tel[0];
          setPhone(formatPhone(rawPhone));
        }
        toast.success("Contato importado!");
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error("Error importing contact:", err);
        toast.error("Erro ao importar contato.");
      }
    }
  };

  const handleSave = async () => {
    if (!fullName || !phone) {
      toast.error("Por favor, preencha o nome e o telefone.");
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (clientToEdit) {
        const { error } = await supabase
          .from('clients')
          .update({
            full_name: fullName,
            phone: phone,
            notes: notes,
          })
          .eq('id', clientToEdit.id);

        if (error) throw error;
        toast.success('Cliente atualizada com sucesso!');
      } else {
        const { error } = await supabase.from('clients').insert({
          professional_id: user.id,
          full_name: fullName,
          phone: phone,
          notes: notes,
        });

        if (error) throw error;
        toast.success('Cliente cadastrada com sucesso!');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Erro ao salvar cliente: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-card border-none rounded-3xl shadow-xl">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="font-serif text-2xl text-foreground">
            {clientToEdit ? 'Editar Cliente' : 'Nova Cliente'}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-foreground/70">Nome Completo</Label>
            <Input
              id="name"
              placeholder="Ex: Maria Silva"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="bg-muted border-foreground/5 rounded-2xl h-11 focus-visible:ring-primary/20 transition-all"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium text-foreground/70">WhatsApp / Telefone</Label>
            <Input
              id="phone"
              placeholder="+55 (11) 99999-9999"
              value={phone}
              onChange={handlePhoneChange}
              className="bg-muted border-foreground/5 rounded-2xl h-11 focus-visible:ring-primary/20 transition-all"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium text-foreground/70">Observações (Opcional)</Label>
            <Textarea
              id="notes"
              placeholder="Alergias, preferências, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-muted border-foreground/5 rounded-2xl min-h-[100px] resize-none focus-visible:ring-primary/20 transition-all p-4"
            />
          </div>
          {!clientToEdit && supportsContacts && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleImportContact}
              className="w-full h-11 rounded-2xl bg-muted border-foreground/5 text-foreground/70 hover:bg-muted/50 hover:text-foreground transition-all"
            >
              <Label className="sm:inline">Importar Contato</Label>
            </Button>
          )}
        </div>

        <DialogFooter className="pt-2 gap-2 sm:gap-0">
          <Button variant="ghost" onClick={onClose} className="text-foreground/60 hover:text-foreground hover:bg-foreground/5 rounded-2xl px-6">
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-primary text-white hover:bg-primary/90 rounded-2xl px-8 h-11 shadow-lg shadow-primary/20 transition-all active:scale-95 font-bold"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {clientToEdit ? 'Salvar Alterações' : 'Cadastrar Cliente'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
