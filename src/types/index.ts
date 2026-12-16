export type TabType = 
  | 'overview' 
  | 'anime-radar' 
  | 'watchlist' 
  | 'fan-pulse' 
  | 'competitor-watch' 
  | 'news-trends';

export interface AnimeRadarItem {
  id: number;
  title: string;
  titleJapanese?: string;
  image: string;
  status: 'Airing' | 'Upcoming';
  genres: string[];
  episodes: number | string;
  malScore: number;
  malRank?: number;
  season?: string;
  year?: number;
  studio: string;
  synopsis: string;
  source: string;
  popularityRank?: number;
  airingDate?: string;
}

export type TrendTrajectory = 'Rising' | 'Stable' | 'Falling';
export type MerchCategory = 'Badge' | 'Keychain' | 'Acrylic Stand' | 'Apparel' | 'Sticker Pack';

export interface CharacterItem {
  id: string;
  name: string;
  anime: string;
  image: string;
  localDemand: number;        // 0-100 (Google Trends BD & FB frequency)
  globalRating: number;       // 0-100 (Normalized MAL score)
  merchVersatility: number;   // 0-100 (Badge, stand, hoodie, keychain adaptability)
  competitiveGap: number;     // 0-100 (Inverse market saturation in BD)
  opportunityScore: number;   // Deterministic computed score
  trendTrajectory: TrendTrajectory;
  bestFitMerch: MerchCategory[];
  localMentionsCount: number;
  competitorsStocking: number;
  notes?: string;
  addedAt: string;
}

export type IntentType = 'Purchase Intent' | 'Engagement Only';

export interface FanPulseSignal {
  id: string;
  candidateName: string;
  sourceGroup: string;
  postSnippet: string;
  intentType: IntentType;
  productTarget?: string;
  timestamp: string;
  reactions: number;
  comments: number;
  promoted?: boolean;
}

export interface EmergingCandidate {
  id: string;
  name: string;
  mentionCount: number;
  contextSnippet: string;
  sourceGroup: string;
  suggestedAnime: string;
  detectedDate: string;
  promoted: boolean;
}

export type CompetitorShop = 
  | 'Otaku Corner BD' 
  | 'Anime Ghor Bangladesh' 
  | 'Knock' 
  | 'Kawaii Dhaka' 
  | 'My Shop (FanPhoria)';

export type MerchProductType = 
  | 'Badge Sets' 
  | 'Acrylic Stands' 
  | 'Keychains' 
  | 'Oversized Hoodies';

export interface CompetitorPriceRecord {
  id: string;
  shopName: CompetitorShop;
  category: MerchProductType;
  productName: string;
  priceBDT: number;
  stockStatus: 'In Stock' | 'Pre-order' | 'Sold Out';
  inHouseCostBDT: number; // Cost for FanPhoria to manufacture
  lastUpdated: string;
  notes?: string;
}

export interface NewsTrendItem {
  id: string;
  title: string;
  source: 'Anime News Network' | 'Crunchyroll' | 'MyAnimeList' | 'Anime Corner' | 'AniTrendz';
  category: 'News' | 'Rankings' | 'Industry' | 'Community';
  summary: string;
  url: string;
  date: string;
  bdImpact: string;
  hotScore?: number;
}
