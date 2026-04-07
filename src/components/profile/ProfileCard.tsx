import { useState, useRef } from "react";
import { User, Camera, Sparkles, LogOut, Loader2, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

interface ProfileCardProps {
  fullName: string;
  category: string;
  avatarUrl?: string;
  businessName?: string;
  isEditing: boolean;
  editFormName: string;
  onLogout: () => void;
  onUpdate: () => Promise<void>;
}

export function ProfileCard({
  fullName,
  category,
  avatarUrl,
  businessName,
  isEditing,
  editFormName,
  onLogout,
  onUpdate
}: ProfileCardProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      if (file.size > 2 * 1024 * 1024) {
        toast.error("O arquivo deve ter no máximo 2MB.");
        return;
      }

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatar')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatar')
        .getPublicUrl(filePath);

      const finalUrl = `${publicUrl}?v=${new Date().getTime()}`;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: finalUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast.success("Foto de perfil atualizada!");
      await onUpdate();
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      toast.error(`Erro ao atualizar foto: ${error.message}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeAvatar = async () => {
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id);

      if (error) throw error;
      toast.success("Foto removida.");
      await onUpdate();
    } catch (error: any) {
      toast.error("Erro ao remover foto.");
    } finally {
      setUploading(false);
    }
  };

  const name = isEditing ? editFormName || 'Seu Nome' : fullName;
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || <User className="w-8 h-8" />;

  return (
    <div className="bg-card p-5 md:p-6 rounded-3xl shadow-sm border text-center space-y-4">
      <div className="relative inline-block">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleUpload}
          accept="image/*"
          className="hidden"
        />

        <div className="relative group cursor-pointer" onClick={() => !uploading && fileInputRef.current?.click()}>
          <Avatar className="w-24 h-24 border-4 border-background shadow-sm ring-1 ring-foreground/5">
            <AvatarImage src={avatarUrl} className="object-cover" />
            <AvatarFallback className="bg-primary/5 text-primary text-2xl font-serif">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin text-primary/40" /> : initials}
            </AvatarFallback>
          </Avatar>

          <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-6 h-6 text-white" />
          </div>

          {uploading && (
            <div className="absolute inset-0 bg-background/60 rounded-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}
        </div>

        {avatarUrl && !uploading && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeAvatar();
            }}
            className="absolute -top-1 -right-1 p-1.5 bg-destructive text-destructive-foreground rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all outline-none ring-2 ring-background"
            title="Remover foto"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>

      <div>
        <h2 className="text-xl font-serif font-bold text-foreground">
          {name}
        </h2>
        {businessName && (
          <p className="text-sm text-muted-foreground font-sans">{businessName}</p>
        )}
        <div className="flex items-center justify-center gap-2 text-primary mt-1">

          <Sparkles className="w-4 h-4" />
          <span className="text-xs uppercase tracking-wider font-semibold">{category}</span>

        </div>
      </div>

      <Button
        variant="outline"
        className="w-full rounded-xl border-destructive/20 text-destructive hover:bg-destructive/5 hover:text-destructive"
        onClick={onLogout}
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sair da Conta
      </Button>
    </div>
  );
}
