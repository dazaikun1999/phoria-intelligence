import React, { useState, useEffect } from 'react';
import { 
  Coins, 
  Plus, 
  Store, 
  Trash2, 
  TrendingUp, 
  X,
  Sparkles
} from 'lucide-react';
import { 
  CompetitorPriceRecord, 
  CompetitorShop, 
  MerchProductType 
} from '../../types/index.ts';
import { calculateProfitHeadroom } from '../../utils/opportunity.ts';
import { sheetsDb, mapPriceRow } from '../../lib/sheetsApi.ts';

interface CompetitorWatchTabProps {
  prices: CompetitorPriceRecord[];
  onAddPrice: (record: CompetitorPriceRecord) => void;
  onDeletePrice: (id: string) => void;
  theme?: 'dark' | 'light';
}

export const CompetitorWatchTab: React.FC<CompetitorWatchTabProps> = ({
  prices,
  onAddPrice,
  onDeletePrice
}) => {
  const [competitorPrices, setCompetitorPrices] = useState<CompetitorPriceRecord[]>(prices);

  useEffect(() => {
    if (prices && prices.length > 0) {
      setCompetitorPrices(prices);
    }
  }, [prices]);

  // On Component Mount: Fetch all records from Google Sheets
  const fetchPrices = async () => {
    try {
      const data = await sheetsDb.getPrices();
      if (data && data.length > 0) {
        setCompetitorPrices(data.map(mapPriceRow));
      }
    } catch (err) {
      console.warn('fetchPrices exception:', err);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<'All' | MerchProductType>('All');
  const [selectedShop, setSelectedShop] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Add price modal state
  const [formShop, setFormShop] = useState<CompetitorShop>('Otaku Corner BD');
  const [formCategory, setFormCategory] = useState<MerchProductType>('Badge Sets');
  const [formProduct, setFormProduct] = useState('');
  const [formPrice, setFormPrice] = useState<number>(350);
  const [formCost, setFormCost] = useState<number>(110);
  const [formStock, setFormStock] = useState<'In Stock' | 'Pre-order' | 'Sold Out'>('In Stock');
  const [formNotes, setFormNotes] = useState('');

  const shops: CompetitorShop[] = [
    'Otaku Corner BD',
    'Anime Ghor Bangladesh',
    'Knock',
    'Kawaii Dhaka',
    'My Shop (FanPhoria)'
  ];

  const categories: MerchProductType[] = [
    'Badge Sets',
    'Acrylic Stands',
    'Keychains',
    'Oversized Hoodies'
  ];

  // Filtered prices
  const filteredPrices = competitorPrices.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesShop = selectedShop === 'All' || p.shopName === selectedShop;
    return matchesCat && matchesShop;
  });

  // Calculate market average and cheapest per category
  const categoryStats = categories.map(cat => {
    const items = competitorPrices.filter(p => p.category === cat);
    if (items.length === 0) return { category: cat, avg: 0, min: 0, fanPhoriaPrice: 0, inHouseCost: 0 };

    const pricesList = items.map(i => i.priceBDT);
    const avg = Math.round(pricesList.reduce((acc, v) => acc + v, 0) / pricesList.length);
    const min = Math.min(...pricesList);
    const fanPhoriaItem = items.find(i => i.shopName === 'My Shop (FanPhoria)');
    const inHouseCost = fanPhoriaItem?.inHouseCostBDT || (cat === 'Badge Sets' ? 110 : cat === 'Acrylic Stands' ? 240 : cat === 'Keychains' ? 65 : 720);

    return {
      category: cat,
      avg,
      min,
      fanPhoriaPrice: fanPhoriaItem?.priceBDT || 0,
      inHouseCost
    };
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProduct.trim() || formPrice <= 0) return;

    const newPriceData = {
      shop_name: formShop,
      category: formCategory,
      product_description: formProduct.trim(),
      price: formPrice,
      stock_status: formStock
    };

    const newRecord: CompetitorPriceRecord = {
      id: `price-${Date.now()}`,
      shopName: formShop,
      category: formCategory,
      productName: formProduct.trim(),
      priceBDT: formPrice,
      stockStatus: formStock,
      inHouseCostBDT: formCost,
      lastUpdated: new Date().toISOString().split('T')[0],
      notes: formNotes.trim() || undefined
    };

    try {
      await sheetsDb.addPrice(newPriceData);
      await fetchPrices();
    } catch (err) {
      console.warn('Sheets competitor price insert error:', err);
    }

    onAddPrice(newRecord);
    setIsAddModalOpen(false);

    // Reset
    setFormProduct('');
    setFormNotes('');
  };

  const glassCardClass = "bg-white/80 border border-white/90 shadow-[0_15px_35px_rgba(0,0,0,0.03)] dark:bg-[#0f1422]/75 dark:border-slate-800 dark:shadow-2xl backdrop-blur-xl rounded-3xl p-6 transition-all duration-300";

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/90 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 shadow-sm text-xs font-semibold mb-2">
            <Coins className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Pricing & Margin Intelligence</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-500 dark:text-slate-400">Bangladesh Anime Retail Surveillance</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Competitor Price Watch & Margin Headroom
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Real-time tracking of Otaku Corner BD, Anime Ghor, Knock, and Kawaii Dhaka versus FanPhoria factory cost structures.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-5 py-2.5 text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Competitor Price</span>
        </button>
      </div>

      {/* Product Category Cards: 3-Column Layout (Factory Cost, Market Avg, Projected Margin) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categoryStats.map(stat => {
          const headroom = calculateProfitHeadroom(stat.fanPhoriaPrice || stat.avg, stat.inHouseCost);

          return (
            <div key={stat.category} className={glassCardClass}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {stat.category}
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                  {headroom.marginPercent}% Headroom
                </span>
              </div>

              {/* 3 Column Layout: Factory Cost, Market Avg, Projected Margin */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-white/60 border border-white/70 dark:bg-slate-900/60 dark:border-slate-800/60 mb-4 text-center">
                <div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Factory Cost
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white font-mono mt-0.5">
                    BDT {stat.inHouseCost}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Market Avg
                  </div>
                  <div className="text-sm font-extrabold text-purple-700 dark:text-purple-300 font-mono mt-0.5">
                    BDT {stat.avg}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Margin
                  </div>
                  <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                    +BDT {headroom.marginBDT}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                <span>FanPhoria Price:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  BDT {stat.fanPhoriaPrice || stat.min}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Price Comparison Table Container */}
      <div className={glassCardClass}>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-white/80 border border-white/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                    : 'bg-white/80 border border-white/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium hidden sm:inline">Filter Shop:</span>
            <select
              value={selectedShop}
              onChange={(e) => setSelectedShop(e.target.value)}
              className="text-xs px-4 py-1.5 rounded-full bg-white/80 border border-white/90 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400/40 shadow-xs cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">All Bangladeshi Shops</option>
              {shops.map(shop => (
                <option key={shop} value={shop} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{shop}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table with relaxed vertical row padding py-5 px-6 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-5 px-6">Shop Name</th>
                <th className="py-5 px-6">Category</th>
                <th className="py-5 px-6">Product Description</th>
                <th className="py-5 px-6 text-right">Price (BDT)</th>
                <th className="py-5 px-6">Stock Status</th>
                <th className="py-5 px-6 text-right">Margin vs In-House</th>
                <th className="py-5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm">
              {filteredPrices.map((item) => {
                const isFanPhoria = item.shopName === 'My Shop (FanPhoria)';
                const catStat = categoryStats.find(s => s.category === item.category);
                const isCheapest = catStat && item.priceBDT === catStat.min;
                const margin = item.priceBDT - item.inHouseCostBDT;

                return (
                  <tr 
                    key={item.id}
                    className={`transition-colors ${
                      isFanPhoria
                        ? 'bg-purple-50/70 dark:bg-purple-950/20 font-medium'
                        : 'hover:bg-white/50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {/* Shop Name */}
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <Store className={`w-4 h-4 ${isFanPhoria ? 'text-purple-600' : 'text-slate-400'}`} />
                        <span className={isFanPhoria ? 'text-purple-700 dark:text-purple-300 font-bold' : 'text-slate-900 dark:text-slate-200'}>
                          {item.shopName}
                        </span>
                        {isFanPhoria && (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/50 font-mono font-bold">
                            In-House
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-5 px-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {item.category}
                    </td>

                    {/* Product */}
                    <td className="py-5 px-6">
                      <div className="text-slate-900 dark:text-white font-semibold">{item.productName}</div>
                      {item.notes && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 italic mt-0.5">{item.notes}</div>
                      )}
                    </td>

                    {/* Price (BDT) */}
                    <td className="py-5 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          BDT {item.priceBDT}
                        </span>
                        {isCheapest && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                            Cheapest
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Stock Status */}
                    <td className="py-5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        item.stockStatus === 'In Stock'
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40'
                          : item.stockStatus === 'Pre-order'
                            ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/40'
                            : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40'
                      }`}>
                        {item.stockStatus}
                      </span>
                    </td>

                    {/* Margin Headroom */}
                    <td className="py-5 px-6 text-right font-mono tabular-nums text-sm">
                      <span className={margin > 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        +BDT {margin} ({Math.round((margin / item.priceBDT) * 100)}%)
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-5 px-6 text-right">
                      {!isFanPhoria && (
                        <button
                          type="button"
                          onClick={() => onDeletePrice(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-full transition-colors cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Competitor Price Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md">
          <div className="w-full max-w-lg backdrop-blur-3xl bg-white/95 dark:bg-[#0f1422]/95 border border-white/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 md:p-8 relative text-slate-900 dark:text-white">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400">
                  Market Surveillance
                </span>
                <h3 className="text-xl font-bold">Log Competitor Price Point</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Store Name
                  </label>
                  <select
                    value={formShop}
                    onChange={(e) => setFormShop(e.target.value as CompetitorShop)}
                    className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  >
                    {shops.map(s => (
                      <option key={s} value={s} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Product Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => {
                      const cat = e.target.value as MerchProductType;
                      setFormCategory(cat);
                      setFormCost(cat === 'Badge Sets' ? 110 : cat === 'Acrylic Stands' ? 240 : cat === 'Keychains' ? 65 : 720);
                    }}
                    className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  >
                    {categories.map(c => (
                      <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Product Description *
                </label>
                <input
                  type="text"
                  required
                  value={formProduct}
                  onChange={(e) => setFormProduct(e.target.value)}
                  placeholder="e.g., Solo Leveling Holographic 58mm Badge 4-Pack"
                  className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Retail Price (BDT) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    In-House Cost (BDT)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formCost}
                    onChange={(e) => setFormCost(Number(e.target.value))}
                    className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Stock Status
                  </label>
                  <select
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value as any)}
                    className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  >
                    <option value="In Stock" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">In Stock</option>
                    <option value="Pre-order" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Pre-order</option>
                    <option value="Sold Out" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Sold Out</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Quality Notes & Finishes
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g., UV matte finish, double acrylic layer"
                  className="w-full px-4 py-2 text-xs rounded-full bg-white/80 border border-slate-200 dark:bg-slate-900/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-purple-400/40 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium shadow-md shadow-purple-500/20 rounded-full px-5 py-2.5 text-xs transition-all cursor-pointer"
                >
                  Log Competitor Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
