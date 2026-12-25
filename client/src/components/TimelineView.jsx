import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Moon,
  Sun,
  Sunrise,
  AlertTriangle,
  Zap,
  Ticket,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Wallet,
  Building2,
  RefreshCw,
  Backpack,
  CheckSquare,
  Square,
} from 'lucide-react';
import { getPrepForProject } from '../data/prepData';

const shortCity = (name = '') =>
  name
    .replace('杭州✈️成都天府', '杭州✈️成都')
    .replace('春熙路·新南门', '新南门')
    .replace('双桥沟全天深度游', '双桥沟')
    .replace('四姑娘山·长坪沟', '长坪沟')
    .replace('成都东 → 三星堆', '三星堆')
    .replace('黄龙九寨 → 九寨沟口', '九寨沟口')
    .replace('天府机场✈️杭州', '成都✈️杭州')
    .replace('杭州✈️丽江三义', '杭州✈️丽江')
    .replace('丽江古城/束河', '丽江古城')
    .replace('虎跳峡·香格里拉', '虎跳峡·香市')
    .replace('德钦·飞来寺', '飞来寺')
    .replace('飞来寺/西当', '飞来寺')
    .replace('雨崩村·神瀑徒步', '雨崩神瀑')
    .replace('雨崩冰湖 → 返飞来寺', '雨崩冰湖→飞来寺')
    .replace('孔雀山垭口 → 香格里拉', '孔雀山→香市')
    .replace('昆明长水机场', '昆明机场')
    .replace('昆明滇池/海埂', '昆明海埂')
    .replace('昆明海埂大坝', '海埂大坝')
    .replace('大理（苍山·跨年夜）', '大理苍山')
    .replace('丽江三义机场✈️杭州', '丽江✈️杭州')
    .replace('丽江古城/白沙', '丽江白沙')
    .replace('玉龙雪山·蓝月谷', '玉龙雪山');

export default function TimelineView({
  projectId = 'proj-sichuan',
  days = [],
  onFocusDay,
  activeDayNumber,
  dailyBudgets = [],
  onOpenExpenseModal,
  onSyncWeather,
  isSyncingWeather = false,
  checkedMap = {},
  onToggleCheck,
}) {
  const projectPrep = getPrepForProject(projectId);
  const [expandedDay, setExpandedDay] = useState(activeDayNumber || null);

  useEffect(() => {
    if (activeDayNumber !== null && activeDayNumber !== undefined) {
      setExpandedDay(activeDayNumber);
    }
  }, [activeDayNumber]);

  const handleToggleDay = (day) => {
    const next = expandedDay === day.day_number ? null : day.day_number;
    setExpandedDay(next);
    if (next) {
      onFocusDay && onFocusDay(day);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1 text-slate-200">
      {/* Compact Top Day Strip */}
      <div className="bg-dark-850 px-2.5 py-2 rounded-xl border border-slate-800 mb-2.5 sticky top-0 z-20 shadow-lg">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-slate-200">
            按天速览（点击序号联动地图 `1~{days.length}` 段，展开看详情）
          </span>
          {onSyncWeather && (
            <button
              onClick={onSyncWeather}
              disabled={isSyncingWeather}
              className="text-[10px] text-cyan-300 hover:text-cyan-200 flex items-center space-x-1"
              title="实时拉取最新气象台API预报"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncingWeather ? 'animate-spin' : ''}`} />
              <span>刷新气象API</span>
            </button>
          )}
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto pb-0.5">
          {days.map((d) => {
            const isSelected = expandedDay === d.day_number;
            return (
              <button
                key={d.id}
                onClick={() => {
                  setExpandedDay(d.day_number);
                  onFocusDay && onFocusDay(d);
                  const el = document.getElementById(`day-card-${d.day_number}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`flex items-center space-x-1 px-2 py-1 rounded-lg border text-[11px] font-bold shrink-0 transition ${
                  isSelected
                    ? 'bg-amber-500 text-dark-900 border-amber-400 shadow'
                    : 'bg-dark-900 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span>{d.day_number}</span>
                <span className="text-[10px] opacity-80">{d.date_str}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ultra-Clean De-Cluttered Day Cards */}
      <div className="space-y-2 pb-8">
        {days.map((day) => {
          const isExpanded = expandedDay === day.day_number;
          const dayBudget = (dailyBudgets || []).find((b) => b.day_number === day.day_number);
          const extrasSum = (dayBudget?.extraItems || []).reduce((s, it) => s + (Number(it.amount) || 0), 0);
          const daySum = dayBudget
            ? Math.round(
                ((Number(dayBudget.toll) || 0) +
                  (Number(dayBudget.fuel) || 0) +
                  (Number(dayBudget.lodging) || 0) +
                  (Number(dayBudget.food) || 0) +
                  (Number(dayBudget.other) || 0) +
                  extrasSum) *
                  100
              ) / 100
            : 0;

          const amapUrl = `https://uri.amap.com/navigation?from=${day.from_coords || ''},${encodeURIComponent(
            day.start_city
          )}&to=${day.to_coords || ''},${encodeURIComponent(
            day.end_city
          )}&mode=car&policy=1&coordinate=wgs84&callnative=1&src=roadbook`;

          const weatherIcon = day.end_weather ? day.end_weather.split(' ')[0] : '🌤️';

          return (
            <div
              id={`day-card-${day.day_number}`}
              key={day.id}
              className={`rounded-xl border transition-all ${
                isExpanded
                  ? 'bg-dark-850 border-amber-500/60 shadow-lg'
                  : 'bg-dark-850/75 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Minimalist 2-Line Summary Header */}
              <div
                onClick={() => handleToggleDay(day)}
                className="px-3 py-2.5 cursor-pointer flex items-center justify-between gap-2 select-none"
              >
                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                  {/* Route Segment Number Shield (matches Map 1..7 badge!) */}
                  <div
                    className={`w-8 h-8 rounded-lg flex flex-col items-center justify-center shrink-0 font-black border ${
                      isExpanded
                        ? 'bg-amber-500 text-dark-900 border-amber-300'
                        : 'bg-dark-900 text-amber-400 border-slate-700'
                    }`}
                  >
                    <span className="text-xs leading-none">{day.day_number}</span>
                    <span className="text-[8px] font-bold opacity-80 leading-none mt-0.5">{day.date_str}</span>
                  </div>

                  {/* Concise Summary Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-100 truncate">
                      <span className="truncate">
                        {shortCity(day.start_city)} → {shortCity(day.end_city)}
                      </span>
                      <span className="text-[10px] font-normal text-slate-400 shrink-0">
                        · {day.distance_km}km
                      </span>
                      {day.end_temp && (
                        <span className="text-[10px] font-semibold text-cyan-300 shrink-0">
                          {weatherIcon} {day.end_temp}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{day.title}</div>
                  </div>
                </div>

                {/* Compact Right Action Pills (Mini Amap + In-place Expense Modal Trigger) */}
                <div className="flex items-center space-x-1 shrink-0">
                  <a
                    href={amapUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-1.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-slate-700 text-[10px] font-semibold flex items-center space-x-0.5 transition"
                    title="唤起高德地图导航"
                  >
                    <Navigation className="w-2.5 h-2.5 text-amber-400" />
                    <span>高德</span>
                  </a>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenExpenseModal && onOpenExpenseModal(day.day_number);
                    }}
                    className="px-1.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center space-x-0.5 transition"
                    title="原地弹出单日快捷记账（不跳转Tab）"
                  >
                    <Wallet className="w-2.5 h-2.5" />
                    <span>¥{daySum}</span>
                  </button>

                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-amber-400 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 ml-0.5" />
                  )}
                </div>
              </div>

              {/* Expanded Detailed Section (Only shown when clicked) */}
              {isExpanded && (
                <div className="px-3 pb-3 pt-2 border-t border-slate-800/80 text-[11px] space-y-2">
                  {/* Daily Actionable Prep & Transit/Scenic Precautions Block */}
                  {(() => {
                    const customPrep = projectPrep?.dailyPrep?.[day.day_number];
                    const prepList =
                      customPrep && customPrep.length > 0
                        ? customPrep
                        : [
                            day.ticket_tips && { id: `auto-${day.id}-1`, text: `票务/预约：${day.ticket_tips}` },
                            day.energy_tips && { id: `auto-${day.id}-2`, text: `乘车/补能：${day.energy_tips}` },
                            day.driving_tips && { id: `auto-${day.id}-3`, text: `当日注意：${day.driving_tips}` },
                          ].filter(Boolean);

                    if (!prepList.length) return null;
                    return (
                      <div className="bg-amber-950/20 border border-amber-500/40 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-amber-300 flex items-center space-x-1.5">
                            <Backpack className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>D{day.day_number} 今日乘车 & 进景区必看准备（点击可勾选）</span>
                          </span>
                        </div>
                        <div className="space-y-1">
                          {prepList.map((item) => {
                            const isChecked = !!checkedMap[item.id];
                            const isAlert = item.text.includes('🚨') || item.text.includes('严禁') || item.text.includes('红线');
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => onToggleCheck && onToggleCheck(item.id)}
                                className={`w-full text-left px-2 py-1.5 rounded-lg border flex items-start space-x-2 transition ${
                                  isChecked
                                    ? 'bg-emerald-950/25 border-emerald-800/40 text-slate-400'
                                    : isAlert
                                    ? 'bg-rose-950/30 border-rose-800/50 text-rose-100 hover:border-rose-600/60'
                                    : 'bg-dark-900/80 border-slate-800 text-slate-100 hover:border-slate-700'
                                }`}
                              >
                                {isChecked ? (
                                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 text-amber-400/80 shrink-0 mt-0.5" />
                                )}
                                <span className={`text-[11px] leading-relaxed ${isChecked ? 'line-through opacity-70' : ''}`}>
                                  {item.text}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Compact Weather Box */}
                  {(day.start_weather || day.end_weather) && (
                    <div className="bg-slate-900/90 p-2 rounded-lg border border-cyan-900/50 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-cyan-300 flex items-center space-x-1">
                          <CloudSun className="w-3 h-3" />
                          <span>
                            {day.start_weather} ({day.start_temp}) → {day.end_weather} ({day.end_temp})
                          </span>
                        </span>
                        <span className="text-slate-400">降水 {day.end_rain_prob || 0}%</span>
                      </div>
                      {day.weather_tips && (
                        <div className="text-[10px] text-slate-300 leading-relaxed">
                          <span className="text-amber-400 font-semibold">气象提醒：</span>
                          {day.weather_tips}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Concise Lodging & Route Line */}
                  <div className="bg-dark-900/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80 space-y-1 text-[10px] text-slate-300">
                    <div>
                      <span className="text-slate-400">🛣️ 路线/方式：</span>
                      <span className="font-medium text-slate-200">{day.highway_codes}</span>
                    </div>
                    {day.lodging_city && (
                      <div className="flex items-start space-x-1">
                        <Building2 className="w-3 h-3 text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                          <span className="text-slate-400">过夜住宿：</span>
                          <span className="text-indigo-200 font-medium">{day.lodging_city}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Morning / Afternoon / Evening */}
                  <div className="space-y-1.5">
                    <div className="flex items-start space-x-1.5 bg-dark-900/50 p-2 rounded-lg border border-slate-800/50">
                      <Sunrise className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="leading-relaxed text-slate-300">
                        <b className="text-slate-100 mr-1">上午：</b>
                        {day.morning_plan}
                      </div>
                    </div>
                    <div className="flex items-start space-x-1.5 bg-dark-900/50 p-2 rounded-lg border border-slate-800/50">
                      <Sun className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                      <div className="leading-relaxed text-slate-300">
                        <b className="text-slate-100 mr-1">下午：</b>
                        {day.afternoon_plan}
                      </div>
                    </div>
                    <div className="flex items-start space-x-1.5 bg-dark-900/50 p-2 rounded-lg border border-slate-800/50">
                      <Moon className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                      <div className="leading-relaxed text-slate-300">
                        <b className="text-slate-100 mr-1">晚间：</b>
                        {day.evening_plan}
                      </div>
                    </div>
                  </div>

                  {/* Tips Pills */}
                  {day.energy_tips && (
                    <div className="flex items-start space-x-1.5 bg-emerald-950/30 border border-emerald-800/40 p-2 rounded-lg text-[10px] text-slate-300 leading-relaxed">
                      <Zap className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <b className="text-emerald-300 mr-1">补能/交通：</b>
                        {day.energy_tips}
                      </div>
                    </div>
                  )}

                  {day.ticket_tips && (
                    <div className="flex items-start space-x-1.5 bg-sky-950/30 border border-sky-800/40 p-2 rounded-lg text-[10px] text-slate-300 leading-relaxed">
                      <Ticket className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />
                      <div>
                        <b className="text-sky-300 mr-1">票务/小团：</b>
                        {day.ticket_tips}
                      </div>
                    </div>
                  )}

                  {day.driving_tips && (
                    <div className="flex items-start space-x-1.5 bg-rose-950/30 border border-rose-800/40 p-2 rounded-lg text-[10px] text-slate-300 leading-relaxed">
                      <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <b className="text-rose-300 mr-1">安全避坑：</b>
                        {day.driving_tips}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
