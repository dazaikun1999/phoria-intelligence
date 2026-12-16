import { 
  CharacterItem, 
  CompetitorPriceRecord, 
  FanPulseSignal, 
  EmergingCandidate 
} from '../types/index.ts';

const GOOGLE_SHEETS_API_URL = 'https://script.google.com/macros/s/AKfycbzbgB8iYMc6Gwe9IIYABdVcU4ui5zJTNV5h5-fr2Oy2NPfuoPPH8cW849tf9WogYVla/exec';

export const sheetsDb = {
  // 1. Fetch Watchlist Characters
  getWatchlist: async () => {
    try {
      const res = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getWatchlist`);
      const json = await res.json();
      return json.status === 'success' ? json.data : [];
    } catch (err) {
      console.error('Failed to fetch watchlist from Google Sheets:', err);
      return [];
    }
  },

  // 2. Add Character to Watchlist
  addCharacter: async (characterData: any) => {
    try {
      const res = await fetch(GOOGLE_SHEETS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'addCharacter',
          payload: characterData
        })
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to add character to Google Sheets:', err);
      throw err;
    }
  },

  // 2b. Delete Character from Watchlist
  deleteCharacter: async (characterId: string, characterName?: string) => {
    try {
      const res = await fetch(GOOGLE_SHEETS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'deleteCharacter',
          payload: {
            id: characterId,
            name: characterName
          }
        })
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to delete character from Google Sheets:', err);
      throw err;
    }
  },

  // 3. Fetch Competitor Prices
  getPrices: async () => {
    try {
      const res = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getPrices`);
      const json = await res.json();
      return json.status === 'success' ? json.data : [];
    } catch (err) {
      console.error('Failed to fetch prices from Google Sheets:', err);
      return [];
    }
  },

  // 4. Add Competitor Price
  addPrice: async (priceData: any) => {
    try {
      const res = await fetch(GOOGLE_SHEETS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'addPrice',
          payload: priceData
        })
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to add price to Google Sheets:', err);
      throw err;
    }
  },

  // 5. Fetch Community Signals & Emerging Targets
  getSignals: async () => {
    try {
      const res = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getSignals`);
      const json = await res.json();
      return json.status === 'success' ? json.data : [];
    } catch (err) {
      console.error('Failed to fetch signals from Google Sheets:', err);
      return [];
    }
  },

  getEmerging: async () => {
    try {
      const res = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getEmerging`);
      const json = await res.json();
      return json.status === 'success' ? json.data : [];
    } catch (err) {
      console.error('Failed to fetch emerging candidates from Google Sheets:', err);
      return [];
    }
  }
};

/**
 * Normalizes Google Sheets Watchlist row into CharacterItem
 */
export const mapWatchlistRow = (row: any): CharacterItem => {
  return {
    id: String(row.id || `char-${Date.now()}`),
    name: row.name || 'Unknown Character',
    anime: row.anime || 'Unknown Anime',
    image: row.image || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400',
    localDemand: Number(row.local_demand ?? 85),
    globalRating: Number(row.global_rating ?? 86),
    merchVersatility: Number(row.merch_versatility ?? 80),
    competitiveGap: Number(row.competitive_gap ?? 90),
    opportunityScore: Number(row.opportunity_score ?? 85),
    trendTrajectory: row.trajectory || 'Rising',
    bestFitMerch: Array.isArray(row.best_fit) ? row.best_fit : ['Badge', 'Keychain'],
    localMentionsCount: Number(row.local_mentions_count ?? 320),
    competitorsStocking: Number(row.competitors_stocking ?? 1),
    notes: row.notes || undefined,
    addedAt: row.created_at ? String(row.created_at).split('T')[0] : new Date().toISOString().split('T')[0]
  };
};

/**
 * Normalizes Google Sheets Competitor Price row into CompetitorPriceRecord
 */
export const mapPriceRow = (row: any): CompetitorPriceRecord => {
  return {
    id: String(row.id || `price-${Date.now()}`),
    shopName: row.shop_name || 'Otaku Corner BD',
    category: row.category || 'Badge Sets',
    productName: row.product_description || row.product_name || 'Anime Merch Item',
    priceBDT: Number(row.price ?? 350),
    stockStatus: row.stock_status || 'In Stock',
    inHouseCostBDT: row.category === 'Badge Sets' ? 110 : row.category === 'Acrylic Stands' ? 240 : row.category === 'Keychains' ? 65 : 720,
    lastUpdated: row.updated_at ? String(row.updated_at).split('T')[0] : new Date().toISOString().split('T')[0],
    notes: row.notes || undefined
  };
};

/**
 * Normalizes Google Sheets Signal row into FanPulseSignal
 */
export const mapSignalRow = (row: any): FanPulseSignal => {
  return {
    id: String(row.id || `pulse-${Date.now()}`),
    candidateName: row.character || row.candidate_name || 'Character',
    sourceGroup: row.source_group || 'Bangladesh Anime Community',
    postSnippet: row.snippet || row.post_snippet || '',
    intentType: row.intent_type === 'purchase_intent' || row.intent_type === 'Purchase Intent' ? 'Purchase Intent' : 'Engagement Only',
    productTarget: 'Merchandise',
    timestamp: row.detected_at ? new Date(row.detected_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
    reactions: 24,
    comments: 8,
    promoted: false
  };
};

/**
 * Normalizes Google Sheets Emerging Candidate row into EmergingCandidate
 */
export const mapEmergingRow = (row: any): EmergingCandidate => {
  const candidateName = row.candidate_name || 'Candidate';
  const suggested = candidateName === 'Taro Sakamoto' ? 'Sakamoto Days' : candidateName === 'Kafka Hibino' ? 'Kaiju No. 8' : 'Emerging Series';
  return {
    id: String(row.id || `emg-${Date.now()}`),
    name: candidateName,
    mentionCount: Number(row.mention_count ?? 20),
    contextSnippet: row.raw_context || row.context_snippet || '',
    sourceGroup: 'Bangladesh Anime Community',
    suggestedAnime: suggested,
    detectedDate: row.detected_at ? String(row.detected_at).split('T')[0] : new Date().toISOString().split('T')[0],
    promoted: false
  };
};
