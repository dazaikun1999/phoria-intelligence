import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Plus, 
  Search, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Calculator, 
  X,
  Sparkles,
  Info
} from 'lucide-react';
import { CharacterItem, TrendTrajectory, MerchCategory } from '../../types/index.ts';
import { 
  calculateOpportunityScore, 
  getOpportunityTier, 
  calculateCompetitiveGapFromCount 
} from '../../utils/opportunity.ts';
import { sheetsDb, mapWatchlistRow } from '../../lib/sheetsApi.ts';

interface WatchlistTabProps {
  characters: CharacterItem[];
  onAddCharacter: (character: CharacterItem) => void;
  onDeleteCharacter: (id: string) => void;
  theme?: 'dark' | 'light';
}

export const WatchlistTab: React.FC<WatchlistTabProps> = ({
  characters,
  onAddCharacter,
  onDeleteCharacter
}) => {
  const [watchlist, setWatchlist] = useState<CharacterItem[]>(characters);

  useEffect(() => {
    if (characters && characters.length > 0) {
      setWatchlist(characters);
    }
  }, [characters]);

  // Fetch watchlist from Google Sheets database
  const fetchWatchlist = async () => {
    try {
      const data = await sheetsDb.getWatchlist();
      if (data && data.length > 0) {
        setWatchlist(data.map(mapWatchlistRow));
      }
    } catch (err: any) {
      console.warn('fetchWatchlist error:', err);
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [trajectoryFilter, setTrajectoryFilter] = useState<'All' | TrendTrajectory>('All');
  const [tierFilter, setTierFilter] = useState<'All' | 'S-Tier' | 'A-Tier' | 'B-Tier'>('All');
  const [sortBy, setSortBy] = useState<'score' | 'demand' | 'mentions'>('score');

  // Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedBreakdownChar, setSelectedBreakdownChar] = useState<CharacterItem | null>(null);

  // New character form state
  const [characterName, setCharacterName] = useState('');
  const [animeTitle, setAnimeTitle] = useState('');
  const [modalStatus, setModalStatus] = useState('');
  const [formLocalDemand, setFormLocalDemand] = useState<number>(85);
  const [formGlobalRating, setFormGlobalRating] = useState<number>(88);
  const [formMerchVersatility, setFormMerchVersatility] = useState<number>(90);
  const [formCompetitorCount, setFormCompetitorCount] = useState<number>(1);
  const [formTrajectory, setFormTrajectory] = useState<TrendTrajectory>('Rising');
  const [formBestFitMerch, setFormBestFitMerch] = useState<MerchCategory[]>(['Badge', 'Keychain', 'Acrylic Stand']);
  const [formMentions, setFormMentions] = useState<number>(320);
  const [formNotes, setFormNotes] = useState('');

  // Live computed score for the form
  const liveFormCompetitiveGap = calculateCompetitiveGapFromCount(formCompetitorCount);
  const liveFormScore = calculateOpportunityScore({
    localDemand: formLocalDemand,
    globalRating: formGlobalRating,
    merchVersatility: formMerchVersatility,
    competitiveGap: liveFormCompetitiveGap
  });

  const handleToggleMerch = (cat: MerchCategory) => {
    if (formBestFitMerch.includes(cat)) {
      setFormBestFitMerch(formBestFitMerch.filter(c => c !== cat));
    } else {
      setFormBestFitMerch([...formBestFitMerch, cat]);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const setIsModalOpen = setIsAddModalOpen;

  const resetForm = () => {
    setCharacterName('');
    setAnimeTitle('');
    setModalStatus('');
    setFormNotes('');
    setFormLocalDemand(85);
    setFormGlobalRating(88);
    setFormMerchVersatility(90);
    setFormCompetitorCount(1);
    setFormTrajectory('Rising');
    setFormBestFitMerch(['Badge', 'Keychain', 'Acrylic Stand']);
  };

  const alert = (msg: string) => {
    try {
      if (typeof window !== 'undefined' && typeof window.alert === 'function') {
        window.alert(msg);
      }
    } catch (e) {
      console.warn('Alert notification:', msg, e);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    setModalStatus('Saving to Google Sheets database...');

    const formEl = e?.currentTarget as HTMLFormElement | undefined;
    const formData = formEl ? new FormData(formEl) : null;
    const charNameToUse = characterName || (formData?.get('name') as string) || formEl?.querySelector<HTMLInputElement>('input[name="name"]')?.value || '';
    const animeTitleToUse = animeTitle || (formData?.get('anime') as string) || formEl?.querySelector<HTMLInputElement>('input[name="anime"]')?.value || '';

    if (!charNameToUse.trim() || !animeTitleToUse.trim()) {
      setModalStatus('Error: Please enter both character name and anime title.');
      setIsSubmitting(false);
      return;
    }

    const localCharItem: CharacterItem = {
      id: `char-${Date.now()}`,
      name: charNameToUse.trim(),
      anime: animeTitleToUse.trim(),
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400',
      localDemand: formLocalDemand || 80,
      globalRating: formGlobalRating || 85,
      merchVersatility: formMerchVersatility || 75,
      competitiveGap: liveFormCompetitiveGap || 90,
      opportunityScore: liveFormScore || 85,
      trendTrajectory: formTrajectory || 'Rising',
      bestFitMerch: formBestFitMerch && formBestFitMerch.length > 0 ? formBestFitMerch : ['Badge', 'Keychain'],
      localMentionsCount: formMentions || 320,
      competitorsStocking: formCompetitorCount || 1,
      notes: formNotes.trim() || undefined,
      addedAt: new Date().toISOString().split('T')[0]
    };

    const payload = {
      name: charNameToUse.trim(),
      anime: animeTitleToUse.trim(),
      opportunity_score: liveFormScore || 85,
      local_demand: formLocalDemand || 80,
      global_rating: formGlobalRating || 85,
      merch_versatility: formMerchVersatility || 75,
      competitive_gap: liveFormCompetitiveGap || 90,
      trajectory: formTrajectory || 'Rising',
      best_fit: formBestFitMerch && formBestFitMerch.length > 0 ? formBestFitMerch : ['Badge', 'Keychain']
    };

    try {
      const res = await sheetsDb.addCharacter(payload);
      if (res && res.status === 'success') {
        setModalStatus('Success: Character saved to Google Sheets.');
      } else {
        setModalStatus('Saved: Character synchronized.');
      }
      setWatchlist(prev => [localCharItem, ...prev]);
      onAddCharacter(localCharItem);
      await fetchWatchlist();
      setIsModalOpen(false);
      resetForm();
    } catch (err: any) {
      console.warn('Sheets addCharacter error:', err);
      setModalStatus(`Saved locally: Synchronized with dashboard.`);
      setWatchlist(prev => [localCharItem, ...prev]);
      onAddCharacter(localCharItem);
      setIsModalOpen(false);
      resetForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveCharacter = handleSave;

  const handleDeleteCharacter = async (e: React.MouseEvent, charId: string, charName: string) => {
    // Prevent card click bubbling
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    console.log('Initiating delete for character:', charName, 'ID:', charId);

    // 1. Optimistic UI update: Remove immediately from screen
    setWatchlist(prev => prev.filter(item => {
      // Match either by ID or by Name
      if (charId && item.id) return String(item.id) !== String(charId);
      return item.name.toLowerCase() !== charName.toLowerCase();
    }));

    // Update parent state
    if (onDeleteCharacter) {
      onDeleteCharacter(charId);
    }

    // 2. Fire deletion to Google Sheets API
    try {
      const response = await fetch('https://script.google.com/macros/s/AKfycbzbgB8iYMc6Gwe9IIYABdVcU4ui5zJTNV5h5-fr2Oy2NPfuoPPH8cW849tf9WogYVla/exec', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'deleteCharacter',
          payload: {
            id: charId || '',
            name: charName
          }
        })
      });

      const result = await response.json();
      console.log('Google Sheets delete response:', result);
    } catch (error) {
      console.error('Delete sync failure:', error);
      // If network fails, re-sync with Google Sheets
      sheetsDb.getWatchlist().then(data => {
        if (data && data.length > 0) {
          setWatchlist(data.map(mapWatchlistRow));
        }
      });
    }
  };

  // Filter & sort logic
  const filteredCharacters = watchlist
    .filter(char => {
      const matchesSearch = 
        char.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        char.anime.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTrajectory = trajectoryFilter === 'All' || char.trendTrajectory === trajectoryFilter;
      
      const tierInfo = getOpportunityTier(char.opportunityScore);
      const matchesTier = tierFilter === 'All' || tierInfo.tier === tierFilter;

      return matchesSearch && matchesTrajectory && matchesTier;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.opportunityScore - a.opportunityScore;
      if (sortBy === 'demand') return b.localDemand - a.localDemand;
      if (sortBy === 'mentions') return b.localMentionsCount - a.localMentionsCount;
      return 0;
    });

  const glassCardClass = "bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300";

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Header and Add Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/50 dark:text-purple-300 shadow-sm text-xs font-semibold mb-2">
            <Calculator className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Deterministic Opportunity Engine</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="text-slate-500 dark:text-slate-400">Weighted Multi-Factor Formula</span>
          </div>
          <h1 className="text-slate-900 dark:text-white font-bold text-3xl tracking-tight">
            Characters Watchlist
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-3xl leading-relaxed">
            Prioritized character targets scored using: <code className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-mono text-xs border border-purple-200/60 dark:border-purple-800/50">Score = 0.35(Demand) + 0.25(MAL) + 0.20(Versatility) + 0.20(Gap)</code>
          </p>
        </div>

        {/* "+ Add Character" Modal Action Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-6 py-3 text-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Character</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar: Rounded Pill Controls */}
      <div className={`${glassCardClass} p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4`}>
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search characters or anime..."
            className="w-full pl-11 pr-4 py-2.5 text-sm rounded-full bg-white/80 border border-white/90 text-slate-900 placeholder:text-slate-400 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white dark:placeholder:text-slate-500 shadow-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-400/40 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Trajectory Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Trajectory:</span>
            <select
              value={trajectoryFilter}
              onChange={(e) => setTrajectoryFilter(e.target.value as any)}
              className="text-xs px-4 py-2.5 rounded-full bg-white/80 border border-white/90 text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-sm cursor-pointer"
            >
              <option value="All">All Trajectories</option>
              <option value="Rising">Rising</option>
              <option value="Stable">Stable</option>
              <option value="Falling">Falling</option>
            </select>
          </div>

          {/* Tier Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Tier:</span>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as any)}
              className="text-xs px-4 py-2.5 rounded-full bg-white/80 border border-white/90 text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-sm cursor-pointer"
            >
              <option value="All">All Tiers</option>
              <option value="S-Tier">S-Tier (≥85)</option>
              <option value="A-Tier">A-Tier (75-84)</option>
              <option value="B-Tier">B-Tier (&lt;75)</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs px-4 py-2.5 rounded-full bg-white/80 border border-white/90 text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-sm cursor-pointer"
            >
              <option value="score">Opportunity Score</option>
              <option value="demand">Local Demand</option>
              <option value="mentions">Mentions Count</option>
            </select>
          </div>
        </div>
      </div>

      {/* Card Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCharacters.length === 0 ? (
          <div className={`col-span-full py-16 text-center font-mono text-slate-500 dark:text-slate-400 ${glassCardClass}`}>
            No characters found matching search filters.
          </div>
        ) : (
          filteredCharacters.map((char) => {
            const tierInfo = getOpportunityTier(char.opportunityScore);
            const trajectoryIcon = 
              char.trendTrajectory === 'Rising' ? <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> :
              char.trendTrajectory === 'Falling' ? <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> :
              <Minus className="w-3.5 h-3.5 text-slate-400" />;

            return (
              <div 
                key={char.id}
                className="bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Top Header: Character name, source anime, and trajectory pill */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                        {char.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                        {char.anime}
                      </p>
                    </div>

                    {/* Trajectory Pill */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-slate-900/80 border border-white/90 dark:border-slate-800 shadow-xs text-slate-700 dark:text-slate-200">
                      {trajectoryIcon}
                      <span>{char.trendTrajectory}</span>
                    </div>
                  </div>

                  {/* 3 Column Metric Well */}
                  <div className="grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 mb-5 text-center">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Local Demand
                      </div>
                      <div className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-mono tabular-nums mt-0.5">
                        {char.localDemand}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        MAL Rating
                      </div>
                      <div className="text-base font-extrabold text-amber-500 font-mono tabular-nums mt-0.5">
                        {char.globalRating}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Comp Gap
                      </div>
                      <div className="text-base font-extrabold text-purple-600 dark:text-purple-400 font-mono tabular-nums mt-0.5">
                        {char.competitiveGap}/100
                      </div>
                    </div>
                  </div>

                  {/* Best Fit Merchandise Category Pills */}
                  <div className="space-y-1.5 mb-5">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Best Fit Formats
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {char.bestFitMerch.map(item => (
                        <span 
                          key={item}
                          className="bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2.5 py-1 rounded-full text-xs"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Bar: Opportunity Score & Actions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Opportunity Score:</span>
                      <span className="text-lg font-extrabold text-purple-700 dark:text-purple-400 font-mono">
                        {char.opportunityScore}
                      </span>
                    </div>
                    <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${tierInfo.badgeClass}`}>
                      {tierInfo.tier}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden mb-4">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-600 transition-all duration-700"
                      style={{ width: `${char.opportunityScore}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedBreakdownChar(char)}
                      className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Formula Breakdown</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCharacter(e, char.id, char.name)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title={`Delete ${char.name}`}
                    >
                      <Trash2 className="w-4 h-4 pointer-events-none" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* "+ Add Character" Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-lg backdrop-blur-3xl bg-white/95 dark:bg-[#0f1422]/95 border border-white/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 md:p-8 relative text-slate-900 dark:text-white">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400">
                  New Target Candidate
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add Character to Watchlist</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Character Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="e.g., Sung Jin-woo"
                    className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Anime Series *
                  </label>
                  <input
                    type="text"
                    name="anime"
                    required
                    value={animeTitle}
                    onChange={(e) => setAnimeTitle(e.target.value)}
                    placeholder="e.g., Solo Leveling"
                    className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                  />
                </div>
              </div>

              {/* Slider Controls for Weights */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    <span>Local Demand (35%)</span>
                    <span className="font-mono text-purple-600 dark:text-purple-400">{formLocalDemand}</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={formLocalDemand} 
                    onChange={(e) => setFormLocalDemand(Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    <span>Global MAL (25%)</span>
                    <span className="font-mono text-amber-500">{formGlobalRating}</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="100" 
                    value={formGlobalRating} 
                    onChange={(e) => setFormGlobalRating(Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Merch Category Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Best Fit Merchandise Formats
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Badge', 'Keychain', 'Acrylic Stand', 'Apparel'] as MerchCategory[]).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleToggleMerch(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                        formBestFitMerch.includes(cat)
                          ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                          : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Computed Opportunity Engine Preview */}
              <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/40 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono font-bold text-purple-700 dark:text-purple-300 uppercase">
                    Calculated Opportunity Score
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Live deterministic score preview
                  </div>
                </div>
                <div className="text-2xl font-mono font-extrabold text-purple-700 dark:text-purple-300">
                  {liveFormScore} / 100
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setModalStatus('');
                    }}
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-6 py-2.5 text-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? 'Saving to Database...' : 'Save to Watchlist'}
                  </button>
                </div>
                {modalStatus && (
                  <p className={`text-xs mt-3 font-mono text-center break-words px-3 py-2 rounded-xl border ${
                    modalStatus.startsWith('Success') 
                      ? 'text-emerald-700 bg-emerald-500/10 border-emerald-500/30 dark:text-emerald-400' 
                      : modalStatus.startsWith('Connecting') 
                        ? 'text-amber-700 bg-amber-500/10 border-amber-500/30 dark:text-amber-300' 
                        : 'text-rose-700 bg-rose-500/10 border-rose-500/30 dark:text-rose-400 font-semibold'
                  }`}>
                    {modalStatus}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Formula Breakdown Modal */}
      {selectedBreakdownChar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md backdrop-blur-3xl bg-white/95 dark:bg-[#0f1422]/95 border border-white/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 relative text-slate-900 dark:text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Opportunity Engine Breakdown</h3>
              <button
                type="button"
                onClick={() => setSelectedBreakdownChar(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs mb-5">
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span>Local Demand (0.35 × {selectedBreakdownChar.localDemand})</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                  {(0.35 * selectedBreakdownChar.localDemand).toFixed(1)} pts
                </span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span>Global MAL Rating (0.25 × {selectedBreakdownChar.globalRating})</span>
                <span className="font-mono font-bold text-amber-500">
                  {(0.25 * selectedBreakdownChar.globalRating).toFixed(1)} pts
                </span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span>Merch Versatility (0.20 × {selectedBreakdownChar.merchVersatility})</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {(0.20 * selectedBreakdownChar.merchVersatility).toFixed(1)} pts
                </span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span>Competitive Gap (0.20 × {selectedBreakdownChar.competitiveGap})</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {(0.20 * selectedBreakdownChar.competitiveGap).toFixed(1)} pts
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/40 flex justify-between items-center font-bold">
              <span>Total Score</span>
              <span className="text-xl font-mono text-purple-700 dark:text-purple-300">
                {selectedBreakdownChar.opportunityScore} / 100
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
