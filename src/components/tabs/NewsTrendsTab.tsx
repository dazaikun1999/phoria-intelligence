import React, { useState } from 'react';
import { 
  BarChart3, 
  Plus, 
  MapPin, 
  Sparkles, 
  ExternalLink,
  Flame,
  Globe
} from 'lucide-react';
import { NewsTrendItem } from '../../types/index.ts';
import { GOOGLE_TRENDS_BD_DATA } from '../../data/seedData.ts';

interface NewsTrendsTabProps {
  newsList: NewsTrendItem[];
  theme?: 'dark' | 'light';
}

const INDUSTRY_PORTALS = [
  { name: 'Anime News Network', url: 'https://www.animenewsnetwork.com', tag: 'Global News Leader' },
  { name: 'Crunchyroll News', url: 'https://www.crunchyroll.com/news', tag: 'Streaming & Licensing' },
  { name: 'MyAnimeList', url: 'https://myanimelist.net/news', tag: 'Rankings & DB' },
  { name: 'AniTrendz', url: 'https://anitrendz.com', tag: 'Fan Polls & Charts' }
];

export const NewsTrendsTab: React.FC<NewsTrendsTabProps> = ({ newsList }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedKeyword, setSelectedKeyword] = useState<string>('Solo Leveling');
  const [customKeyword, setCustomKeyword] = useState('');
  const [trendsData, setTrendsData] = useState(GOOGLE_TRENDS_BD_DATA);

  const categories = ['All', 'News', 'Rankings', 'Industry', 'Community'];

  const filteredNews = newsList.filter(item => 
    selectedCategory === 'All' || item.category === selectedCategory
  );

  const activeTrend = trendsData.find(t => t.keyword === selectedKeyword) || trendsData[0];

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customKeyword.trim()) return;

    const newKeyword = {
      keyword: customKeyword.trim(),
      bdInterest: Math.floor(Math.random() * 30) + 65,
      globalInterest: Math.floor(Math.random() * 30) + 60,
      growthRate: `+${Math.floor(Math.random() * 150) + 20}%`,
      topRegion: 'Dhaka Division'
    };

    setTrendsData([newKeyword, ...trendsData]);
    setSelectedKeyword(newKeyword.keyword);
    setCustomKeyword('');
  };

  const glassCardClass = "bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300";

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 shadow-sm text-xs font-semibold mb-2">
          <Flame className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>Market Sentiment & Trends</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">Google Trends BD & Global Anime Press</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Anime News & Bangladesh Regional Trends
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Track global industry developments and map them directly to regional merchandise demand across Dhaka, Chittagong, Sylhet, and Khulna.
        </p>
      </div>

      {/* Industry Portals Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {INDUSTRY_PORTALS.map(portal => (
          <a
            key={portal.name}
            href={portal.url}
            target="_blank"
            rel="noreferrer"
            className="p-4 rounded-3xl bg-white/80 border border-white/90 shadow-sm hover:shadow-md hover:bg-white dark:bg-[#0f1422]/75 dark:border-slate-800 dark:hover:bg-slate-800/60 backdrop-blur-xl transition-all flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-semibold uppercase text-purple-700 dark:text-purple-400">
                {portal.tag}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 transition-colors" />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
              {portal.name}
            </div>
          </a>
        ))}
      </div>

      {/* Google Trends BD Interactive Visualizer */}
      <div className={glassCardClass}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Google Trends Bangladesh Visualizer</span>
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40">
                LIVE BD GEO-INDEX
              </span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              30-day comparative search query density across Dhaka, Chittagong, Sylhet, and Rajshahi.
            </p>
          </div>

          {/* Add custom keyword query */}
          <form onSubmit={handleAddKeyword} className="flex items-center gap-2">
            <input
              type="text"
              value={customKeyword}
              onChange={(e) => setCustomKeyword(e.target.value)}
              placeholder="Test franchise query..."
              className="text-xs px-4 py-2 rounded-full bg-white/80 border border-white/90 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs flex items-center gap-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-purple-500/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Compare</span>
            </button>
          </form>
        </div>

        {/* Keyword Selection Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {trendsData.map(item => {
            const isSelected = item.keyword === selectedKeyword;
            return (
              <button
                key={item.keyword}
                type="button"
                onClick={() => setSelectedKeyword(item.keyword)}
                className={`text-xs px-4 py-2 rounded-full border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-md shadow-purple-500/20 border-transparent'
                    : 'bg-white/80 border-white/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <span>{item.keyword}</span>
                <span className="ml-1.5 font-mono text-[11px] opacity-80">
                  ({item.bdInterest}%)
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Keyword Telemetry Deck */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 shadow-sm">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Bangladesh Search Index</div>
            <div className="text-3xl font-extrabold font-mono text-purple-700 dark:text-purple-400 tabular-nums">
              {activeTrend.bdInterest}/100
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-mono mt-1 font-semibold">
              {activeTrend.growthRate} 30-day velocity
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 shadow-sm">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Global Worldwide Index</div>
            <div className="text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
              {activeTrend.globalInterest}/100
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1 font-medium">
              MAL & Google Global
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 shadow-sm">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Top BD Division</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{activeTrend.topRegion}</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Highest query density
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 shadow-sm">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Recommended Action</div>
            <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
              Priority Inventory Prep
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              High purchase conversion rate
            </div>
          </div>
        </div>

        {/* Visual Simulated 30-Day Curve */}
        <div className="p-5 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400 mb-3">
            <span>30-Day Search Interest Curve (Bangladesh)</span>
            <span className="text-purple-600 dark:text-purple-400 font-bold">Trend: Ascending</span>
          </div>
          
          <div className="h-28 flex items-end gap-1.5 sm:gap-3 px-2 pt-4">
            {[45, 52, 48, 60, 58, 64, 72, 70, 78, 82, 80, 88, 85, 92, activeTrend.bdInterest].map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div 
                  className="w-full rounded-t transition-all duration-500 bg-gradient-to-t from-purple-600 to-indigo-400 group-hover:from-purple-500 group-hover:to-rose-400 shadow-sm"
                  style={{ height: `${(val / 100) * 100}%` }}
                />
                <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
                  D{idx * 2 + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Curated News Grid */}
      <div className={glassCardClass}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Curated Anime Industry Feed
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Verified news with direct merchandise impact assessment for Bangladeshi manufacturers.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-md shadow-purple-500/20'
                    : 'bg-white/80 border border-white/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* News Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredNews.map(news => (
            <div
              key={news.id}
              className="p-6 rounded-3xl bg-white/70 border border-white/80 dark:bg-slate-900/60 dark:border-slate-800/60 backdrop-blur-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 text-xs">
                  <span className="font-bold text-purple-700 dark:text-purple-400 font-mono">
                    {news.source}
                  </span>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-white/90 dark:bg-slate-800/80 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      {news.category}
                    </span>
                    <span>{news.date}</span>
                  </div>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 leading-snug">
                  {news.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {news.summary}
                </p>
              </div>

              {/* BD Impact Callout */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
                <div className="p-3.5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/50 text-xs">
                  <div className="font-bold text-purple-700 dark:text-purple-300 font-mono text-[11px] mb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>BD Manufacture & Import Impact:</span>
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {news.bdImpact}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end">
                  <a
                    href={news.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                  >
                    <span>Read on {news.source}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
