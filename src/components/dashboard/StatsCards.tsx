import { ChevronRight, type LucideIcon } from 'lucide-react';

interface Stat {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
  color: string;
  trend?: string;
  trendType?: 'positive' | 'neutral' | 'negative';
}

interface StatsCardsProps {
  stats: Stat[];
  onStatClick?: (index: number) => void;
}

export function StatsCards({ stats, onStatClick }: StatsCardsProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`bg-card p-6 rounded-3xl shadow-sm border border-foreground/5 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group text-foreground flex flex-col justify-between h-full ${onStatClick ? 'cursor-pointer select-none' : ''}`}
          onClick={() => onStatClick?.(i)}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
              <ChevronRight className="w-4 h-4 text-muted-foreground/10 group-hover:text-muted-foreground/20 transition-colors" />
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-serif font-bold tracking-tight">{stat.value}</p>
              {stat.trend && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${stat.trendType === 'positive' ? 'bg-emerald-500/10 text-emerald-500' :
                  stat.trendType === 'negative' ? 'bg-destructive/10 text-destructive' :
                    'bg-muted text-muted-foreground'
                  }`}>
                  {stat.trend}
                </span>
              )}
            </div>
            <p className="text-sm font-sans text-muted-foreground mt-1">{stat.label}</p>
          </div>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/50 mt-4">{stat.sub}</p>
        </div>
      ))}
    </section>
  );
}
