/**
 * Mathematical Opportunity Engine for Phoria
 * Formula:
 * Opportunity Score = (0.35 * LocalDemand) + (0.25 * GlobalRating) + (0.20 * MerchVersatility) + (0.20 * CompetitiveGap)
 */

export interface OpportunityFactors {
  localDemand: number;       // 0-100 (BD Google Trends + FB groups frequency)
  globalRating: number;      // 0-100 (Normalized MAL / AniList rating)
  merchVersatility: number;  // 0-100 (Adaptability across badges, stands, hoodies, keychains)
  competitiveGap: number;    // 0-100 (Inverse market saturation in BD)
}

export type OpportunityTier = 'S-Tier' | 'A-Tier' | 'B-Tier' | 'C-Tier';

/**
 * Calculates deterministic opportunity score (0 to 100)
 */
export function calculateOpportunityScore(factors: OpportunityFactors): number {
  const ld = Math.max(0, Math.min(100, factors.localDemand));
  const gr = Math.max(0, Math.min(100, factors.globalRating));
  const mv = Math.max(0, Math.min(100, factors.merchVersatility));
  const cg = Math.max(0, Math.min(100, factors.competitiveGap));

  const rawScore = (0.35 * ld) + (0.25 * gr) + (0.20 * mv) + (0.20 * cg);
  return Math.round(rawScore * 10) / 10;
}

/**
 * Normalizes a standard MAL score (out of 10) to a 0-100 scale.
 */
export function normalizeMalScore(malScore: number): number {
  if (malScore <= 0) return 0;
  if (malScore > 10) return 100;
  return Math.round(malScore * 10 * 10) / 10;
}

/**
 * Evaluates the Opportunity Tier based on score thresholds.
 */
export function getOpportunityTier(score: number): {
  tier: OpportunityTier;
  label: string;
  badgeClass: string;
} {
  if (score >= 85) {
    return {
      tier: 'S-Tier',
      label: 'Critical Manufacture',
      badgeClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
    };
  }
  if (score >= 75) {
    return {
      tier: 'A-Tier',
      label: 'High Opportunity',
      badgeClass: 'text-orange-400 bg-orange-500/10 border-orange-500/30 shadow-[0_0_12px_rgba(249,115,22,0.2)]'
    };
  }
  if (score >= 60) {
    return {
      tier: 'B-Tier',
      label: 'Moderate Viability',
      badgeClass: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
    };
  }
  return {
    tier: 'C-Tier',
    label: 'Speculative / Niche',
    badgeClass: 'text-slate-400 bg-slate-500/10 border-slate-500/30'
  };
}

/**
 * Calculates competitive gap score from number of local BD competitors stocking the product.
 * 0 competitors = 100 (Uncontested gap)
 * 1 = 80, 2 = 60, 3 = 40, 4 = 20, 5+ = 10
 */
export function calculateCompetitiveGapFromCount(competitorsSelling: number): number {
  if (competitorsSelling <= 0) return 100;
  if (competitorsSelling === 1) return 80;
  if (competitorsSelling === 2) return 60;
  if (competitorsSelling === 3) return 40;
  if (competitorsSelling === 4) return 20;
  return 10;
}

/**
 * Calculates manufacturing profit headroom for FanPhoria compared to competitor market average.
 */
export function calculateProfitHeadroom(marketAverageBDT: number, inHouseCostBDT: number): {
  marginBDT: number;
  marginPercent: number;
} {
  const marginBDT = Math.max(0, marketAverageBDT - inHouseCostBDT);
  const marginPercent = marketAverageBDT > 0 
    ? Math.round((marginBDT / marketAverageBDT) * 100) 
    : 0;
  return { marginBDT, marginPercent };
}
