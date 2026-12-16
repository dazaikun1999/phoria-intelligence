import React, { useState, useEffect } from 'react';
import { Search, Lock, Sun, Moon, Clock, X, ArrowUpRight } from 'lucide-react';
import { CharacterItem, AnimeRadarItem } from '../types/index.ts';

interface TopHeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLockTerminal: () => void;
  characters: CharacterItem[];
  animeList: AnimeRadarItem[];
  onSelectCharacter?: (char: CharacterItem) => void;
  onSelectAnime?: (anime: AnimeRadarItem) => void;
  onNavigateTab?: (tab: any) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  theme,
  onToggleTheme,
  onLockTerminal,
  characters,
  animeList,
  onSelectCharacter,
  onSelectAnime,
  onNavigateTab
}) => {
  const [bstTime, setBstTime] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Dynamic live Bangladesh Standard Time (UTC+6)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Dhaka',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      };
      const formatted = new Intl.DateTimeFormat('en-GB', options).format(now);
      setBstTime(`${formatted} BST`);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter results across characters and anime
  const filteredCharacters = searchQuery.trim()
    ? characters.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.anime.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 4)
    : [];

  const filteredAnime = searchQuery.trim()
    ? animeList.filter(a => 
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.studio && a.studio.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 3)
    : [];

  const hasResults = filteredCharacters.length > 0 || filteredAnime.length > 0;

  return (
    <header className="sticky top-0 z-30 w-full transition-colors duration-500">
      <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10 py-6 flex items-center justify-between gap-6">
        {/* Master Search Pill */}
        <div className="relative flex-1 max-w-xl">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search anime radar, characters, merchandise..."
              className="w-full pl-11 pr-10 py-2.5 text-sm rounded-full bg-white/80 border border-white/90 text-slate-900 placeholder:text-slate-400 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white dark:placeholder:text-slate-500 shadow-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-400/40 transition-all duration-300"
              aria-label="Master Search"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
                className="absolute right-3.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Master Search Dropdown */}
          {showSearchResults && searchQuery.trim() && (
            <div 
              className="absolute top-full left-0 right-0 mt-2 p-4 rounded-3xl border border-white/90 dark:border-slate-800 shadow-2xl backdrop-blur-2xl bg-white/95 dark:bg-[#0f1422]/95 z-50 text-slate-800 dark:text-slate-200"
            >
              {!hasResults ? (
                <div className="text-center py-4 text-xs text-slate-400 font-mono">
                  No matching anime or characters found for "{searchQuery}"
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredCharacters.length > 0 && (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2 px-2">
                        Characters Watchlist
                      </div>
                      <div className="space-y-1.5">
                        {filteredCharacters.map(char => (
                          <button
                            key={char.id}
                            type="button"
                            onClick={() => {
                              onSelectCharacter?.(char);
                              onNavigateTab?.('watchlist');
                              setShowSearchResults(false);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition-colors hover:bg-purple-50 dark:hover:bg-slate-800/60"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900 dark:text-white">{char.name}</span>
                              <span className="text-slate-500 dark:text-slate-400">({char.anime})</span>
                            </div>
                            <span className="font-mono text-purple-600 dark:text-purple-400 font-bold tabular-nums">
                              {char.opportunityScore} pts
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {filteredAnime.length > 0 && (
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 px-2">
                        Anime Radar
                      </div>
                      <div className="space-y-1.5">
                        {filteredAnime.map(anime => (
                          <button
                            key={anime.id}
                            type="button"
                            onClick={() => {
                              onSelectAnime?.(anime);
                              onNavigateTab?.('anime-radar');
                              setShowSearchResults(false);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-xs transition-colors hover:bg-indigo-50 dark:hover:bg-slate-800/60"
                          >
                            <span className="font-medium truncate max-w-[260px] text-slate-900 dark:text-white">{anime.title}</span>
                            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              MAL {anime.malScore}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Controls: BST Live Clock Pill, Relock Button, & Icon-only Theme Switcher */}
        <div className="flex items-center gap-3">
          {/* Bangladesh Standard Time (BST) Live Clock Pill */}
          <div className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-white/90 text-slate-700 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 backdrop-blur-md text-xs font-medium shadow-sm">
            <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span className="font-mono tabular-nums">{bstTime || 'Loading BST...'}</span>
          </div>

          {/* Relock Button */}
          <button
            type="button"
            onClick={onLockTerminal}
            className="p-3 rounded-full bg-white/80 border border-white/90 text-slate-600 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md transition-all duration-300 shadow-sm flex items-center justify-center cursor-pointer"
            title="Lock Intelligence Hub"
            aria-label="Lock Hub"
          >
            <Lock className="w-4 h-4" />
          </button>

          {/* Functional Icon-only Theme Switcher (Toggling Luminous White Glass & Deep Obsidian Notion) */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-3 rounded-full bg-white/80 border border-white/90 text-purple-600 dark:bg-slate-900/80 dark:border-slate-800 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md transition-all duration-500 ease-in-out shadow-sm flex items-center justify-center cursor-pointer"
            title={theme === 'light' ? 'Switch to All Dark Notion Theme' : 'Switch to Luminous Versa UI Glass Theme'}
            aria-label={theme === 'light' ? 'Switch to All Dark Notion Theme' : 'Switch to Luminous Versa UI Glass Theme'}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 transition-transform duration-500 rotate-0 hover:-rotate-12" />
            ) : (
              <Sun className="w-4 h-4 transition-transform duration-500 rotate-0 hover:rotate-45" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
