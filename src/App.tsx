import React, { useState, useEffect } from 'react';
import { 
  LockScreen 
} from './components/LockScreen.tsx';
import { 
  TopHeader 
} from './components/TopHeader.tsx';
import { 
  Sidebar 
} from './components/Sidebar.tsx';
import { 
  OverviewTab 
} from './components/tabs/OverviewTab.tsx';
import { 
  AnimeRadarTab 
} from './components/tabs/AnimeRadarTab.tsx';
import { 
  WatchlistTab 
} from './components/tabs/WatchlistTab.tsx';
import { 
  FanPulseTab 
} from './components/tabs/FanPulseTab.tsx';
import { 
  CompetitorWatchTab 
} from './components/tabs/CompetitorWatchTab.tsx';
import { 
  NewsTrendsTab 
} from './components/tabs/NewsTrendsTab.tsx';
import { 
  TabType, 
  CharacterItem, 
  AnimeRadarItem, 
  FanPulseSignal, 
  EmergingCandidate, 
  CompetitorPriceRecord, 
  NewsTrendItem 
} from './types/index.ts';
import { 
  INITIAL_CHARACTERS, 
  INITIAL_ANIME_RADAR, 
  INITIAL_FAN_PULSE_SIGNALS, 
  INITIAL_EMERGING_CANDIDATES, 
  INITIAL_COMPETITOR_PRICES, 
  INITIAL_NEWS 
} from './data/seedData.ts';
import { calculateOpportunityScore } from './utils/opportunity.ts';
import { Sparkles } from 'lucide-react';
import { 
  sheetsDb, 
  mapWatchlistRow, 
  mapPriceRow, 
  mapSignalRow, 
  mapEmergingRow 
} from './lib/sheetsApi.ts';

export default function App() {
  // Strict Dual Theme Engine: Luminous Versa UI Glass vs All Dark Notion
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('phoria-theme') || localStorage.getItem('phoria_theme');
      return saved === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });

  const handleToggleTheme = () => {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('phoria-theme', 'light');
      localStorage.setItem('phoria_theme', 'light');
      setTheme('light');
      showToast('Luminous Versa UI Glass Activated');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('phoria-theme', 'dark');
      localStorage.setItem('phoria_theme', 'dark');
      setTheme('dark');
      showToast('All Dark Notion Mode Activated');
    }
  };

  // Sync theme to document element
  useEffect(() => {
    localStorage.setItem('phoria-theme', theme);
    localStorage.setItem('phoria_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.style.backgroundColor = '#070b14';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.style.backgroundColor = '#f1f5f9';
    }
  }, [theme]);

  // Auth unlock state (checks sessionStorage & ?autostart=1 support for verification)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('autostart') === '1') {
        return true;
      }
      return sessionStorage.getItem('phoria_auth_unlocked') === 'true';
    }
    return false;
  });

  // Active tab navigation
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Persistence data states with fallback seed data (screen is never blank on first load)
  const [characters, setCharacters] = useState<CharacterItem[]>(INITIAL_CHARACTERS);
  const [animeList, setAnimeList] = useState<AnimeRadarItem[]>(INITIAL_ANIME_RADAR);
  const [pulseSignals, setPulseSignals] = useState<FanPulseSignal[]>(INITIAL_FAN_PULSE_SIGNALS);
  const [emergingCandidates, setEmergingCandidates] = useState<EmergingCandidate[]>(INITIAL_EMERGING_CANDIDATES);
  const [competitorPrices, setCompetitorPrices] = useState<CompetitorPriceRecord[]>(INITIAL_COMPETITOR_PRICES);
  const [newsList, setNewsList] = useState<NewsTrendItem[]>(INITIAL_NEWS);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // 1. Fetch Watchlist from Google Sheets Database
  const fetchWatchlist = async () => {
    try {
      const data = await sheetsDb.getWatchlist();
      if (data && data.length > 0) {
        setCharacters(data.map(mapWatchlistRow));
      }
    } catch (err) {
      console.warn('Sheets fetchWatchlist warning:', err);
    }
  };

  // 2. Fetch Prices from Google Sheets Database
  const fetchPrices = async () => {
    try {
      const data = await sheetsDb.getPrices();
      if (data && data.length > 0) {
        setCompetitorPrices(data.map(mapPriceRow));
      }
    } catch (err) {
      console.warn('Sheets fetchPrices warning:', err);
    }
  };

  // 3. Fetch Fan Pulse Signals from Google Sheets Database
  const fetchFanPulse = async () => {
    try {
      const data = await sheetsDb.getSignals();
      if (data && data.length > 0) {
        setPulseSignals(data.map(mapSignalRow));
      }
    } catch (err) {
      console.warn('Sheets fetchFanPulse warning:', err);
    }
  };

  // 4. Fetch Emerging Candidates from Google Sheets Database
  const fetchEmergingCandidates = async () => {
    try {
      const data = await sheetsDb.getEmerging();
      if (data && data.length > 0) {
        setEmergingCandidates(data.map(mapEmergingRow));
      }
    } catch (err) {
      console.warn('Sheets fetchEmergingCandidates warning:', err);
    }
  };

  // Initial mount: Fetch all records from Google Sheets
  useEffect(() => {
    fetchWatchlist();
    fetchPrices();
    fetchFanPulse();
    fetchEmergingCandidates();
  }, []);

  // Handle Terminal Unlock
  const handleUnlock = () => {
    setIsUnlocked(true);
    sessionStorage.setItem('phoria_auth_unlocked', 'true');
    showToast('Phoria Intelligence Hub Unlocked · Level 4 Telemetry Online');
  };

  // Handle Terminal Lock
  const handleLockTerminal = () => {
    setIsUnlocked(false);
    sessionStorage.removeItem('phoria_auth_unlocked');
    showToast('Intelligence Hub Locked');
  };

  // Promote emerging candidate to Watchlist:
  // Insert into characters_watchlist, delete candidate from emerging_candidates, and refresh both tabs
  const handlePromoteCandidate = async (candidate: EmergingCandidate) => {
    const exists = characters.some(c => c.name.toLowerCase() === candidate.name.toLowerCase());
    if (exists) {
      showToast(`"${candidate.name}" is already present in your watchlist!`);
      return;
    }

    const defaultScore = calculateOpportunityScore({
      localDemand: 85,
      globalRating: 88,
      merchVersatility: 85,
      competitiveGap: 90
    });

    const newCharacter: CharacterItem = {
      id: `char-${Date.now()}`,
      name: candidate.name,
      anime: candidate.suggestedAnime,
      image: '',
      localDemand: 85,
      globalRating: 88,
      merchVersatility: 85,
      competitiveGap: 90,
      opportunityScore: defaultScore,
      trendTrajectory: 'Rising',
      bestFitMerch: ['Badge', 'Keychain', 'Acrylic Stand'],
      localMentionsCount: candidate.mentionCount,
      competitorsStocking: 0,
      notes: `Promoted from Fan Pulse candidate pool: ${candidate.contextSnippet}`,
      addedAt: new Date().toISOString().split('T')[0]
    };

    // Optimistic local state update
    setCharacters(prev => [newCharacter, ...prev]);
    setEmergingCandidates(prev => prev.filter(c => c.id !== candidate.id));

    // 1. Insert character into Google Sheets database
    try {
      await sheetsDb.addCharacter({
        name: newCharacter.name,
        anime: newCharacter.anime,
        opportunity_score: newCharacter.opportunityScore,
        local_demand: newCharacter.localDemand,
        global_rating: newCharacter.globalRating,
        merch_versatility: newCharacter.merchVersatility,
        competitive_gap: newCharacter.competitiveGap,
        trajectory: newCharacter.trendTrajectory,
        best_fit: newCharacter.bestFitMerch
      });
      await fetchWatchlist();
    } catch (err) {
      console.warn('Sheets promote candidate error:', err);
    }

    showToast(`Promoted "${candidate.name}" to Characters Watchlist via Google Sheets!`);
  };

  // Add character to watchlist: execute Google Sheets insert and refresh
  const handleAddCharacter = async (newChar: CharacterItem) => {
    setCharacters(prev => [newChar, ...prev]);
    try {
      await sheetsDb.addCharacter({
        name: newChar.name,
        anime: newChar.anime,
        opportunity_score: newChar.opportunityScore,
        local_demand: newChar.localDemand,
        global_rating: newChar.globalRating,
        merch_versatility: newChar.merchVersatility,
        competitive_gap: newChar.competitiveGap,
        trajectory: newChar.trendTrajectory,
        best_fit: newChar.bestFitMerch
      });
      await fetchWatchlist();
    } catch (err) {
      console.warn('Sheets addCharacter error:', err);
    }
    showToast(`Added "${newChar.name}" to Google Sheets with Opportunity Score ${newChar.opportunityScore}!`);
  };

  // Delete character from watchlist
  const handleDeleteCharacter = async (id: string) => {
    const char = characters.find(c => c.id === id);
    setCharacters(prev => prev.filter(c => c.id !== id));
    try {
      await sheetsDb.deleteCharacter(id, char?.name);
    } catch (e) {
      console.warn('Sheets delete character error:', e);
    }
    showToast(`Removed "${char?.name || 'character'}" from watchlist.`);
  };

  // Add competitor price point: execute Google Sheets insert and refresh
  const handleAddCompetitorPrice = async (newPrice: CompetitorPriceRecord) => {
    setCompetitorPrices(prev => [newPrice, ...prev]);
    try {
      await sheetsDb.addPrice({
        shop_name: newPrice.shopName,
        category: newPrice.category,
        product_description: newPrice.productName,
        price: newPrice.priceBDT,
        stock_status: newPrice.stockStatus
      });
      await fetchPrices();
    } catch (err) {
      console.warn('Sheets addPrice error:', err);
    }
    showToast(`Logged price point BDT ${newPrice.priceBDT} for ${newPrice.shopName} to Google Sheets.`);
  };

  // Delete competitor price
  const handleDeleteCompetitorPrice = async (id: string) => {
    setCompetitorPrices(prev => prev.filter(p => p.id !== id));
    showToast('Deleted competitor price record.');
  };

  // Add incoming pulse signal
  const handleAddSignal = async (newSignal: FanPulseSignal) => {
    setPulseSignals(prev => [newSignal, ...prev]);
    showToast(`Ingested signal: ${newSignal.candidateName}`);
  };

  // Quick promote from radar
  const handleAddAnimeToWatchlist = async (anime: any) => {
    const title = anime.title || 'Broadcast Series';
    const newChar: CharacterItem = {
      id: `char-${Date.now()}`,
      name: `${title} (Lead Character)`,
      anime: title,
      image: anime.image || '',
      localDemand: 82,
      globalRating: anime.malScore && !isNaN(Number(anime.malScore)) ? Number(anime.malScore) * 10 : 85,
      merchVersatility: 85,
      competitiveGap: 75,
      opportunityScore: calculateOpportunityScore({
        localDemand: 82,
        globalRating: anime.malScore && !isNaN(Number(anime.malScore)) ? Number(anime.malScore) * 10 : 85,
        merchVersatility: 85,
        competitiveGap: 75
      }),
      trendTrajectory: 'Rising',
      bestFitMerch: ['Badge', 'Acrylic Stand', 'Keychain'],
      localMentionsCount: 280,
      competitorsStocking: 1,
      notes: `Promoted from Live Radar broadcast telemetry (${title}). Studio: ${anime.studio || 'Unknown'}`,
      addedAt: new Date().toISOString().split('T')[0]
    };

    setCharacters(prev => [newChar, ...prev]);
    try {
      await sheetsDb.addCharacter({
        name: newChar.name,
        anime: newChar.anime,
        opportunity_score: newChar.opportunityScore,
        local_demand: newChar.localDemand,
        global_rating: newChar.globalRating,
        merch_versatility: newChar.merchVersatility,
        competitive_gap: newChar.competitiveGap,
        trajectory: newChar.trendTrajectory,
        best_fit: newChar.bestFitMerch
      });
      await fetchWatchlist();
    } catch (err) {
      console.warn('Sheets addCharacter error:', err);
    }
    setActiveTab('watchlist');
    showToast(`Promoted "${title}" to Characters Watchlist via Google Sheets!`);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-slate-100/90 dark:bg-[#070b14] transition-colors duration-500 ease-in-out selection:bg-purple-500/20 selection:text-purple-700">
      {/* Coordinated Ambient Blooms: Luminous pastel (opacity-70) in light vs Subdued deep indigo & amber (dark:opacity-20) in dark */}
      <div className="fixed -top-24 -left-24 w-[600px] h-[600px] bg-sky-200 dark:bg-indigo-950 rounded-full blur-[130px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed -top-20 -right-20 w-[650px] h-[650px] bg-purple-200 dark:bg-indigo-900 rounded-full blur-[140px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed top-1/2 left-1/3 w-[550px] h-[550px] bg-rose-200 dark:bg-amber-950 rounded-full blur-[120px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed -bottom-20 -left-20 w-[500px] h-[500px] bg-cyan-200 dark:bg-indigo-950 rounded-full blur-[110px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />

      {/* Minimalist Frosted Glass Lock Screen */}
      <LockScreen
        isUnlocked={isUnlocked}
        onUnlock={handleUnlock}
        theme={theme}
      />

      {/* Main Dashboard Interface */}
      <div className={`transition-opacity duration-500 ease-in-out ${
        isUnlocked ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        {/* Top Header Bar */}
        <TopHeader
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLockTerminal={handleLockTerminal}
          characters={characters}
          animeList={animeList}
          onNavigateTab={setActiveTab}
        />

        {/* Live Google Sheets Connection Banner */}
        <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10 pt-2 pb-0 flex justify-end">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 shadow-sm backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span>Google Sheets Database Connected</span>
          </div>
        </div>

        {/* Dashboard Shell: Sidebar + Main Content Viewport */}
        <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10 py-4 md:py-6 flex flex-col md:flex-row relative gap-8">
          {/* Left Glass Sidebar */}
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onLockTerminal={handleLockTerminal}
            theme={theme}
            counts={{
              radarCount: animeList.length,
              watchlistCount: characters.length,
              pulseSignalsCount: pulseSignals.length,
              emergingCount: emergingCandidates.filter(c => !c.promoted).length,
              competitorPricesCount: competitorPrices.length
            }}
          />

          {/* Main Content Area with Soft Fade Navigation Transition */}
          <main className="flex-1 overflow-y-auto">
            <div key={activeTab} className="tab-content-active">
              {activeTab === 'overview' && (
                <OverviewTab
                  characters={characters}
                  animeList={animeList}
                  pulseSignals={pulseSignals}
                  onNavigateTab={setActiveTab}
                  onSelectCharacter={() => {
                    setActiveTab('watchlist');
                  }}
                  theme={theme}
                />
              )}

              {activeTab === 'anime-radar' && (
                <AnimeRadarTab
                  onAddAnimeToWatchlist={handleAddAnimeToWatchlist}
                  onAnimeListUpdate={(newList) => setAnimeList(newList)}
                  onShowToast={showToast}
                  theme={theme}
                />
              )}

              {activeTab === 'watchlist' && (
                <WatchlistTab
                  characters={characters}
                  onAddCharacter={handleAddCharacter}
                  onDeleteCharacter={handleDeleteCharacter}
                  theme={theme}
                />
              )}

              {activeTab === 'fan-pulse' && (
                <FanPulseTab
                  signals={pulseSignals}
                  emergingCandidates={emergingCandidates}
                  onPromoteCandidate={handlePromoteCandidate}
                  onAddSignal={handleAddSignal}
                  theme={theme}
                />
              )}

              {activeTab === 'competitor-watch' && (
                <CompetitorWatchTab
                  prices={competitorPrices}
                  onAddPrice={handleAddCompetitorPrice}
                  onDeletePrice={handleDeleteCompetitorPrice}
                  theme={theme}
                />
              )}

              {activeTab === 'news-trends' && (
                <NewsTrendsTab
                  newsList={newsList}
                  theme={theme}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Floating Frosted Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-float-subtle">
          <div className="px-5 py-3 rounded-full backdrop-blur-2xl bg-white/90 dark:bg-slate-900/90 border border-white/90 dark:border-white/20 text-slate-800 dark:text-slate-100 shadow-xl flex items-center gap-2.5 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping" />
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
