import React, { useState } from 'react';
import { 
  Radio, 
  Award, 
  Layers, 
  Sparkles, 
  TrendingUp, 
  ArrowUpRight, 
  Clock, 
  ChevronRight,
  Eye,
  X,
  Factory,
  DollarSign,
  PackageCheck
} from 'lucide-react';
import { 
  CharacterItem, 
  AnimeRadarItem, 
  FanPulseSignal, 
  TabType 
} from '../../types/index.ts';

interface OverviewTabProps {
  characters: CharacterItem[];
  animeList: AnimeRadarItem[];
  pulseSignals: FanPulseSignal[];
  onNavigateTab: (tab: TabType) => void;
  onSelectCharacter: (char: CharacterItem) => void;
  theme: 'dark' | 'light';
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  characters,
  animeList,
  pulseSignals,
  onNavigateTab,
  onSelectCharacter,
  theme
}) => {
  const [selectedIntelCharacter, setSelectedIntelCharacter] = useState<CharacterItem | null>(null);

  // Calculated KPIs
  const totalAnime = animeList.length;
  const totalCharacters = characters.length;
  const merchIdeasInTest = 18; // In-house active R&D prototypes
  const highOpportunityCount = characters.filter(c => c.opportunityScore > 75).length;

  // Sorted top character opportunities (top 6 for card grid)
  const topOpportunities = [...characters]
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, 6);

  // Upcoming seasonal anime
  const upcomingAnime = animeList
    .filter(a => a.status === 'Upcoming' || a.season === 'UPCOMING' || a.season === 'CURRENT')
    .slice(0, 6);

  const glassCardClass = "bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300";

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Welcome Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/50 dark:text-purple-300 shadow-sm text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Versa Intelligence Command Deck</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="text-slate-500 dark:text-slate-400">Dhaka & Regional Telemetry</span>
          </div>
          <h1 className="text-slate-900 dark:text-white font-bold text-3xl tracking-tight">
            Market Intelligence Overview
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mt-1 max-w-2xl">
            Real-time analytics, automated seasonal anime radar, and deterministic character sourcing opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('watchlist')}
          className="self-start md:self-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-5 py-2.5 text-sm transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>View All Opportunities</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Top Metric Cards (Versa UI 4-Card Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Anime Tracked */}
        <div className={glassCardClass}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Anime Tracked
            </span>
            <div className="w-10 h-10 rounded-2xl bg-purple-100/70 dark:bg-purple-950/50 flex items-center justify-center text-purple-600 dark:text-purple-300">
              <Radio className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {totalAnime}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
              Live Ingested
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">
            Active airing season & upcoming MAL series
          </p>
        </div>

        {/* Card 2: Characters on Watchlist */}
        <div className={glassCardClass}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Characters Watchlist
            </span>
            <div className="w-10 h-10 rounded-2xl bg-rose-100/70 dark:bg-rose-900/30 flex items-center justify-center text-rose-600 dark:text-rose-300">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {totalCharacters}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100/70 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40">
              Formula Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">
            Tracked with multi-factor opportunity score
          </p>
        </div>

        {/* Card 3: Merch Ideas in Test */}
        <div className={glassCardClass}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Merch Ideas In Test
            </span>
            <div className="w-10 h-10 rounded-2xl bg-sky-100/70 dark:bg-sky-900/30 flex items-center justify-center text-sky-600 dark:text-sky-300">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {merchIdeasInTest}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100/70 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/40">
              Factory R&D
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">
            Gazipur & Mirpur production prototypes
          </p>
        </div>

        {/* Card 4: High Opportunity Picks (> 75) */}
        <div className={glassCardClass}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              High Opportunity Picks
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-100/70 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-300">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl md:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {highOpportunityCount}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100/70 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
              Score &gt; 75 pts
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">
            Immediate production priority for Dhaka
          </p>
        </div>
      </div>

      {/* 2. Top Ranked Merchandise Opportunities */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span>Top Ranked Merchandise Opportunities</span>
              <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50">
                VERSA RANKING
              </span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-xs">
              High-margin candidates evaluated via local demand, MAL score, versatility, and competitor gap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('watchlist')}
            className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View Full Watchlist</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Project Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topOpportunities.map((char) => {
            const primaryCategory = char.bestFitMerch[0] || 'Badge';

            return (
              <div
                key={char.id}
                className="bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Avatar + Name + Category Tag */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-purple-100 dark:bg-purple-950/50 border-2 border-white dark:border-slate-800 shadow-sm flex items-center justify-center text-purple-700 dark:text-purple-300 font-bold shrink-0">
                        {char.image ? (
                          <img 
                            src={char.image} 
                            alt={char.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span>{char.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug line-clamp-1">
                          {char.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                          {char.anime}
                        </p>
                      </div>
                    </div>

                    <span className="bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2.5 py-1 rounded-full text-xs shrink-0">
                      {primaryCategory}
                    </span>
                  </div>

                  {/* Middle Row: Inner Metric Wells */}
                  <div className="grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 mb-5 text-center">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Score
                      </div>
                      <div className="text-base font-extrabold text-purple-700 dark:text-purple-400 font-mono tabular-nums mt-0.5">
                        {char.opportunityScore}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        BD Mentions
                      </div>
                      <div className="text-base font-extrabold text-slate-800 dark:text-slate-200 font-mono tabular-nums mt-0.5">
                        {char.localMentionsCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Global MAL
                      </div>
                      <div className="text-base font-extrabold text-amber-500 font-mono tabular-nums mt-0.5">
                        {char.globalRating}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  {/* Bottom Row: Rating bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-500 dark:text-slate-400">Opportunity Rating</span>
                      <span className="text-purple-600 dark:text-purple-400 font-mono">{char.opportunityScore}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-600 shadow-sm transition-all duration-700"
                        style={{ width: `${char.opportunityScore}%` }}
                      />
                    </div>
                  </div>

                  {/* "View Sourcing Intel" Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedIntelCharacter(char)}
                    className="w-full py-2.5 px-4 rounded-full bg-white dark:bg-slate-900/80 hover:bg-purple-50 dark:hover:bg-slate-800 border border-white/80 dark:border-slate-800 text-purple-700 dark:text-purple-300 font-semibold text-xs tracking-wide transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Sourcing Intel</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Coming Soon Seasonal Radar Widget */}
      <div className={glassCardClass}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span>Coming Soon Seasonal Radar</span>
              <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200/60 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/50">
                HORIZON CAROUSEL
              </span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-xs mt-0.5">
              Broadcast schedule to pre-order Guangzhou acrylic blanks and apparel blanks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('anime-radar')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Open Broadcasting Radar</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Horizontal Carousel */}
        <div className="flex items-stretch gap-4 overflow-x-auto pb-2 scrollbar-thin">
          {upcomingAnime.map((anime) => (
            <div
              key={anime.id}
              className="min-w-[280px] max-w-[320px] p-4 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between shrink-0 hover:bg-white/80 dark:hover:bg-slate-900/80 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200/60 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/50">
                    {anime.season || 'Upcoming'}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-amber-500">
                    ★ {anime.malScore || '8.8'}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 mb-1">
                  {anime.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {anime.synopsis || 'Broadcast series tracked for merchandise import potential.'}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                <span>Studio: {anime.studio}</span>
                <span className="text-purple-600 dark:text-purple-400 font-semibold">{anime.episodes || '12 eps'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sourcing Intel Dossier Modal */}
      {selectedIntelCharacter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="w-full max-w-xl backdrop-blur-3xl bg-white/95 dark:bg-slate-900/95 border border-white/90 dark:border-white/10 shadow-2xl rounded-3xl p-6 md:p-8 relative text-slate-900 dark:text-white">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                  <Factory className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400">
                    Phoria Manufacturing Intel
                  </span>
                  <h3 className="text-xl font-bold">{selectedIntelCharacter.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedIntelCharacter.anime}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIntelCharacter(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Spec Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                <div className="text-[10px] font-medium text-slate-400">OPPORTUNITY</div>
                <div className="text-lg font-mono font-bold text-purple-600 dark:text-purple-400">
                  {selectedIntelCharacter.opportunityScore}/100
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                <div className="text-[10px] font-medium text-slate-400">FACTORY COST</div>
                <div className="text-lg font-mono font-bold text-slate-800 dark:text-slate-200">
                  BDT 110-240
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                <div className="text-[10px] font-medium text-slate-400">PROJECTED MARGIN</div>
                <div className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  65-72%
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                <div className="text-[10px] font-medium text-slate-400">LEAD TIME</div>
                <div className="text-lg font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  7-10 Days
                </div>
              </div>
            </div>

            {/* Recommended Merch Formats */}
            <div className="mb-5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recommended Production Formats
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedIntelCharacter.bestFitMerch.map(item => (
                  <span
                    key={item}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Notes / Intelligence Summary */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-6">
              <span className="font-bold text-slate-900 dark:text-white">Field Analysis: </span>
              {selectedIntelCharacter.notes || 'High customer demand across Dhanmondi and Banani fan circles. In-house badge sets and acrylic cutouts have strong margin advantage over imports.'}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSelectedIntelCharacter(null)}
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectCharacter(selectedIntelCharacter);
                  setSelectedIntelCharacter(null);
                }}
                className="px-5 py-2.5 rounded-full text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-md shadow-purple-500/20"
              >
                Open in Watchlist Engine
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
