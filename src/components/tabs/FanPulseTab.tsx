import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Plus, 
  Zap,
  CheckCircle2,
  ThumbsUp,
  MessageCircle,
  X
} from 'lucide-react';
import { FanPulseSignal, EmergingCandidate, IntentType } from '../../types/index.ts';
import { sheetsDb, mapSignalRow, mapEmergingRow } from '../../lib/sheetsApi.ts';

interface FanPulseTabProps {
  signals: FanPulseSignal[];
  emergingCandidates: EmergingCandidate[];
  onPromoteCandidate: (candidate: EmergingCandidate) => void;
  onAddSignal: (signal: FanPulseSignal) => void;
  theme?: 'dark' | 'light';
}

export const FanPulseTab: React.FC<FanPulseTabProps> = ({
  signals,
  emergingCandidates,
  onPromoteCandidate,
  onAddSignal
}) => {
  const [pulseList, setPulseList] = useState<FanPulseSignal[]>(signals);
  const [candidateList, setCandidateList] = useState<EmergingCandidate[]>(emergingCandidates);

  useEffect(() => {
    if (signals && signals.length > 0) {
      setPulseList(signals);
    }
  }, [signals]);

  useEffect(() => {
    if (emergingCandidates && emergingCandidates.length > 0) {
      setCandidateList(emergingCandidates);
    }
  }, [emergingCandidates]);

  // On Component Mount: Fetch from Google Sheets
  const fetchPulseAndCandidates = async () => {
    try {
      const signalData = await sheetsDb.getSignals();
      if (signalData && signalData.length > 0) {
        setPulseList(signalData.map(mapSignalRow));
      }

      const candData = await sheetsDb.getEmerging();
      if (candData && candData.length > 0) {
        setCandidateList(candData.map(mapEmergingRow));
      }
    } catch (err) {
      console.warn('fetchPulseAndCandidates warning:', err);
    }
  };

  useEffect(() => {
    fetchPulseAndCandidates();
  }, []);

  const [filterType, setFilterType] = useState<'All' | IntentType>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);

  // Simulation form state
  const [simName, setSimName] = useState('');
  const [simGroup, setSimGroup] = useState('Anime Freaks of Bangladesh (AFB)');
  const [simSnippet, setSimSnippet] = useState('');
  const [simIntent, setSimIntent] = useState<IntentType>('Purchase Intent');
  const [simProduct, setSimProduct] = useState('Oversized Hoodie');

  // Groups list for filter
  const allGroups = Array.from(new Set(pulseList.map(s => s.sourceGroup)));

  // Filtered signals
  const filteredSignals = pulseList.filter(s => {
    const matchesIntent = filterType === 'All' || s.intentType === filterType;
    const matchesGroup = sourceFilter === 'All' || s.sourceGroup === sourceFilter;
    return matchesIntent && matchesGroup;
  });

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simName.trim() || !simSnippet.trim()) return;

    const newSignalData = {
      candidate_name: simName.trim(),
      source_group: simGroup,
      post_snippet: simSnippet.trim(),
      intent_type: simIntent,
      product_target: simProduct.trim() || null,
      timestamp: 'Just now',
      reactions: 12,
      comments: 4,
      promoted: false
    };

    const newSignal: FanPulseSignal = {
      id: `pulse-${Date.now()}`,
      candidateName: simName.trim(),
      sourceGroup: simGroup,
      postSnippet: simSnippet.trim(),
      intentType: simIntent,
      productTarget: simProduct.trim() || undefined,
      timestamp: 'Just now',
      reactions: 12,
      comments: 4
    };

    onAddSignal(newSignal);
    setIsSimulateModalOpen(false);

    // Reset
    setSimName('');
    setSimSnippet('');
  };

  const handlePromoteCandidateCard = async (candidate: EmergingCandidate) => {
    const newCharacterData = {
      name: candidate.name,
      anime: candidate.suggestedAnime,
      opportunity_score: 87,
      local_demand: 85,
      global_rating: 88,
      merch_versatility: 85,
      competitive_gap: 90,
      trajectory: 'Rising',
      best_fit: ['Badge', 'Keychain', 'Acrylic Stand']
    };

    try {
      await sheetsDb.addCharacter(newCharacterData);
      setCandidateList(prev => prev.filter(c => c.id !== candidate.id));
      await fetchPulseAndCandidates();
    } catch (err) {
      console.warn('Sheets candidate promote error:', err);
    }

    onPromoteCandidate(candidate);
  };

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Header & Ingestion Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/50 dark:text-purple-300 shadow-sm text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Community Sentiment Engine</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="text-slate-500 dark:text-slate-400">Facebook BD Groups & Reddit Ingestion</span>
          </div>
          {/* Main Page Title: text-slate-900 dark:text-white font-bold text-3xl tracking-tight */}
          <h1 className="text-slate-900 dark:text-white font-bold text-3xl tracking-tight">
            Fan Pulse & Emerging Targets
          </h1>
          {/* Subtitles & Context Descriptions: text-slate-600 dark:text-slate-400 text-sm leading-relaxed */}
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mt-1 max-w-2xl">
            Harvested real-time demand signals separating explicit <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Purchase Intent</span> from casual fan engagement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSimulateModalOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-6 py-3 text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          <span>+ Ingest Pulse Signal</span>
        </button>
      </div>

      {/* 2. The Large Main Section Shelf: bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 md:p-8 transition-all duration-300 */}
      <div className="bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 md:p-8 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-white/80 dark:border-slate-800">
          <div>
            {/* Section Subheader: text-slate-800 dark:text-slate-100 font-semibold text-lg */}
            <h2 className="text-slate-800 dark:text-slate-100 font-semibold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Emerging Candidates (Heuristic Discovery)</span>
              {/* Shelf Category Badge: bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2 py-0.5 rounded-full text-[10px] */}
              <span className="bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                DISCOVERY SHELF
              </span>
            </h2>
            {/* Subtitles: text-slate-600 dark:text-slate-400 text-sm leading-relaxed */}
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mt-0.5">
              Unlisted character names detected in customer chatter ready to promote to the official Watchlist.
            </p>
          </div>
          {/* Pending Candidates Badge */}
          <span className="bg-white/80 text-purple-800 border border-purple-200 dark:bg-slate-900/80 dark:text-purple-300 dark:border-slate-800 shadow-sm font-semibold px-3 py-1 rounded-full text-xs font-mono">
            {candidateList.filter(c => !c.promoted).length} pending candidates
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {candidateList.map((candidate) => (
            <div
              key={candidate.id}
              className={`bg-white/85 border border-white/90 shadow-sm hover:shadow-md hover:bg-white dark:bg-[#0b0f19]/80 dark:border-slate-800 dark:hover:bg-[#0f1422] rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between ${
                candidate.promoted ? 'opacity-60 bg-white/50 dark:bg-slate-900/40' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono text-purple-700 dark:text-purple-400 font-semibold">
                    {candidate.suggestedAnime}
                  </span>
                  {/* Mention Count Badges: bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2.5 py-1 rounded-full text-xs */}
                  <span className="bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-semibold px-2.5 py-1 rounded-full text-xs font-mono tabular-nums">
                    {candidate.mentionCount} mentions
                  </span>
                </div>

                {/* Card Character Titles: text-slate-900 dark:text-white font-bold text-base */}
                <h3 className="text-slate-900 dark:text-white font-bold text-base mb-1.5">
                  {candidate.name}
                </h3>

                {/* Card Snippets & Quotes: text-slate-600 dark:text-slate-400 text-xs leading-relaxed italic */}
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed italic mb-4">
                  "{candidate.contextSnippet}"
                </p>

                {/* Source Attribution Text: text-slate-500 dark:text-slate-400 font-medium text-xs */}
                <div className="text-slate-500 dark:text-slate-400 font-medium text-xs mb-4">
                  Source: {candidate.sourceGroup}
                </div>
              </div>

              {/* "+ Add to Watchlist" Button on Cards */}
              <button
                type="button"
                disabled={candidate.promoted}
                onClick={() => handlePromoteCandidateCard(candidate)}
                className={`bg-white hover:bg-purple-50 text-purple-700 border border-purple-200/80 shadow-sm dark:bg-slate-900/80 dark:hover:bg-purple-950/50 dark:text-purple-300 dark:border-slate-800 font-semibold rounded-xl py-2 px-4 transition-all text-xs flex items-center justify-center gap-1.5 w-full cursor-pointer ${
                  candidate.promoted ? 'opacity-70 cursor-not-allowed bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700' : ''
                }`}
              >
                {candidate.promoted ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Added to Watchlist</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add to Watchlist</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Community Feed Container */}
      <div className="bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 md:p-8 transition-all duration-300">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/80 dark:border-slate-800">
          <div>
            <h2 className="text-slate-800 dark:text-slate-100 font-semibold text-lg">
              Community Feed Signals
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Indexed fan requests and discussions from Dhaka, Chittagong, and Sylhet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterType('All')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                filterType === 'All'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white/80 border border-white/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white shadow-sm'
              }`}
            >
              All Signals
            </button>
            <button
              type="button"
              onClick={() => setFilterType('Purchase Intent')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                filterType === 'Purchase Intent'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800/60 dark:text-emerald-300 shadow-sm'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Purchase Intent</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterType('Engagement Only')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                filterType === 'Engagement Only'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-purple-50 border border-purple-200 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/60 dark:text-purple-300 shadow-sm'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              <span>Engagement Only</span>
            </button>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="text-xs px-4 py-1.5 rounded-full bg-white/80 border border-white/90 text-slate-700 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-xs cursor-pointer ml-1"
            >
              <option value="All">All BD Groups</option>
              {allGroups.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Signals Stream Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSignals.map((signal) => {
            const isPurchase = signal.intentType === 'Purchase Intent';

            return (
              <div
                key={signal.id}
                className="bg-white/85 border border-white/90 shadow-sm hover:shadow-md dark:bg-[#0b0f19]/80 dark:border-slate-800 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-slate-900 dark:text-white font-bold text-base">
                      {signal.candidateName}
                    </span>

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      isPurchase
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                        : 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60'
                    }`}>
                      {signal.intentType}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed italic mb-4">
                    "{signal.postSnippet}"
                  </p>

                  {signal.productTarget && (
                    <div className="mb-3">
                      <span className="text-slate-500 dark:text-slate-400 font-medium text-xs">Target Product: </span>
                      <span className="text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800/50">
                        {signal.productTarget}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-500 dark:text-slate-400 font-medium text-xs">
                  <span>{signal.sourceGroup}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {signal.reactions}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {signal.comments}
                    </span>
                    <span>{signal.timestamp}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ingest Signal Modal */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-lg backdrop-blur-3xl bg-white/95 dark:bg-[#0f1422]/95 border border-white/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 md:p-8 relative text-slate-900 dark:text-white">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400">
                  Extension Signal Simulator
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Ingest Community Fan Signal</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSimulateModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mentioned Character / Series *
                </label>
                <input
                  type="text"
                  required
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="e.g., Sung Jin-woo, Gojo, Taro Sakamoto"
                  className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Target Product Format
                </label>
                <input
                  type="text"
                  value={simProduct}
                  onChange={(e) => setSimProduct(e.target.value)}
                  placeholder="e.g., Oversized Hoodie, Acrylic Stand, Badge 4-Pack"
                  className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Intent Classification
                  </label>
                  <select
                    value={simIntent}
                    onChange={(e) => setSimIntent(e.target.value as IntentType)}
                    className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Purchase Intent">Purchase Intent</option>
                    <option value="Engagement Only">Engagement Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Source Community
                  </label>
                  <select
                    value={simGroup}
                    onChange={(e) => setSimGroup(e.target.value)}
                    className="w-full px-4 py-2 text-xs rounded-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Anime Freaks of Bangladesh (AFB)">Anime Freaks of Bangladesh (AFB)</option>
                    <option value="Otaku BD Community">Otaku BD Community</option>
                    <option value="r/bangladesh - Otaku Thread">r/bangladesh - Otaku Thread</option>
                    <option value="BD Anime Merch Bazaar">BD Anime Merch Bazaar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Post Snippet / Quotation *
                </label>
                <textarea
                  required
                  rows={3}
                  value={simSnippet}
                  onChange={(e) => setSimSnippet(e.target.value)}
                  placeholder="Paste comment or post excerpt showing customer intent..."
                  className="w-full p-3 text-xs rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-6 py-2.5 text-xs transition-all"
                >
                  Ingest Signal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
