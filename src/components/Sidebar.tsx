import React from 'react';
import { 
  LayoutDashboard, 
  Radio, 
  Award, 
  Activity, 
  Coins, 
  Flame, 
  Sparkles,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { TabType } from '../types/index.ts';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onLockTerminal?: () => void;
  theme: 'dark' | 'light';
  counts: {
    radarCount: number;
    watchlistCount: number;
    pulseSignalsCount: number;
    emergingCount: number;
    competitorPricesCount: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onLockTerminal,
  theme,
  counts
}) => {
  const navItems = [
    {
      id: 'overview' as TabType,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: undefined
    },
    {
      id: 'anime-radar' as TabType,
      label: 'Anime Radar',
      icon: Radio,
      badge: counts.radarCount
    },
    {
      id: 'watchlist' as TabType,
      label: 'Characters Watchlist',
      icon: Award,
      badge: counts.watchlistCount
    },
    {
      id: 'fan-pulse' as TabType,
      label: 'Fan Pulse',
      icon: Activity,
      badge: counts.emergingCount > 0 ? `+${counts.emergingCount}` : undefined
    },
    {
      id: 'competitor-watch' as TabType,
      label: 'Competitor Price Watch',
      icon: Coins,
      badge: counts.competitorPricesCount
    },
    {
      id: 'news-trends' as TabType,
      label: 'Anime News & Trends',
      icon: Flame,
      badge: 'Hot'
    }
  ];

  return (
    <aside 
      className="bg-white/70 border-r border-white/80 dark:bg-[#0b0f19]/80 dark:border-slate-800/80 backdrop-blur-2xl w-64 min-h-screen p-6 transition-colors duration-500 flex flex-col justify-between shrink-0 rounded-3xl md:rounded-r-3xl md:rounded-l-none"
    >
      <div className="space-y-6">
        {/* Brand card ("Phoria Hub") */}
        <div className="bg-white/80 border border-white/90 text-slate-900 dark:bg-slate-900/70 dark:border-slate-800 dark:text-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-purple-500/20 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 font-sans">
              <span>Phoria</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-semibold uppercase tracking-wider">
                Hub
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Anime Market Intelligence
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 pb-1">
            Intelligence Modules
          </div>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white text-purple-700 shadow-sm border border-purple-100/80 dark:bg-purple-600 dark:text-white dark:border-transparent dark:shadow-[0_0_15px_rgba(147,51,234,0.3)] rounded-xl px-4 py-2.5 font-semibold text-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/50 rounded-xl px-4 py-2.5 font-medium transition-all text-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-purple-600 dark:text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                  }`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                    isActive
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-white'
                      : 'bg-white/60 text-slate-500 border border-white/60 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: System Status Badge ("Live Intelligence Online") and functional Lock button */}
      <div className="pt-6 space-y-3 border-t border-white/60 dark:border-slate-800/80">
        <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-white/80 dark:border-slate-800/80 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Live Intelligence Online
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Dhaka & Chittagong import telemetry active
          </p>
        </div>

        {onLockTerminal && (
          <button
            type="button"
            onClick={onLockTerminal}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white/60 dark:bg-slate-900/60 hover:bg-white/90 dark:hover:bg-slate-800 border border-white/80 dark:border-slate-800 transition-all shadow-sm cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Terminal</span>
          </button>
        )}
      </div>
    </aside>
  );
};
