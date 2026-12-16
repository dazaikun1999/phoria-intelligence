import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOpportunityScore,
  normalizeMalScore,
  getOpportunityTier,
  calculateCompetitiveGapFromCount,
  calculateProfitHeadroom
} from './opportunity.ts';

test('calculateOpportunityScore applies exact formula weights', () => {
  // LD=100 (35%), GR=100 (25%), MV=100 (20%), CG=100 (20%) -> 100
  const maxScore = calculateOpportunityScore({
    localDemand: 100,
    globalRating: 100,
    merchVersatility: 100,
    competitiveGap: 100,
  });
  assert.equal(maxScore, 100);

  // LD=80 (28), GR=88 (22), MV=90 (18), CG=70 (14) -> 28 + 22 + 18 + 14 = 82
  const realisticScore = calculateOpportunityScore({
    localDemand: 80,
    globalRating: 88,
    merchVersatility: 90,
    competitiveGap: 70,
  });
  assert.equal(realisticScore, 82);

  // Bounds clamping: below 0 clamped to 0, above 100 clamped to 100
  const clampedMin = calculateOpportunityScore({
    localDemand: -20,
    globalRating: -5,
    merchVersatility: 0,
    competitiveGap: 0,
  });
  assert.equal(clampedMin, 0);

  const clampedMax = calculateOpportunityScore({
    localDemand: 150,
    globalRating: 120,
    merchVersatility: 100,
    competitiveGap: 100,
  });
  assert.equal(clampedMax, 100);
});

test('normalizeMalScore converts 10-point scale to 100', () => {
  assert.equal(normalizeMalScore(8.75), 87.5);
  assert.equal(normalizeMalScore(9.1), 91);
  assert.equal(normalizeMalScore(0), 0);
  assert.equal(normalizeMalScore(10), 100);
});

test('getOpportunityTier assigns correct tiers', () => {
  assert.equal(getOpportunityTier(89).tier, 'S-Tier');
  assert.equal(getOpportunityTier(85).tier, 'S-Tier');
  assert.equal(getOpportunityTier(79).tier, 'A-Tier');
  assert.equal(getOpportunityTier(75).tier, 'A-Tier');
  assert.equal(getOpportunityTier(65).tier, 'B-Tier');
  assert.equal(getOpportunityTier(50).tier, 'C-Tier');
});

test('calculateCompetitiveGapFromCount assigns inverse scores', () => {
  assert.equal(calculateCompetitiveGapFromCount(0), 100);
  assert.equal(calculateCompetitiveGapFromCount(1), 80);
  assert.equal(calculateCompetitiveGapFromCount(2), 60);
  assert.equal(calculateCompetitiveGapFromCount(3), 40);
  assert.equal(calculateCompetitiveGapFromCount(4), 20);
  assert.equal(calculateCompetitiveGapFromCount(6), 10);
});

test('calculateProfitHeadroom calculates accurate margins', () => {
  const result = calculateProfitHeadroom(1200, 600);
  assert.equal(result.marginBDT, 600);
  assert.equal(result.marginPercent, 50);

  const zeroResult = calculateProfitHeadroom(0, 500);
  assert.equal(zeroResult.marginBDT, 0);
  assert.equal(zeroResult.marginPercent, 0);
});
