import { 
  AnimeRadarItem, 
  CharacterItem, 
  FanPulseSignal, 
  EmergingCandidate, 
  CompetitorPriceRecord,
  NewsTrendItem 
} from '../types/index.ts';
import { calculateOpportunityScore } from '../utils/opportunity.ts';

export const INITIAL_ANIME_RADAR: AnimeRadarItem[] = [];

export const INITIAL_CHARACTERS_RAW = [
  {
    id: 'char-1',
    name: 'Sung Jin-woo',
    anime: 'Solo Leveling',
    image: 'https://cdn.myanimelist.net/images/characters/16/505374.jpg',
    localDemand: 96,
    globalRating: 86.4,
    merchVersatility: 92,
    competitiveGap: 70,
    trendTrajectory: 'Rising' as const,
    bestFitMerch: ['Badge', 'Acrylic Stand', 'Apparel'] as const,
    localMentionsCount: 840,
    competitorsStocking: 2,
    notes: 'Massive surge among university students in Dhaka and Chittagong. High demand for oversized hoodies and shadow army acrylic stands.',
    addedAt: '2025-01-15'
  },
  {
    id: 'char-2',
    name: 'Satoru Gojo',
    anime: 'Jujutsu Kaisen',
    image: 'https://cdn.myanimelist.net/images/characters/15/422168.jpg',
    localDemand: 95,
    globalRating: 89.2,
    merchVersatility: 98,
    competitiveGap: 50,
    trendTrajectory: 'Stable' as const,
    bestFitMerch: ['Badge', 'Keychain', 'Acrylic Stand', 'Apparel'] as const,
    localMentionsCount: 1120,
    competitorsStocking: 4,
    notes: 'Evergreen best-seller across Bangladesh. High volume, though local competition is saturated. Differentiate with premium metallic badge finishes.',
    addedAt: '2024-11-20'
  },
  {
    id: 'char-3',
    name: 'Momo Ayase',
    anime: 'Dandadan',
    image: 'https://cdn.myanimelist.net/images/characters/14/544302.jpg',
    localDemand: 88,
    globalRating: 87.8,
    merchVersatility: 86,
    competitiveGap: 90,
    trendTrajectory: 'Rising' as const,
    bestFitMerch: ['Badge', 'Keychain', 'Acrylic Stand'] as const,
    localMentionsCount: 460,
    competitorsStocking: 1,
    notes: 'Prime first-mover opportunity in BD! Only 1 competitor carries Dandadan pins. Rapidly climbing fan pulse in AFB and Otaku BD groups.',
    addedAt: '2025-02-01'
  },
  {
    id: 'char-4',
    name: 'Frieren',
    anime: 'Frieren: Beyond Journey\'s End',
    image: 'https://cdn.myanimelist.net/images/characters/11/495207.jpg',
    localDemand: 84,
    globalRating: 93.2,
    merchVersatility: 88,
    competitiveGap: 80,
    trendTrajectory: 'Rising' as const,
    bestFitMerch: ['Acrylic Stand', 'Keychain', 'Sticker Pack'] as const,
    localMentionsCount: 520,
    competitorsStocking: 1,
    notes: 'Highest global rating on MAL. Mimic chest acrylic stands and magic circle keychains have zero local stock in Dhaka.',
    addedAt: '2024-12-10'
  },
  {
    id: 'char-5',
    name: 'Okarun (Ken Takakura)',
    anime: 'Dandadan',
    image: 'https://cdn.myanimelist.net/images/characters/7/544303.jpg',
    localDemand: 85,
    globalRating: 87.5,
    merchVersatility: 82,
    competitiveGap: 95,
    trendTrajectory: 'Rising' as const,
    bestFitMerch: ['Keychain', 'Badge', 'Apparel'] as const,
    localMentionsCount: 390,
    competitorsStocking: 0,
    notes: 'Zero BD competitors currently stock Okarun curse form merchandise. 100% competitive gap window.',
    addedAt: '2025-02-05'
  },
  {
    id: 'char-6',
    name: 'Roronoa Zoro',
    anime: 'One Piece',
    image: 'https://cdn.myanimelist.net/images/characters/3/131317.jpg',
    localDemand: 90,
    globalRating: 88.0,
    merchVersatility: 90,
    competitiveGap: 40,
    trendTrajectory: 'Stable' as const,
    bestFitMerch: ['Badge', 'Keychain', 'Acrylic Stand', 'Apparel'] as const,
    localMentionsCount: 950,
    competitorsStocking: 5,
    notes: 'Strong recurring cashflow in BD anime conventions (e.g. Dhaka Comicon), but high competitor presence requires competitive pricing.',
    addedAt: '2024-10-05'
  },
  {
    id: 'char-7',
    name: 'Fern',
    anime: 'Frieren: Beyond Journey\'s End',
    image: 'https://cdn.myanimelist.net/images/characters/13/524823.jpg',
    localDemand: 79,
    globalRating: 90.0,
    merchVersatility: 82,
    competitiveGap: 85,
    trendTrajectory: 'Rising' as const,
    bestFitMerch: ['Acrylic Stand', 'Badge', 'Keychain'] as const,
    localMentionsCount: 310,
    competitorsStocking: 1,
    notes: 'Pout face badges and Zoltraak casting acrylics have heavy viral potential in local Discord and FB anime fan art communities.',
    addedAt: '2025-01-20'
  },
  {
    id: 'char-8',
    name: 'Toji Fushiguro',
    anime: 'Jujutsu Kaisen',
    image: 'https://cdn.myanimelist.net/images/characters/7/515234.jpg',
    localDemand: 91,
    globalRating: 88.5,
    merchVersatility: 92,
    competitiveGap: 45,
    trendTrajectory: 'Stable' as const,
    bestFitMerch: ['Apparel', 'Badge', 'Acrylic Stand'] as const,
    localMentionsCount: 780,
    competitorsStocking: 4,
    notes: 'Oversized gym drop-shoulder tees and inverted spear of heaven metal keychains sell out within 48h of restock.',
    addedAt: '2024-11-15'
  }
];

export const INITIAL_CHARACTERS: CharacterItem[] = INITIAL_CHARACTERS_RAW.map(c => ({
  ...c,
  bestFitMerch: [...c.bestFitMerch],
  opportunityScore: calculateOpportunityScore({
    localDemand: c.localDemand,
    globalRating: c.globalRating,
    merchVersatility: c.merchVersatility,
    competitiveGap: c.competitiveGap
  })
}));

export const INITIAL_FAN_PULSE_SIGNALS: FanPulseSignal[] = [
  {
    id: 'pulse-1',
    candidateName: 'Sung Jin-woo',
    sourceGroup: 'Anime Freaks of Bangladesh (AFB)',
    postSnippet: 'Anyone knows where I can get an oversized Monarch hoodie or high quality acrylic stand in Dhaka? Most local shops are out of stock!',
    intentType: 'Purchase Intent',
    productTarget: 'Oversized Hoodie / Acrylic Stand',
    timestamp: '18 mins ago',
    reactions: 142,
    comments: 38
  },
  {
    id: 'pulse-2',
    candidateName: 'Momo Ayase',
    sourceGroup: 'Otaku BD Community',
    postSnippet: 'Dandadan ep 8 was insane. Does any BD seller take preorders for Dandadan badge sets or keychains yet?? Need Momo so bad.',
    intentType: 'Purchase Intent',
    productTarget: 'Badge Sets & Keychains',
    timestamp: '42 mins ago',
    reactions: 89,
    comments: 24
  },
  {
    id: 'pulse-3',
    candidateName: 'Satoru Gojo',
    sourceGroup: 'r/bangladesh - Otaku Sunday Thread',
    postSnippet: 'Sharing my digital fanart illustration of Hollow Purple Gojo! Hope you guys like the wallpaper.',
    intentType: 'Engagement Only',
    productTarget: 'Fan Art / Discussion',
    timestamp: '1 hour ago',
    reactions: 310,
    comments: 52
  },
  {
    id: 'pulse-4',
    candidateName: 'Taro Sakamoto',
    sourceGroup: 'Anime Freaks of Bangladesh (AFB)',
    postSnippet: 'Sakamoto Days anime finally dropped! Where can I buy Sakamoto convenience store keychains or tees in BD?',
    intentType: 'Purchase Intent',
    productTarget: 'Keychains & Tees',
    timestamp: '2 hours ago',
    reactions: 67,
    comments: 19
  },
  {
    id: 'pulse-5',
    candidateName: 'Frieren',
    sourceGroup: 'BD Anime Merch Bazaar',
    postSnippet: 'ISO (In Search Of) Frieren mimic chest desk acrylic stand. Willing to pay up to 800 BDT cash on delivery in Dhanmondi.',
    intentType: 'Purchase Intent',
    productTarget: 'Acrylic Stand (Mimic)',
    timestamp: '3 hours ago',
    reactions: 115,
    comments: 29
  },
  {
    id: 'pulse-6',
    candidateName: 'Turbo Granny',
    sourceGroup: 'Otaku BD Community',
    postSnippet: 'Turbo Granny plushie / keychain when? That cursed cat form would look hilarious on a backpack lol.',
    intentType: 'Purchase Intent',
    productTarget: 'Cat Form Keychain',
    timestamp: '4 hours ago',
    reactions: 178,
    comments: 41
  },
  {
    id: 'pulse-7',
    candidateName: 'Roronoa Zoro',
    sourceGroup: 'Bangladesh Anime Society',
    postSnippet: 'Favorite Zoro moments in Egghead island? The animation budget was ridiculous.',
    intentType: 'Engagement Only',
    productTarget: 'Discussion',
    timestamp: '5 hours ago',
    reactions: 230,
    comments: 63
  }
];

export const INITIAL_EMERGING_CANDIDATES: EmergingCandidate[] = [
  {
    id: 'emg-1',
    name: 'Taro Sakamoto',
    mentionCount: 142,
    contextSnippet: 'Heavy influx of requests following Sakamoto Days premiere on Netflix and TV Tokyo.',
    sourceGroup: 'AFB & Otaku BD',
    suggestedAnime: 'Sakamoto Days',
    detectedDate: '2025-02-18',
    promoted: false
  },
  {
    id: 'emg-2',
    name: 'Turbo Granny (Maneki Neko Form)',
    mentionCount: 98,
    contextSnippet: 'High interest in quirky keychain and desk companion acrylic cutouts.',
    sourceGroup: 'Otaku BD Community',
    suggestedAnime: 'Dandadan',
    detectedDate: '2025-02-16',
    promoted: false
  },
  {
    id: 'emg-3',
    name: 'Beru (Ant King Shadow)',
    mentionCount: 114,
    contextSnippet: 'Jeju Island arc aftermath has sparked immense demand for Beru kneeling figures and pins.',
    sourceGroup: 'AFB / Discord BD',
    suggestedAnime: 'Solo Leveling',
    detectedDate: '2025-02-14',
    promoted: false
  },
  {
    id: 'emg-4',
    name: 'Kafka Hibino',
    mentionCount: 76,
    contextSnippet: 'Kaiju No. 8 fans in Dhaka actively requesting Defense Force emblem apparel and pins.',
    sourceGroup: 'r/bangladesh',
    suggestedAnime: 'Kaiju No. 8',
    detectedDate: '2025-02-10',
    promoted: false
  },
  {
    id: 'emg-5',
    name: 'Ubel',
    mentionCount: 89,
    contextSnippet: 'First-class mage exam character experiencing persistent fan art and badge set inquiries.',
    sourceGroup: 'Anime Freaks of Bangladesh',
    suggestedAnime: 'Frieren',
    detectedDate: '2025-02-08',
    promoted: false
  }
];

export const INITIAL_COMPETITOR_PRICES: CompetitorPriceRecord[] = [
  // Badge Sets
  {
    id: 'cmp-1',
    shopName: 'Otaku Corner BD',
    category: 'Badge Sets',
    productName: 'Holographic Badge 4-Pack (58mm)',
    priceBDT: 380,
    stockStatus: 'In Stock',
    inHouseCostBDT: 110,
    lastUpdated: '2025-02-19',
    notes: 'Standard matte lamination, local printing.'
  },
  {
    id: 'cmp-2',
    shopName: 'Anime Ghor Bangladesh',
    category: 'Badge Sets',
    productName: 'Tinplate Pin Badge Set (3 pcs)',
    priceBDT: 320,
    stockStatus: 'In Stock',
    inHouseCostBDT: 110,
    lastUpdated: '2025-02-18',
    notes: 'Cheap pin backings, prone to rusting.'
  },
  {
    id: 'cmp-3',
    shopName: 'Knock',
    category: 'Badge Sets',
    productName: 'Glitter Finish Badge Set',
    priceBDT: 420,
    stockStatus: 'Pre-order',
    inHouseCostBDT: 110,
    lastUpdated: '2025-02-15',
    notes: 'Premium packaging.'
  },
  {
    id: 'cmp-4',
    shopName: 'Kawaii Dhaka',
    category: 'Badge Sets',
    productName: 'Standard 44mm Anime Pin Set',
    priceBDT: 350,
    stockStatus: 'In Stock',
    inHouseCostBDT: 110,
    lastUpdated: '2025-02-14',
    notes: 'Imports from Guangzhou.'
  },
  {
    id: 'cmp-5',
    shopName: 'My Shop (FanPhoria)',
    category: 'Badge Sets',
    productName: 'FanPhoria Archival Foil Badge Set (4 pcs)',
    priceBDT: 290,
    stockStatus: 'In Stock',
    inHouseCostBDT: 110,
    lastUpdated: '2025-02-20',
    notes: 'In-house die-cast UV coated; best price-to-quality in BD.'
  },

  // Acrylic Stands
  {
    id: 'cmp-6',
    shopName: 'Otaku Corner BD',
    category: 'Acrylic Stands',
    productName: '15cm Double-Sided Acrylic Figure',
    priceBDT: 750,
    stockStatus: 'In Stock',
    inHouseCostBDT: 240,
    lastUpdated: '2025-02-19'
  },
  {
    id: 'cmp-7',
    shopName: 'Anime Ghor Bangladesh',
    category: 'Acrylic Stands',
    productName: '12cm Character Stand with Base',
    priceBDT: 650,
    stockStatus: 'In Stock',
    inHouseCostBDT: 240,
    lastUpdated: '2025-02-17'
  },
  {
    id: 'cmp-8',
    shopName: 'Knock',
    category: 'Acrylic Stands',
    productName: '16cm Diorama Acrylic Desk Stand',
    priceBDT: 850,
    stockStatus: 'Pre-order',
    inHouseCostBDT: 240,
    lastUpdated: '2025-02-12'
  },
  {
    id: 'cmp-9',
    shopName: 'Kawaii Dhaka',
    category: 'Acrylic Stands',
    productName: '14cm Single Character Acrylic Stand',
    priceBDT: 720,
    stockStatus: 'Sold Out',
    inHouseCostBDT: 240,
    lastUpdated: '2025-02-10'
  },
  {
    id: 'cmp-10',
    shopName: 'My Shop (FanPhoria)',
    category: 'Acrylic Stands',
    productName: 'FanPhoria 15cm High-Clarity Acrylic Stand',
    priceBDT: 590,
    stockStatus: 'In Stock',
    inHouseCostBDT: 240,
    lastUpdated: '2025-02-20',
    notes: 'Laser-cut in Mirpur workshop with scratch-resistant coat.'
  },

  // Keychains
  {
    id: 'cmp-11',
    shopName: 'Otaku Corner BD',
    category: 'Keychains',
    productName: 'Acrylic Charm Keychain (6cm)',
    priceBDT: 250,
    stockStatus: 'In Stock',
    inHouseCostBDT: 65,
    lastUpdated: '2025-02-19'
  },
  {
    id: 'cmp-12',
    shopName: 'Anime Ghor Bangladesh',
    category: 'Keychains',
    productName: 'Metal Swivel Ring Anime Keychain',
    priceBDT: 220,
    stockStatus: 'In Stock',
    inHouseCostBDT: 65,
    lastUpdated: '2025-02-18'
  },
  {
    id: 'cmp-13',
    shopName: 'Knock',
    category: 'Keychains',
    productName: 'Double-Layered Epoxy Charm',
    priceBDT: 300,
    stockStatus: 'In Stock',
    inHouseCostBDT: 65,
    lastUpdated: '2025-02-16'
  },
  {
    id: 'cmp-14',
    shopName: 'Kawaii Dhaka',
    category: 'Keychains',
    productName: 'Soft Rubber PVC Anime Keychain',
    priceBDT: 260,
    stockStatus: 'In Stock',
    inHouseCostBDT: 65,
    lastUpdated: '2025-02-13'
  },
  {
    id: 'cmp-15',
    shopName: 'My Shop (FanPhoria)',
    category: 'Keychains',
    productName: 'FanPhoria Heavy-Duty Acrylic Charm',
    priceBDT: 190,
    stockStatus: 'In Stock',
    inHouseCostBDT: 65,
    lastUpdated: '2025-02-20',
    notes: 'High margin, fastest inventory velocity.'
  },

  // Oversized Hoodies
  {
    id: 'cmp-16',
    shopName: 'Otaku Corner BD',
    category: 'Oversized Hoodies',
    productName: '380 GSM Heavy Terry Anime Hoodie',
    priceBDT: 2150,
    stockStatus: 'Pre-order',
    inHouseCostBDT: 720,
    lastUpdated: '2025-02-19'
  },
  {
    id: 'cmp-17',
    shopName: 'Anime Ghor Bangladesh',
    category: 'Oversized Hoodies',
    productName: 'Fleece Screen-Printed Hoodie',
    priceBDT: 1750,
    stockStatus: 'In Stock',
    inHouseCostBDT: 720,
    lastUpdated: '2025-02-17'
  },
  {
    id: 'cmp-18',
    shopName: 'Knock',
    category: 'Oversized Hoodies',
    productName: 'Streetwear Embroidered Anime Hoodie',
    priceBDT: 2400,
    stockStatus: 'In Stock',
    inHouseCostBDT: 720,
    lastUpdated: '2025-02-15'
  },
  {
    id: 'cmp-19',
    shopName: 'Kawaii Dhaka',
    category: 'Oversized Hoodies',
    productName: 'Drop-Shoulder Casual Anime Hoodie',
    priceBDT: 1950,
    stockStatus: 'Sold Out',
    inHouseCostBDT: 720,
    lastUpdated: '2025-02-11'
  },
  {
    id: 'cmp-20',
    shopName: 'My Shop (FanPhoria)',
    category: 'Oversized Hoodies',
    productName: 'FanPhoria 400 GSM Combed Fleece Hoodie',
    priceBDT: 1650,
    stockStatus: 'In Stock',
    inHouseCostBDT: 720,
    lastUpdated: '2025-02-20',
    notes: 'Direct factory knitting in Gazipur; unbeatable gross margins.'
  }
];

export const INITIAL_NEWS: NewsTrendItem[] = [
  {
    id: 'news-1',
    title: 'Solo Leveling Season 2 Viewership Breaks Regional Anime Streaming Records',
    source: 'Anime News Network',
    category: 'News',
    summary: 'Episodes 4-7 surge in South Asian engagement, led by unprecedented search index increases in Dhaka and Chittagong.',
    url: 'https://www.animenewsnetwork.com',
    date: 'Feb 20, 2025',
    bdImpact: 'Immediate re-order advised for Sung Jin-woo Shadow Monarch hoodies and metal badges.',
    hotScore: 98
  },
  {
    id: 'news-2',
    title: 'Dandadan Takes #1 Spot in Winter Anime Trending Rankings Across Southeast Asia',
    source: 'AniTrendz',
    category: 'Rankings',
    summary: 'Science SARU’s adaptation clinches first place in character chemistry polls and international viral TikTok clips.',
    url: 'https://anitrendz.com',
    date: 'Feb 19, 2025',
    bdImpact: 'Zero local BD market saturation gives Phoria 3-week exclusive production lead.',
    hotScore: 94
  },
  {
    id: 'news-3',
    title: 'Sakamoto Days Anime Adaptation Confirmed for Consecutive Cours',
    source: 'Crunchyroll',
    category: 'Industry',
    summary: 'TMS Entertainment announces extended broadcast for the hit assassin comedy manga, cementing long-term merchandise lifecycle.',
    url: 'https://crunchyroll.com/news',
    date: 'Feb 17, 2025',
    bdImpact: 'Promote Taro Sakamoto and Shin to active character watchlist with high confidence.',
    hotScore: 89
  },
  {
    id: 'news-4',
    title: 'Dhaka Anime & Gaming Festival 2025 Announces Summer Dates and Exhibition Halls',
    source: 'Anime Corner',
    category: 'Community',
    summary: 'Bangladesh’s premier youth pop-culture convention expects 15,000+ attendees with heavy focus on domestic merch makers.',
    url: 'https://animecorner.me',
    date: 'Feb 15, 2025',
    bdImpact: 'Target 1,200 badge sets and 450 acrylic stands inventory build before June event.',
    hotScore: 96
  },
  {
    id: 'news-5',
    title: 'Chainsaw Man Movie: Reze Arc Theatrical Global Distribution Roadmap Announced',
    source: 'MyAnimeList',
    category: 'News',
    summary: 'MAPPA reveals multi-country cinema distribution timeline starting autumn 2025.',
    url: 'https://myanimelist.net/news',
    date: 'Feb 12, 2025',
    bdImpact: 'Prepare Reze bomb hybrid keychain prototypes for Q3 factory production batch.',
    hotScore: 91
  }
];

export const GOOGLE_TRENDS_BD_DATA = [
  { keyword: 'Solo Leveling', bdInterest: 98, globalInterest: 84, growthRate: '+142%', topRegion: 'Dhaka Division' },
  { keyword: 'Jujutsu Kaisen', bdInterest: 94, globalInterest: 91, growthRate: '+18%', topRegion: 'Chittagong' },
  { keyword: 'Dandadan', bdInterest: 86, globalInterest: 82, growthRate: '+310%', topRegion: 'Dhaka Division' },
  { keyword: 'One Piece', bdInterest: 88, globalInterest: 95, growthRate: '+12%', topRegion: 'Sylhet' },
  { keyword: 'Demon Slayer', bdInterest: 89, globalInterest: 93, growthRate: '+25%', topRegion: 'Rajshahi' },
  { keyword: 'Chainsaw Man', bdInterest: 81, globalInterest: 85, growthRate: '+64%', topRegion: 'Dhaka Division' },
  { keyword: 'Frieren', bdInterest: 83, globalInterest: 89, growthRate: '+45%', topRegion: 'Dhaka Division' },
  { keyword: 'Sakamoto Days', bdInterest: 76, globalInterest: 68, growthRate: '+220%', topRegion: 'Khulna' }
];
