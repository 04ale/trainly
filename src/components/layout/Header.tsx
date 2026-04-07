import { useState, useEffect } from "react"
import { useSidebar } from "@/components/ui/sidebar"
import { ModeToggle } from "../mode-toggle"
import { Menu, AlertTriangle, User } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import logo from "@/assets/logo.png"
import { supabase } from "@/lib/supabaseClient"

let cachedName = "";
let cachedHasSlug = true;

export default function Header() {
  const [userName, setUserName] = useState(cachedName)
  const [hasSlug, setHasSlug] = useState(cachedHasSlug)
  const { toggleSidebar } = useSidebar()

  useEffect(() => {
    const fetchName = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Busca no banco o perfil completo
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, slug')
            .eq('id', user.id)
            .maybeSingle();

          if (profile) {
            setHasSlug(!!profile.slug);
            cachedHasSlug = !!profile.slug;

            if (profile.full_name) {
              const firstName = profile.full_name.trim().split(' ')[0];
              setUserName(firstName);
              cachedName = firstName;
            } else if (user.user_metadata?.full_name || user.user_metadata?.name) {
              const nameFromMeta = user.user_metadata?.full_name || user.user_metadata?.name;
              const firstName = nameFromMeta.trim().split(' ')[0];
              setUserName(firstName);
              cachedName = firstName;
            }
          }
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
      }
    };

    fetchName();
  }, []);

  return (
    <header className="h-16 lg:h-20 bg-background/60 backdrop-blur-xl border-b flex items-center justify-between px-4 lg:px-8 sticky top-0 z-40 transition-all duration-300">
      {/* Esquerda: Logo (Mobile) e Saudação (Desktop) */}
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="flex items-center lg:hidden transition-transform hover:scale-105 active:scale-95">
          <img src={logo} alt="Gracely" className="h-9 w-auto drop-shadow-sm" />
        </Link>

        <div className="hidden lg:block animate-in fade-in slide-in-from-left-4 duration-700">
          <h2 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <span className="bg-primary/10 text-primary p-1.5 rounded-lg">
              <User className="w-4 h-4" />
            </span>
            <span>
              Bom dia, <span className="text-foreground font-bold tracking-tight">{userName || 'Profissional'}</span>! 👋
            </span>
          </h2>
        </div>
        {/* Centro: Warning Pill (Sutil e Elegante) */}
        {!hasSlug && (
          <Link
            to="/profile"
            className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 hover:border-amber-500/30 rounded-full transition-all duration-300 shadow-sm hover:shadow-amber-500/5"
          >
            <div className="relative">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-amber-500 blur-sm opacity-20 animate-pulse" />
            </div>
            <span className="text-[11px] font-semibold text-amber-600/90 tracking-wide uppercase">Personalizar Link</span>
          </Link>
        )}
      </div>

      {/* Direita: Controls */}
      <div className="flex items-center gap-3 lg:gap-5">
        {!hasSlug && (
          <Link to="/profile" className="md:hidden ml-auto p-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-600 animate-pulse">
            <AlertTriangle className="w-4 h-4" />
          </Link>
        )}
        <ModeToggle />

        <div className="lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="hover:bg-accent/50 rounded-xl"
          >
            <Menu className="w-6 h-6 text-foreground/80" />
          </Button>
        </div>
      </div>
    </header>
  )
}
