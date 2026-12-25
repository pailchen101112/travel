import React from 'react';
import { CalendarDays, Car, Route, CloudSun, Wallet } from 'lucide-react';

export default function KpiRibbon({ currentPlan, stats, activeDayNumber, days = [] }) {
  const activeDay = days.find((d) => d.day_number === activeDayNumber);
  const isYunnan =
    currentPlan?.id?.startsWith('plan-yn') ||
    currentPlan?.id?.startsWith('plan-meili') ||
    currentPlan?.id?.startsWith('plan-sc7');

  const budgetFormatted = Number(currentPlan?.est_total_budget || 3208.67).toLocaleString('zh-CN', {
    maximumFractionDigits: 2,
  });

  const weatherText =
    activeDay && activeDay.end_weather
      ? `D${activeDay.day_number} ${activeDay.end_weather} ${activeDay.end_temp}`
      : currentPlan?.weather_brief || '12.29-01.04 实时天气';

  return (
    <div className="bg-dark-950/90 border-b border-slate-800 px-2.5 md:px-3 py-1.5 md:py-2 shrink-0 z-20">
      {/* Mobile Slim Horizontal Scrollable Pills (< 768px) */}
      <div className="flex md:hidden items-center space-x-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-300 font-extrabold">
          💰 ¥{budgetFormatted}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800 text-slate-200 font-semibold">
          📅 {currentPlan?.date_range || '12.29–01.04'} ({stats.daysCount || 7}天)
        </span>
        <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800 text-cyan-300 font-semibold">
          🌤️ {weatherText}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800 text-sky-300 font-medium">
          {currentPlan?.sub_name || currentPlan?.transport_mode}
        </span>
      </div>

      {/* Desktop 5-Card Grid (>= 768px) */}
      <div className="hidden md:grid md:grid-cols-5 gap-2">
        {/* 1. Date & Days */}
        <div className="bg-dark-900/90 border border-slate-800 rounded-lg px-3 py-1.5 flex items-center space-x-2.5">
          <CalendarDays className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400">行程周期</div>
            <div className="text-xs font-bold text-slate-100 truncate">
              {currentPlan?.date_range || '12.29 – 01.04'}
              <span className="text-amber-400 ml-1">
                ({stats.daysCount || currentPlan?.total_days || 7}天{Math.max((stats.daysCount || 7) - 1, 1)}晚)
              </span>
            </div>
          </div>
        </div>

        {/* 2. Transport Mode */}
        <div className="bg-dark-900/90 border border-slate-800 rounded-lg px-3 py-1.5 flex items-center space-x-2.5">
          <Car className="w-4 h-4 text-sky-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400">当前出行子方案</div>
            <div className="text-xs font-bold text-sky-300 truncate" title={currentPlan?.transport_mode}>
              {currentPlan?.sub_name || currentPlan?.transport_mode || '🎫 已出票实单专案'}
            </div>
          </div>
        </div>

        {/* 3. Distance & Transport Cost */}
        <div className="bg-dark-900/90 border border-slate-800 rounded-lg px-3 py-1.5 flex items-center space-x-2.5">
          <Route className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400">总里程 / 交通费</div>
            <div className="text-xs font-bold text-slate-100 truncate">
              {(stats.totalDistanceKm || currentPlan?.total_distance_km || 1356).toLocaleString()} km
              <span className="text-emerald-400 ml-1.5 font-semibold">
                {currentPlan?.id === 'plan-sc7-booked'
                  ? '机票¥890+火车大巴¥526.62'
                  : currentPlan?.id === 'plan-meili-tour'
                  ? '领队·四驱车·住宿全含'
                  : currentPlan?.id === 'plan-meili-suv'
                  ? `油¥${stats.estFuelCost || 680}+路¥${stats.estTollCost || 215}`
                  : currentPlan?.id === 'plan-meili-rail'
                  ? `动车+越野拼车¥${stats.estTollCost || 895}`
                  : currentPlan?.id === 'plan-yn-ev'
                  ? `电¥${stats.estFuelCost || 145}+路¥${stats.estTollCost || 300}`
                  : currentPlan?.id === 'plan-yn-tour'
                  ? '车导门票一价全含'
                  : currentPlan?.id === 'plan-yn-taxi'
                  ? `动车¥${stats.estTollCost || 215}+打车`
                  : `路¥${stats.estTollCost || 1060}`}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Weather Trend */}
        <div className="bg-dark-900/90 border border-slate-800 rounded-lg px-3 py-1.5 flex items-center space-x-2.5">
          <CloudSun className="w-4 h-4 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400">
              {activeDay ? `D${activeDay.day_number} (${activeDay.date_str}) 天气` : '全程天气趋势'}
            </div>
            <div className="text-xs font-bold text-cyan-200 truncate">{weatherText}</div>
          </div>
        </div>

        {/* 5. Est Total Budget */}
        <div className="bg-dark-900/90 border border-amber-500/30 rounded-lg px-3 py-1.5 flex items-center space-x-2.5">
          <Wallet className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400">单人全包预估</div>
            <div className="text-xs font-black text-amber-400 truncate">
              ¥{budgetFormatted}
              <span className="text-[10px] font-normal text-slate-400 ml-1">
                {currentPlan?.id === 'plan-sc7-booked'
                  ? '(原单估算¥3,208.67)'
                  : isYunnan
                  ? '含机票/6晚住宿'
                  : '含路油食宿'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
