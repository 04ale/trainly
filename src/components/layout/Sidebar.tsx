import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  Home,
  Calendar,
  Users,
  User,
  LogOut,
  Sparkles,
  ClipboardList,
  Shield,
  Settings,
  Wallet
} from "lucide-react"
import logoImg from "@/assets/logo.png"
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { supabase } from "@/lib/supabaseClient"

export default function Sidebar() {
  const [isAdmin, setIsAdmin] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .single()

        setIsAdmin(!!profile?.is_admin)
      }
    }
    checkAdmin()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate("/sign-in")
  }

  const items = [
    { title: "Dashboard", url: "/dashboard", icon: Home },
    { title: "Agenda", url: "/calendar", icon: Calendar },
    { title: "Agendamentos", url: "/appointments", icon: ClipboardList },
    { title: "Financeiro", url: "/finance", icon: Wallet },
    { title: "Clientes", url: "/clients", icon: Users },
    { title: "Serviços", url: "/services", icon: Sparkles },
    { title: "Perfil", url: "/profile", icon: User },
    { title: "Configurações", url: "/settings", icon: Settings },
    ...(isAdmin ? [{ title: "Admin", url: "/admin", icon: Shield }] : []),
  ]

  return (
    <ShadcnSidebar collapsible="icon" className="border-r">
      <SidebarHeader className="h-20 flex items-center px-4">
        <div className="flex items-center gap-3 px-2 overflow-hidden">
          <img src={logoImg} alt="Gracely Logo" className="w-10 h-10 object-contain shrink-0" />
          <span className="text-xl font-serif text-foreground font-semibold truncate group-data-[collapsible=icon]:hidden">
            Gracely
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = location.pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={`
                        transition-all duration-200 h-10 px-3
                        ${isActive
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground shadow-none'}
                      `}
                    >
                      <Link to={item.url}>
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all cursor-pointer shadow-none"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </ShadcnSidebar>
  )
}
