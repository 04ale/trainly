import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import Sidebar from "./Sidebar"
import Header from "./Header"
import { supabase } from "@/lib/supabaseClient"
import { CategorySelectionModal } from "../profile/CategorySelectionModal"

interface AppLayoutProps {
  children: React.ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [showCategoryModal, setShowCategoryModal] = useState(false)

  useEffect(() => {
    const checkCategory = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: profile } = await supabase
          .from('profiles')
          .select('category')
          .eq('id', user.id)
          .maybeSingle()

        if (!profile || !profile.category) {
          setShowCategoryModal(true)
        }
      } catch (err) {
        console.error("Error checking category:", err)
      }
    }

    checkCategory()
  }, [])

  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background font-sans overflow-hidden">
          <Sidebar />
          <SidebarInset className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden relative">
            <Header />
            <main className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
              {children}
            </main>
          </SidebarInset>
        </div>
        <CategorySelectionModal 
          isOpen={showCategoryModal} 
          onSuccess={() => setShowCategoryModal(false)} 
        />
      </SidebarProvider>
    </TooltipProvider>
  )
}
