import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-offwhite flex flex-col items-center justify-center p-4 animate-in fade-in duration-700">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Decorative Element */}
        <div className="relative">
          <h1 className="text-[120px] font-serif font-bold text-primary/10 leading-none">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <h2 className="text-3xl font-serif font-bold text-graphite">Página não encontrada</h2>
          </div>
        </div>

        <p className="text-graphite/50 font-sans text-lg">
          Parece que o caminho que você tentou seguir não existe ou foi movido. 
          Que tal voltarmos para um lugar seguro?
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button 
            asChild 
            variant="outline" 
            className="w-full sm:w-auto rounded-xl border-black/5 text-graphite shadow-none hover:bg-black/5 px-6 h-12 transition-all active:scale-95"
          >
            <Link to={-1 as any} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Link>
          </Button>
          
          <Button 
            asChild 
            className="w-full sm:w-auto bg-primary text-white hover:bg-primary/90 rounded-xl px-8 h-12 shadow-md shadow-primary/20 transition-all active:scale-95"
          >
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Página Inicial
            </Link>
          </Button>
        </div>

        {/* Branding */}
        <div className="pt-12 text-graphite/20 font-serif italic text-sm">
          Gracely — Gestão com Elegância
        </div>
      </div>
    </div>
  );
}
