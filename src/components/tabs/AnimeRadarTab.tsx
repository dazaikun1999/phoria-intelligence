import React, { useState, useEffect } from 'react';
import { 
  Search, 
  RefreshCw, 
  Star, 
  Plus, 
  Info, 
  X, 
  ExternalLink, 
  Radio, 
  AlertTriangle 
} from 'lucide-react';

export interface LiveAnimeRecord {
  id: number;
  title: string;
  studio: string;
  status: string;
  genre: string;
  genres?: string[];
  episodes: string;
  broadcastTelemetry: string;
  malScore: string;
  source: string;
  url: string;
  synopsis?: string;
}

interface AnimeRadarTabProps {
  onAddAnimeToWatchlist?: (anime: any) => void;
  onAnimeListUpdate?: (list: any[]) => void;
  onShowToast?: (message: string) => void;
  theme?: 'dark' | 'light';
}

export const AnimeRadarTab: React.FC<AnimeRadarTabProps> = ({
  onAddAnimeToWatchlist,
  onAnimeListUpdate,
  onShowToast
}) => {
  const [animeList, setAnimeList] = useState<LiveAnimeRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('All');
  const [selectedAnime, setSelectedAnime] = useState<LiveAnimeRecord | null>(null);

  const fetchLiveRadarData = async (isManualRefresh = false) => {
    setIsLoading(true);
    setError(null);

    // AniList GraphQL Query: Filters exclusively for currently broadcasting anime sorted by real-time trend velocity
    const query = `
      query {
        Page(page: 1, perPage: 20) {
          media(type: ANIME, status: RELEASING, sort: [TRENDING_DESC, POPULARITY_DESC]) {
            id
            title {
              english
              romaji
            }
            studios(isMain: true) {
              nodes {
                name
              }
            }
            status
            genres
            episodes
            nextAiringEpisode {
              episode
              timeUntilAiring
            }
            averageScore
            source
            siteUrl
            description(asHtml: false)
          }
        }
      }
    `;

    try {
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ query })
      });

      if (!response.ok) throw new Error(`AniList HTTP ${response.status}`);
      
      const result = await response.json();
      const mediaList = result?.data?.Page?.media;
      if (!mediaList || !Array.isArray(mediaList)) {
        throw new Error('Malformed payload from AniList GraphQL');
      }

      const formattedAnime: LiveAnimeRecord[] = mediaList.map((anime: any) => {
        // Calculate countdown string if an episode is upcoming
        let broadcastNote = 'Airing Weekly';
        if (anime.nextAiringEpisode) {
          const days = Math.floor(anime.nextAiringEpisode.timeUntilAiring / 86400);
          broadcastNote = `Ep ${anime.nextAiringEpisode.episode} in ${days}d`;
        }

        return {
          id: anime.id,
          title: anime.title?.english || anime.title?.romaji || 'Untitled Broadcast',
          studio: anime.studios?.nodes?.[0]?.name || 'Studio Unknown',
          status: 'Airing',
          genre: anime.genres?.slice(0, 2).join(', ') || 'Anime',
          genres: anime.genres || [],
          episodes: anime.episodes ? `${anime.episodes} eps` : 'Ongoing',
          broadcastTelemetry: broadcastNote,
          malScore: anime.averageScore ? (anime.averageScore / 10).toFixed(2) : 'N/A',
          source: anime.source ? anime.source.replace(/_/g, ' ') : 'Manga',
          url: anime.siteUrl || `https://anilist.co/anime/${anime.id}`,
          synopsis: anime.description ? anime.description.replace(/<[^>]*>/g, '') : 'Currently airing seasonal broadcast series on AniList.'
        };
      });

      setAnimeList(formattedAnime);
      if (onAnimeListUpdate) {
        onAnimeListUpdate(formattedAnime);
      }
      if (isManualRefresh && onShowToast) {
        onShowToast(`Synced ${formattedAnime.length} airing anime from AniList`);
      }
    } catch (err) {
      console.error('AniList Telemetry Ingestion Failed:', err);
      setError('Live telemetry synchronization interrupted. Check connection.');
      // ZERO mock fallback rule: Never inject dummy/mock 2024 arrays
      if (isManualRefresh && onShowToast) {
        onShowToast('Live telemetry synchronization interrupted.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fire automatically on mount
  useEffect(() => {
    fetchLiveRadarData(false);
  }, []);

  // Extract unique genres across live AniList dataset
  const allGenres = Array.from(
    new Set(animeList.flatMap(a => {
      if (a.genres && a.genres.length > 0) return a.genres;
      return a.genre.split(',').map(s => s.trim());
    }))
  ).sort();

  // Filtered anime list
  const filteredList = animeList.filter(anime => {
    const matchesSearch = 
      anime.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (anime.studio && anime.studio.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesGenre = genreFilter === 'All' || 
      (anime.genres ? anime.genres.includes(genreFilter) : anime.genre.includes(genreFilter));

    return matchesSearch && matchesGenre;
  });

  const glassCardClass = "bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300";

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Header and Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          {/* Header Telemetry Badge: AniList Real-Time Global Telemetry · Airing Status Verified */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/50 dark:text-purple-300 shadow-sm text-xs font-semibold mb-2">
            <Radio className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>AniList Real-Time Global Telemetry · Airing Status Verified</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="text-slate-500 dark:text-slate-400">Limit: 20 Broadcasts</span>
          </div>
          <h1 className="text-slate-900 dark:text-white font-bold text-3xl tracking-tight">
            Anime Broadcasting Radar
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-3xl leading-relaxed">
            Real-time tracking of airing seasons and upcoming franchises to anticipate Bangladesh fan merchandise demand.
          </p>
        </div>

        {/* Functional "Refresh Radar" Pill Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => fetchLiveRadarData(true)}
            disabled={isLoading}
            className={`bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-6 py-3 text-sm transition-all flex items-center gap-2.5 cursor-pointer ${
              isLoading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Ingesting AniList Telemetry...' : 'Refresh Radar'}</span>
          </button>
        </div>
      </div>

      {/* Explicit Error Alert Banner if connection interrupted */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 flex items-center justify-between text-rose-700 dark:text-rose-300 text-xs font-medium">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>Live telemetry synchronization interrupted. Check connection.</span>
          </div>
          <button
            type="button"
            onClick={() => fetchLiveRadarData(true)}
            className="px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-colors cursor-pointer"
          >
            Retry Telemetry
          </button>
        </div>
      )}

      {/* Filter and Search Bar: Rounded Pill Controls */}
      <div className={`${glassCardClass} p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4`}>
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by anime title or animation studio..."
            className="w-full pl-11 pr-4 py-2.5 text-sm rounded-full bg-white/80 border border-white/90 text-slate-900 placeholder:text-slate-400 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white dark:placeholder:text-slate-500 shadow-sm focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-400/40 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Genre Dropdown Pill */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Genre:</span>
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="text-xs px-4 py-2.5 rounded-full bg-white/80 border border-white/90 text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-sm cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">All Genres</option>
              {allGenres.map(genre => (
                <option key={genre} value={genre} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{genre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Radar Table with Relaxed py-5 px-6 and border-b border-white/80 */}
      <div className={glassCardClass}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-5 px-6">Title & Studio</th>
                <th className="py-5 px-6">Status</th>
                <th className="py-5 px-6">Genre</th>
                <th className="py-5 px-6">Episodes</th>
                <th className="py-5 px-6 text-right">Score</th>
                <th className="py-5 px-6">Source</th>
                <th className="py-5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/60 dark:divide-slate-800/80 text-sm">
              {isLoading && animeList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500 font-medium">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <RefreshCw className="w-6 h-6 animate-spin text-purple-600" />
                      <span>Connecting to AniList GraphQL API // Fetching live broadcast velocity...</span>
                    </div>
                  </td>
                </tr>
              ) : error && animeList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-rose-600 dark:text-rose-400 font-medium">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertTriangle className="w-6 h-6 text-rose-500" />
                      <span>Live telemetry synchronization interrupted. Check connection.</span>
                      <button
                        type="button"
                        onClick={() => fetchLiveRadarData(true)}
                        className="mt-2 px-4 py-1.5 text-xs rounded-full bg-purple-600 text-white font-semibold hover:bg-purple-700 cursor-pointer"
                      >
                        Retry Telemetry
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 font-mono">
                    No anime found matching current search filters.
                  </td>
                </tr>
              ) : (
                filteredList.map((anime) => {
                  return (
                    <tr 
                      key={anime.id}
                      className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Title, Studio & Dynamic Broadcast Telemetry (replacing static "CURRENT") */}
                      <td className="py-5 px-6 min-w-[250px]">
                        <div className="font-bold text-slate-900 dark:text-white leading-snug mb-1">
                          {anime.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span className="truncate max-w-[180px]">{anime.studio}</span>
                          <span className="text-slate-300 dark:text-slate-700 shrink-0">•</span>
                          <span className="shrink-0 font-mono text-purple-700 dark:text-purple-300 font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800/60 text-[10px]">
                            {anime.broadcastTelemetry}
                          </span>
                        </div>
                      </td>

                      {/* Status Pill */}
                      <td className="py-5 px-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {anime.status}
                        </span>
                      </td>

                      {/* Genre Pills */}
                      <td className="py-5 px-6">
                        <div className="flex flex-wrap gap-1.5 max-w-[220px]">
                          {anime.genre.split(',').map((g) => (
                            <span 
                              key={g.trim()}
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/70 dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-white/80 dark:border-white/10 shadow-xs"
                            >
                              {g.trim()}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Episodes */}
                      <td className="py-5 px-6 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                        {anime.episodes}
                      </td>

                      {/* Score */}
                      <td className="py-5 px-6 text-right">
                        <div className="inline-flex items-center gap-1 font-mono font-bold text-amber-500 tabular-nums text-sm">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>{anime.malScore}</span>
                        </div>
                      </td>

                      {/* Source */}
                      <td className="py-5 px-6 text-slate-500 dark:text-slate-400 font-medium text-xs">
                        {anime.source}
                      </td>

                      {/* Action ("+ Watchlist") */}
                      <td className="py-5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {anime.url && (
                            <a
                              href={anime.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/10 transition-colors shadow-xs"
                              title="Open on AniList"
                              aria-label={`Open ${anime.title} on AniList`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedAnime(anime)}
                            className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/10 transition-colors shadow-xs cursor-pointer"
                            title="View Synopsis"
                            aria-label={`View details for ${anime.title}`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                          {onAddAnimeToWatchlist && (
                            <button
                              type="button"
                              onClick={() => onAddAnimeToWatchlist(anime)}
                              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40 transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>+ Watchlist</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sourcing Intel Dossier Modal */}
      {selectedAnime && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="w-full max-w-lg backdrop-blur-3xl bg-white/95 dark:bg-[#0f1422]/95 border border-white/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 md:p-8 relative text-slate-900 dark:text-white">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50">
                  Live AniList Dossier
                </span>
                <h3 className="text-xl font-bold mt-2 text-slate-900 dark:text-white">{selectedAnime.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnime(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
              <div>Studio: <span className="font-semibold text-slate-900 dark:text-white">{selectedAnime.studio}</span></div>
              <div>Score: <span className="font-semibold text-amber-500">{selectedAnime.malScore}</span></div>
              <div>Episodes: <span className="font-semibold text-slate-900 dark:text-white">{selectedAnime.episodes}</span></div>
              <div>Status: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedAnime.status}</span></div>
              <div>Broadcast: <span className="font-semibold text-purple-600 dark:text-purple-400">{selectedAnime.broadcastTelemetry}</span></div>
              <div>Source: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedAnime.source}</span></div>
            </div>

            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Synopsis</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-h-48 overflow-y-auto pr-2">
                {selectedAnime.synopsis || 'Ongoing seasonal broadcast series on AniList.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              {selectedAnime.url ? (
                <a
                  href={selectedAnime.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-purple-600 dark:text-purple-400 font-medium hover:underline flex items-center gap-1"
                >
                  <span>View on AniList</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : <div />}
              
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAnime(null)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Close
                </button>
                {onAddAnimeToWatchlist && (
                  <button
                    type="button"
                    onClick={() => {
                      onAddAnimeToWatchlist(selectedAnime);
                      setSelectedAnime(null);
                    }}
                    className="px-5 py-2.5 text-xs flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-500/20 font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Promote to Character Watchlist</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
