import React, { useState, useEffect } from 'react';
import { Star, MapPin, Clock, RotateCcw, Navigation } from 'lucide-react';

const TAB_CONFIG = {
  charging: {
    title: '⚡ 沿途充电站与交通枢纽',
    categories: ['ev_charging', 'border_port'],
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    emptyHint: '当前方案暂无充电/枢纽标注，可切换至其他分类查看。',
  },
  hotel: {
    title: '🏨 200元内含早住宿推荐片区',
    categories: ['hotel'],
    badgeColor: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
    emptyHint: '当前历史方案未单独拆出酒店点位，可在「逐日行程」查看每日推荐过夜酒店。',
  },
  food: {
    title: '🍲 各地一人食特色美食与夜市',
    categories: ['gourmet', 'night_market'],
    badgeColor: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    emptyHint: '当前筛选下暂无美食点位。',
  },
  sight: {
    title: '🏔️ 核心必去景点与观景机位',
    categories: ['attraction'],
    badgeColor: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
    emptyHint: '当前筛选下暂无景点。',
  },
};

export default function POIAtlas({ pois = [], onFocusPoi, mode = 'sight' }) {
  const [selectedCity, setSelectedCity] = useState('all');
  const config = TAB_CONFIG[mode] || TAB_CONFIG.sight;

  useEffect(() => {
    setSelectedCity('all');
  }, [mode, pois]);

  const categoryPois = (pois || []).filter((p) => config.categories.includes(p.category));
  const uniqueCities = Array.from(new Set(categoryPois.map((p) => p.city))).filter(Boolean);
  const cities = ['all', ...uniqueCities];

  const filteredPois = categoryPois.filter((p) => selectedCity === 'all' || p.city === selectedCity);

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1 text-slate-200">
      {/* Header & City Filter */}
      <div className="bg-dark-850 p-3 rounded-xl border border-slate-800 mb-3 sticky top-0 z-10 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-slate-100">{config.title}</h3>
          <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${config.badgeColor}`}>
            共 {filteredPois.length} 处
          </span>
        </div>

        {uniqueCities.length > 1 && (
          <div className="flex items-center space-x-1 overflow-x-auto pt-2 border-t border-slate-800/70">
            <span className="text-[10px] text-slate-500 shrink-0 mr-1">城市:</span>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition ${
                  selectedCity === city
                    ? 'bg-amber-500 text-dark-900 font-bold'
                    : 'bg-dark-900 text-slate-400 hover:text-slate-100'
                }`}
              >
                {city === 'all' ? '全部' : city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredPois.length === 0 && (
        <div className="bg-dark-850 p-6 rounded-xl border border-slate-800 text-center my-4">
          <p className="text-xs text-slate-400 leading-relaxed">{config.emptyHint}</p>
          {selectedCity !== 'all' && (
            <button
              onClick={() => setSelectedCity('all')}
              className="mt-3 px-3 py-1.5 bg-amber-500 text-dark-900 font-bold text-xs rounded-lg inline-flex items-center space-x-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重置城市筛选</span>
            </button>
          )}
        </div>
      )}

      {/* Cards */}
      <div className="space-y-2.5 pb-8">
        {filteredPois.map((poi) => (
          <div
            key={poi.id}
            onClick={() => onFocusPoi && onFocusPoi(poi)}
            className="bg-dark-850 hover:bg-slate-800/80 p-3 rounded-xl border border-slate-800 hover:border-amber-500/50 cursor-pointer transition group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 mb-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                    D{poi.day_number} · {poi.city}
                  </span>
                  {poi.tag && (
                    <span className="text-[10px] text-slate-400 truncate">{poi.tag}</span>
                  )}
                </div>
                <h4 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition">
                  {poi.name}
                </h4>
              </div>
              <div className="flex items-center space-x-0.5 text-amber-400 shrink-0 text-[11px] font-bold">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{poi.rating || 4.8}</span>
              </div>
            </div>

            {poi.must_try && (
              <div className="mt-2 text-[11px] text-emerald-300/90 bg-dark-900/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-300">推荐/要点：</span>
                {poi.must_try}
              </div>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
              {poi.ticket_info && <span className="text-amber-300/90 font-medium">💰 {poi.ticket_info}</span>}
              {poi.open_hours && (
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{poi.open_hours}</span>
                </span>
              )}
            </div>

            {poi.tips && (
              <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">{poi.tips}</p>
            )}

            <div className="mt-2 pt-1.5 border-t border-slate-800/70 flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center space-x-1 truncate">
                <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                <span className="truncate">{poi.address}</span>
              </span>
              <span className="text-amber-400 font-semibold flex items-center space-x-0.5 shrink-0 ml-2">
                <Navigation className="w-3 h-3" />
                <span>定位</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
