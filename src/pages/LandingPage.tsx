import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  MessageSquare,
  ShieldCheck,
  Zap,
  Check,
  X,
  Sparkles,
  ChevronRight,
  Clock,
  Camera,
  Smartphone,
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";
import { ModeToggle } from '@/components/mode-toggle';
import { Helmet } from 'react-helmet-async';

export default function LandingPage() {

  return (
    <div className="min-h-screen bg-offwhite text-graphite font-sans overflow-x-hidden selection:bg-primary/20">
      <Helmet>
        <title>Gracely | Gestão Inteligente para Lash & Nail Designers</title>
        <meta name="description" content="Organize sua agenda, automatize lembretes via WhatsApp e retenha mais clientes com a Gracely. A plataforma feita para honrar o seu talento." />
        <link rel="canonical" href="https://gracely.com.br" />
        <meta property="og:title" content="Gracely - Tecnologia para Honrar seu Talento" />
        <meta property="og:description" content="A plataforma de gestão e automação inteligente para profissionais da beleza." />
        <meta property="og:image" content="https://gracely.com.br/og-image.png" />
        <meta property="og:url" content="https://gracely.com.br" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* --- Navbar --- */}
      <nav className="fixed top-0 w-full z-50 bg-offwhite/80 backdrop-blur-md border-b px-4 lg:px-6 h-20 flex items-center justify-between animate-in slide-in-from-top duration-700">
        <div className="flex items-center gap-2 lg:gap-3">
          <img src={logo} alt="Gracely Logo" className="w-8 h-8 lg:w-10 lg:h-10 object-contain" />
          <span className="text-xl lg:text-2xl font-serif font-bold tracking-tight text-foreground">Gracely</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-graphite/60">
          <a href="#problema" className="hover:text-primary transition-colors">O Problema</a>
          <a href="#diferenciais" className="hover:text-primary transition-colors">Diferenciais</a>
          <a href="#roi" className="hover:text-primary transition-colors">ROI</a>
          <a href="#preco" className="hover:text-primary transition-colors">Preços</a>
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          <ModeToggle />
          <Link to="/sign-in" className="text-sm font-medium text-graphite/60 hover:text-primary md:block">Entrar</Link>
          <Button asChild className="bg-primary text-white hover:bg-primary/90 rounded-xl px-4 lg:px-6 py-3 h-auto shadow-md shadow-primary/20 transition-all active:scale-95 text-xs lg:text-sm">
            <Link to="/sign-up">Ser Fundadora</Link>
          </Button>

        </div>
      </nav>

      {/* --- 1. Hero Section --- */}
      <section className="relative pt-40 pb-20 md:pt-56 md:pb-32 px-6">
        <div className="container mx-auto max-w-6xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-1000">
          <div className="inline-flex items-center rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 text-sm font-semibold text-primary tracking-wide uppercase mb-4">
            Fase Alpha: Convite Exclusivo 🌸
          </div>
          <h1 className="text-4xl md:text-7xl lg:text-8xl font-serif font-bold leading-tight tracking-tight max-w-5xl mx-auto px-4 lg:px-0">
            Gracely: Tecnologia para <span className="italic text-primary">Honrar</span> o Seu Talento
          </h1>
          <p className="text-base md:text-2xl text-graphite/60 max-w-3xl mx-auto leading-relaxed font-sans px-4 lg:px-0">
            A plataforma de gestão e automação inteligente que organiza sua agenda,
            retém suas clientes e protege sua carreira.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 pt-6 px-6 lg:px-0">
            <Button asChild className="w-full sm:w-auto h-auto whitespace-normal bg-primary text-white hover:bg-primary/90 rounded-2xl px-6 lg:px-10 py-2 lg:py-4 text-lg lg:text-xl font-medium shadow-xl shadow-primary/30 transition-all active:scale-95 group">
              <Link to="/sign-up" className="flex items-center gap-3">
                Quero ser uma Fundadora Gracely
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Decorative Background Blur */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -z-10 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
      </section>

      {/* --- 2. A Dor (O Problema) --- */}
      <section id="problema" className="py-16 lg:py-24 bg-primary/10 border-y px-4 lg:px-6">
        <div className="container mx-auto max-w-6xl space-y-12 lg:space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-graphite">O preço invisível de uma gestão amadora</h2>
            <p className="text-graphite/50 max-w-2xl mx-auto font-sans">
              Ter talento técnico não é suficiente se a sua operação drena a sua energia e o seu lucro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                title: 'Agenda no Caos',
                desc: 'Conflitos de horários, WhatsApp infinito e clientes "esquecidas" no papel.',
                icon: Calendar,
                color: 'bg-rose-50 text-rose-500'
              },
              {
                title: 'Clientes que Desaparecem',
                desc: 'Você perde receita para a concorrência porque não tem tempo de fazer o acompanhamento necessário.',
                icon: Users,
                color: 'bg-amber-50 text-amber-500'
              },
              {
                title: 'Risco Jurídico Invisível',
                desc: 'Históricos em papel que se perdem, alergias não registradas e falta de profissionalismo legal.',
                icon: ShieldCheck,
                color: 'bg-slate-50 text-slate-500'
              }
            ].map((pain, i) => (
              <div key={i} className="bg-card p-8 lg:p-10 rounded-[30px] lg:rounded-[40px] shadow-sm border hover:shadow-xl transition-all duration-500 group">
                <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-2xl ${pain.color} flex items-center justify-center mb-6 lg:mb-8 group-hover:scale-110 transition-transform`}>
                  <pain.icon className="w-6 h-6 lg:w-7 lg:h-7" />
                </div>
                <h3 className="text-xl lg:text-2xl font-serif font-bold text-graphite mb-3 lg:mb-4">{pain.title}</h3>
                <p className="text-sm lg:text-base text-graphite/50 leading-relaxed font-sans">{pain.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- 3. Funcionalidades de Valor --- */}
      <section id="diferenciais" className="py-16 lg:py-32 px-4 lg:px-6">
        <div className="container mx-auto max-w-6xl space-y-16 lg:space-y-24">
          {/* Feature 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Zap className="w-6 h-6" />
              </div>
              <h2 className="text-3xl lg:text-5xl font-serif font-bold text-graphite leading-tight">Agenda 24/7: Agende enquanto você dorme</h2>
              <p className="text-lg text-graphite/60 leading-relaxed font-sans">
                Seu link exclusivo permite que suas clientes agendem às 2 da manhã sem o "vai e vem" exaustivo de mensagens.
                Sua agenda se auto-organiza enquanto você foca no que faz de melhor.
              </p>
              <ul className="space-y-3 pt-4">
                {['Confirmação WhatsApp & Lembrete 24h antes', 'Controle de feriados e horários', 'Sincronização em tempo real'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-graphite/70 font-medium">
                    <Check className="w-5 h-5 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-primary/5 rounded-[60px] p-4 md:p-8 aspect-square flex items-center justify-center relative overflow-hidden group">
              {/* Main Scheduler Mockup Card */}
              <div className="w-full max-w-[340px] bg-card/60 backdrop-blur-xl rounded-[40px] shadow-2xl border border-border/50 relative z-10 p-6 flex flex-col gap-6 transformation group-hover:scale-[1.02] transition-transform duration-700">
                {/* Mock Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-1">Escolha seu horário</p>
                    <h3 className="font-serif font-bold text-lg text-foreground">Março 2026</h3>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground"><ChevronRight className="w-4 h-4 rotate-180" /></div>
                    <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground"><ChevronRight className="w-4 h-4" /></div>
                  </div>
                </div>

                {/* Date Picker Mock */}
                <div className="flex justify-between gap-2 overflow-hidden">
                  {[
                    { d: 'Qua', n: '18' },
                    { d: 'Qui', n: '19' },
                    { d: 'Sex', n: '20', active: true },
                    { d: 'Sáb', n: '21' },
                    { d: 'Dom', n: '22' }
                  ].map((day, i) => (
                    <div key={i} className={`flex-1 flex flex-col items-center py-3 rounded-2xl border transition-all ${day.active ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/30' : 'bg-background/50 border-border/50 text-muted-foreground'}`}>
                      <span className="text-[8px] font-bold uppercase mb-1">{day.d}</span>
                      <span className="text-sm font-bold">{day.n}</span>
                    </div>
                  ))}
                </div>

                {/* Time Grid Mock */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <Clock className="w-3 h-3" /> Horários Disponíveis
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { t: '09:00', s: false },
                      { t: '10:30', s: true },
                      { t: '14:00', s: false },
                      { t: '16:30', s: false }
                    ].map((slot, i) => (
                      <div key={i} className={`py-3 rounded-xl border text-center text-xs font-bold transition-all ${slot.s ? 'bg-primary/10 border-primary text-primary' : 'bg-background/30 border-border/30 text-muted-foreground'}`}>
                        {slot.t}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Confirm Button Mock */}
                <div className="pt-2">
                  <div className="w-full bg-primary text-white rounded-2xl py-4 shadow-lg shadow-primary/20 flex items-center justify-center gap-2 font-bold text-sm">
                    Confirmar Agendamento <Check className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-10 right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
            </div>

          </div>

          {/* Feature 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1 bg-primary/5 rounded-[40px] lg:rounded-[60px] p-4 lg:p-8 aspect-square flex items-center justify-center relative overflow-hidden group">
              <div className="w-full h-full bg-slate-900 border border-white/5 rounded-[30px] lg:rounded-[40px] shadow-2xl relative z-10 flex flex-col items-center justify-center p-6 lg:p-8 text-center space-y-4 lg:space-y-6 transformation group-hover:rotate-1 transition-transform duration-700">
                <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 lg:w-8 lg:h-8 text-green-500" />
                </div>
                <p className="text-white font-sans text-sm italic">
                  "Oi Gabi! Percebi que faz 21 dias do seu último Cílios. Vamos agendar seu retorno?"
                </p>
                <div className="h-8 w-24 bg-green-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold uppercase tracking-widest">
                  Enviado às 10:00
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 space-y-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-3xl lg:text-5xl font-serif font-bold text-graphite leading-tight">Retenção Automática: O Horário de Ouro</h2>
              <p className="text-lg text-graphite/60 leading-relaxed font-sans">
                O Gracely identifica clientes que não retornaram após 15 ou 21 dias e envia um lembrete gentil às 10:00 AM.
                Recupere receita sem precisar lembrar ou digitar uma única palavra.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Camera className="w-6 h-6" />
              </div>
              <h2 className="text-3xl lg:text-5xl font-serif font-bold text-graphite leading-tight">Prontuário Digital & Anamnese Premium</h2>
              <p className="text-lg text-graphite/60 leading-relaxed font-sans">
                Segurança jurídica absoluta para Lash e Nail Designers. Visualize históricos completos e galeria de 'Antes e Depois'
                para impressionar e fidelizar cada cliente através da evidência visual do seu resultado.
              </p>
            </div>
            <div className="bg-primary/5 rounded-[60px] p-8 aspect-square flex flex-col gap-4 group">
              <div className="flex-1 bg-card rounded-t-[40px] shadow-xl border overflow-hidden">
                <img src="https://images.unsplash.com/photo-1621607512214-68297480165e?q=80&w=1470&auto=format&fit=crop" alt="Before and After" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
              </div>
              <div className="h-20 bg-primary/10 rounded-b-[40px] flex items-center justify-center">
                <p className="text-primary font-bold font-serif italic text-lg opacity-40">Galeria Gracely</p>
              </div>
            </div>
          </div>

          {/* Feature 4 - Experiência do Cliente */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1 bg-primary/5 rounded-[40px] lg:rounded-[60px] p-4 lg:p-8 aspect-square flex items-center justify-center relative overflow-hidden group">
              <div className="w-full h-full bg-offwhite border border-border rounded-[30px] lg:rounded-[40px] shadow-2xl relative z-10 p-6 flex flex-col space-y-4 lg:space-y-6 transformation group-hover:-translate-y-2 transition-transform duration-700">
                <div className="flex justify-center mt-2 lg:mt-4 mb-1 lg:mb-2">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Sparkles className="text-primary w-5 h-5 lg:w-6 lg:h-6" />
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <h3 className="font-serif font-bold text-lg text-graphite">Bem-vinda ao seu momento</h3>
                  <p className="font-sans text-xs text-graphite/60">Insira seu WhatsApp para acessar sua agenda.</p>
                </div>

                <div className="bg-card p-4 rounded-2xl border space-y-4 shadow-sm flex-1 mt-4 relative">
                  <div className="h-12 w-full bg-card border border-border rounded-xl flex items-center px-4">
                    <span className="text-graphite/40 text-sm">(11) 99999-9999</span>
                  </div>
                  <div className="h-12 w-full bg-primary rounded-xl flex items-center justify-center">
                    <span className="text-primary-foreground font-medium text-sm">Avançar</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 space-y-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Smartphone className="w-6 h-6" />
              </div>
              <h2 className="text-3xl lg:text-5xl font-serif font-bold text-graphite leading-tight">Agendamento VIP para sua Cliente</h2>
              <p className="text-lg text-graphite/60 leading-relaxed font-sans">
                O seu link de agendamento não é apenas um formulário, é uma extensão da sua marca.
                Ofereça uma experiência premium e sem atritos: em poucos cliques, sua cliente acessa o seu catálogo, escolhe o melhor horário e recebe a confirmação.
              </p>
              <ul className="space-y-3 pt-4">
                {['Design elegante e extremamente fácil de usar', 'Sem necessidade de baixar aplicativos chatos', 'Acessível direto do Instagram ou WhatsApp'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-graphite/70 font-medium">
                    <Check className="w-5 h-5 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>

      </section>

      {/* --- 4. Prova Social e ROI (Tabela Comparativa) --- */}
      <section id="roi" className="py-20 lg:py-24 bg-primary/10 text-foreground/80 px-4 lg:px-6">
        <div className="container mx-auto max-w-4xl space-y-12 lg:space-y-16">
          <div className="text-center space-y-4 lg:space-y-6">
            <h2 className="text-3xl lg:text-5xl font-serif font-bold leading-tight tracking-tight px-4 lg:px-0">Pare de perder horas (e dinheiro) na gestão manual</h2>
            <p className="text-foreground/60 text-base lg:text-lg max-w-2xl mx-auto font-sans italic px-4 lg:px-0">
              "A plataforma que recupera o investimento em um único agendamento."
            </p>
          </div>

          <div className="rounded-[24px] lg:rounded-[32px] border border-white/10 shadow-2xl bg-white/5 backdrop-blur-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm lg:text-base border-collapse min-w-[600px] lg:min-w-0">
                <thead>
                  <tr className="bg-white/5">
                    <th className="p-4 lg:p-8 font-serif text-lg lg:text-xl border-r border-white/10">Comparação</th>
                    <th className="p-4 lg:p-8 font-serif text-lg lg:text-xl opacity-50">Sem Gracely</th>
                    <th className="p-4 lg:p-8 font-serif text-lg lg:text-xl text-primary">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 lg:w-5 lg:h-5" /> Com Gracely
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="font-sans">
                  <tr className="border-t border-white/10">
                    <td className="p-4 lg:p-8 font-bold border-r border-white/10">Tempo de Gestão Diária</td>
                    <td className="p-4 lg:p-8 opacity-50">~3 Horas (Caos)</td>
                    <td className="p-4 lg:p-8 text-primary font-bold">15 Minutos (Automação)</td>
                  </tr>
                  <tr className="border-t border-white/10 bg-white/5">
                    <td className="p-4 lg:p-8 font-bold border-r border-white/10">Receita Recuperada</td>
                    <td className="p-4 lg:p-8 opacity-50">Zero (Esquecimento)</td>
                    <td className="p-4 lg:p-8 text-primary font-bold">R$ 300 - R$ 900+ Extras</td>
                  </tr>
                  <tr className="border-t border-white/10">
                    <td className="p-4 lg:p-8 font-bold border-r border-white/10">Imagem Profissional</td>
                    <td className="p-4 lg:p-8 opacity-50 italic">"Amadora"</td>
                    <td className="p-4 lg:p-8 text-primary font-bold uppercase tracking-widest text-[10px] lg:text-sm">Premium / Expert</td>
                  </tr>
                  <tr className="border-t border-white/10 bg-white/5">
                    <td className="p-4 lg:p-8 font-bold border-r border-white/10">Segurança Jurídica</td>
                    <td className="p-4 lg:p-8 opacity-50">
                      <div className="flex items-center gap-2"><X className="w-4 h-4 text-red-500" /> Inexistente</div>
                    </td>
                    <td className="p-4 lg:p-8 text-primary font-bold">
                      <div className="flex items-center gap-2"><Check className="w-4 h-4" /> Total</div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-center px-4 lg:px-0">
            <p className="text-primary font-serif italic text-xl lg:text-2xl font-bold">
              "Uma única cliente recuperada já cobre o seu investimento."
            </p>
          </div>
        </div>
      </section>

      {/* --- 5. Oferta Irresistível (Pricing) --- */}
      <section id="preco" className="py-24 px-6 md:py-32">
        <div className="container mx-auto max-w-md">
          <div className="bg-card rounded-[40px] p-8 md:p-10 shadow-2xl border-4 border-primary/20 relative animate-in zoom-in duration-1000">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white px-6 py-1.5 rounded-full font-bold text-[10px] uppercase tracking-[0.2em] shadow-lg">
              Oferta Irresistível
            </div>

            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-graphite">Plano Fundadora MVP</h2>
              <p className="text-graphite/40 font-sans text-xs">Acesso completo à plataforma, suporte prioritário e novos recursos vitalícios.</p>

              <div className="py-6 flex flex-col items-center">
                <div className="text-graphite/40 text-[10px] line-through">De R$ 89,90/mês</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold font-serif text-graphite">R$</span>
                  <span className="text-6xl md:text-7xl font-serif font-bold text-graphite tracking-tighter">49</span>
                  <span className="text-xl font-bold font-serif text-graphite">,90/mês</span>
                </div>
              </div>

              <div className="space-y-3 text-left pb-6">
                {[
                  'Agenda Inteligente 24/7',
                  'Automação de Retenção (WhatsApp)',
                  'Clientes e Prontuários Ilimitados',
                  'Dashboard de Performance e ROI',
                  'Selo de Profissional Fundadora Gracely'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 font-sans text-graphite/70 font-medium text-xs">
                    <Check className="w-4 h-4 text-green-500" />
                    {item}
                  </div>
                ))}
              </div>

              <Button asChild className="w-full h-auto whitespace-normal bg-primary text-white hover:bg-primary/90 rounded-2xl py-6 text-lg font-bold shadow-xl shadow-primary/30 transition-all active:scale-95">
                <Link to="/sign-up">Quero ser Fundadora</Link>
              </Button>

              <div className="pt-6 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 text-rose-500 font-bold text-xs animate-pulse">
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  Apenas para as primeiras 20 profissionais.
                </div>
                <p className="text-graphite/30 text-[10px] text-center max-w-[180px]">
                  Após atingirmos a cota, o valor será reajustado para R$ 89,90/mês.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="py-20 bg-background border-t px-6 text-center space-y-8">
        <div className="flex flex-col items-center justify-center gap-4">
          <img src={logo} alt="Gracely Logo" className="h-16 object-contain opacity-80" />
        </div>
        <p className="text-graphite/40 text-xs font-sans tracking-widest uppercase">
          © 2026 Gracely — Todos os direitos reservados.
        </p>
        <div className="text-graphite/20 font-serif italic text-sm">
          Beauty sustained by grace.
        </div>
      </footer>

    </div>
  );
}