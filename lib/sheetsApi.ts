import { 
  CharacterItem, 
  CompetitorPriceRecord, 
  FanPulseSignal, 
  EmergingCandidate 
} from '../src/types/index.ts';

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
