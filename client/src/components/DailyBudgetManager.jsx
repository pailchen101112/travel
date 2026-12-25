import React, { useState } from 'react';
import {
  DollarSign,
  Plus,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Receipt,
  Car,
  Home,
  Utensils,
  Ticket,
  Sparkles,
  Fuel,
  Zap,
  Info
} from 'lucide-react';

export default function DailyBudgetManager({
  days = [],
  dailyBudgets = [],
  onUpdateDayBudget,
  onAddExtraItem,
  onRemoveExtraItem,
  onResetDailyBudgets,
  onBatchUpdate,
  activeEnergyCost = 2760,
  vehicleType = 'ice'
}) {
  const [expandedDay, setExpandedDay] = useState(1);
  const [batchLodging, setBatchLodging] = useState(380);
  const [batchFood, setBatchFood] = useState(180);
  const [showBatchModal, setShowBatchModal] = useState(false);

  // Fuel calculation mode: 'daily' (按天记录实际加油，适合油车实际开销) vs 'auto' (按总里程百公里油耗自动测算)
  const [fuelMode, setFuelMode] = useState('daily');

  // New custom item draft per day: { [dayNumber]: { name: '', amount: '' } }
  const [newItemDrafts, setNewItemDrafts] = useState({});

  const handleDraftChange = (dayNum, field, val) => {
    setNewItemDrafts((prev) => ({
      ...prev,
      [dayNum]: {
        ...(prev[dayNum] || { name: '', amount: '' }),
        [field]: val,
      },
    }));
  };

  const handleCleanNumberChange = (dayNum, field, rawStr) => {
    // Keep only digits
    const digitsOnly = String(rawStr).replace(/[^0-9]/g, '');
    if (digitsOnly === '') {
      onUpdateDayBudget(dayNum, field, '');
      return;
    }
    // Remove accidental leading zeros like '0130' -> '130'
    const clean = digitsOnly.replace(/^0+(?=\d)/, '');
    onUpdateDayBudget(dayNum, field, clean === '' ? 0 : Number(clean));
  };

  const handleAddSubmit = (dayNum) => {
    const draft = newItemDrafts[dayNum] || {};
    const name = (draft.name || '').trim();
    const rawAmount = String(draft.amount || '').replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
    const amount = parseFloat(rawAmount);

    if (!name) {
      alert('请输入开销项目名称（例如：停车费、土特产、夜市加餐等）');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      alert('请输入有效的金额数值');
      return;
    }

    onAddExtraItem(dayNum, {
      id: `extra-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name,
      amount,
    });

    // Reset draft for this day
    setNewItemDrafts((prev) => ({
      ...prev,
      [dayNum]: { name: '', amount: '' },
    }));
  };

  // Prefill recommended gas stations cadence (7 stops along the 5000km route)
  const handlePrefillFuelSchedule = () => {
    const fuelStops = {
      1: 350, // 杭州出发/上饶加满
      3: 380, // 长沙加满进雪峰山黔东南
      5: 360, // 昆明春城加满
      7: 380, // 南宁加满进大湾区
      9: 350, // 珠海/深圳加满跨深中通道
      11: 380, // 潮汕/厦门加满
      12: 340, // 霞浦/宁波加满回杭
    };

    days.forEach((d) => {
      const suggested = fuelStops[d.day_number] || 0;
      onUpdateDayBudget(d.day_number, 'fuel', suggested);
    });
    setFuelMode('daily');
  };

  const handleClearAllFuel = () => {
    days.forEach((d) => {
      onUpdateDayBudget(d.day_number, 'fuel', 0);
    });
  };

  // Grand totals computation
  let totalTolls = 0;
  let totalDailyFuel = 0;
  let totalLodgings = 0;
  let totalFoods = 0;
  let totalOthers = 0;
  let totalExtras = 0;

  if (dailyBudgets && dailyBudgets.length > 0) {
    dailyBudgets.forEach((b) => {
      totalTolls += Number(b.toll) || 0;
      totalDailyFuel += Number(b.fuel) || 0;
      totalLodgings += Number(b.lodging) || 0;
      totalFoods += Number(b.food) || 0;
      totalOthers += Number(b.other) || 0;
      if (Array.isArray(b.extraItems)) {
        b.extraItems.forEach((i) => {
          totalExtras += Number(i.amount) || 0;
        });
      }
    });
  }

  // Active energy cost: if daily mode, use total recorded from daily inputs; otherwise use slider estimation
  const effectiveFuelCost = fuelMode === 'daily' ? totalDailyFuel : (activeEnergyCost || 0);
  const grandTotal = totalTolls + effectiveFuelCost + totalLodgings + totalFoods + totalOthers + totalExtras;

  return (
    <div className="space-y-3">
      {/* Overview Totals Dashboard */}
      <div className="bg-gradient-to-br from-dark-850 via-dark-900 to-amber-950/20 p-3.5 rounded-xl border border-amber-500/30 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-100">
            <DollarSign className="w-4 h-4 text-amber-400" />
            <span>自驾全程开销动态总表 (支持按天增减与实际加油)</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
            油车灵活记账已激活
          </span>
        </div>

        {/* Big Total Card */}
        <div className="flex items-baseline justify-between bg-[#070b14] p-3 rounded-lg border border-slate-800 mb-3">
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">
              13天全程预计总预算合计
            </div>
            <div className="text-2xl font-black text-amber-400 mt-0.5 flex items-baseline space-x-1">
              <span>¥{grandTotal.toLocaleString()}</span>
              <span className="text-[11px] font-normal text-slate-400">元</span>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-400">
            <div className="flex items-center justify-end space-x-1">
              <span>⛽ 油费开销:</span>
              <span className="font-bold text-amber-400">¥{effectiveFuelCost}</span>
              <span className="text-[9px] text-slate-500">
                ({fuelMode === 'daily' ? '按天实记' : '里程预估'})
              </span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">
              通行+食宿+门票+额外: ¥{(grandTotal - effectiveFuelCost).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Fuel Calculation Mode Switcher */}
        <div className="bg-[#0b1120] p-2.5 rounded-lg border border-slate-800 mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-200">
              <Fuel className="w-3.5 h-3.5 text-amber-400" />
              <span>油车油费计算模式：</span>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setFuelMode('daily')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition border ${
                  fuelMode === 'daily'
                    ? 'bg-amber-500 text-dark-900 border-amber-400 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                按天手动记录实际加油 (推荐)
              </button>
              <button
                onClick={() => setFuelMode('auto')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition border ${
                  fuelMode === 'auto'
                    ? 'bg-sky-500 text-dark-900 border-sky-400 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                百公里油耗自动测算 (¥{activeEnergyCost})
              </button>
            </div>
          </div>

          {fuelMode === 'daily' && (
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px]">
              <span className="text-slate-400">
                当前 13 天各天录入加油总计：
                <strong className="text-amber-400 font-bold ml-1">¥{totalDailyFuel}</strong>
              </span>
              <div className="space-x-1.5">
                <button
                  onClick={handlePrefillFuelSchedule}
                  className="text-amber-400 hover:text-amber-300 font-medium transition"
                  title="自动在 7 个长途补能节点填入参考油费 (约¥340-380/次)"
                >
                  ⚡ 一键按推荐节奏预填油费
                </button>
                <span className="text-slate-600">|</span>
                <button
                  onClick={handleClearAllFuel}
                  className="text-slate-400 hover:text-rose-400 transition"
                >
                  清空油费
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5-Category Breakdown Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[10px] mb-3">
          <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
            <div className="text-slate-400 flex items-center space-x-1">
              <Car className="w-2.5 h-2.5 text-emerald-400" />
              <span>路桥通行费</span>
            </div>
            <div className="text-xs font-bold text-emerald-400 mt-0.5">¥{totalTolls}</div>
          </div>

          <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
            <div className="text-slate-400 flex items-center space-x-1">
              <Fuel className="w-2.5 h-2.5 text-amber-400" />
              <span>燃油加油费</span>
            </div>
            <div className="text-xs font-bold text-amber-400 mt-0.5">¥{effectiveFuelCost}</div>
          </div>

          <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
            <div className="text-slate-400 flex items-center space-x-1">
              <Home className="w-2.5 h-2.5 text-sky-400" />
              <span>酒店住宿费</span>
            </div>
            <div className="text-xs font-bold text-sky-400 mt-0.5">¥{totalLodgings}</div>
          </div>

          <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
            <div className="text-slate-400 flex items-center space-x-1">
              <Utensils className="w-2.5 h-2.5 text-amber-400" />
              <span>餐饮美食费</span>
            </div>
            <div className="text-xs font-bold text-amber-400 mt-0.5">¥{totalFoods}</div>
          </div>

          <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
            <div className="text-slate-400 flex items-center space-x-1">
              <Ticket className="w-2.5 h-2.5 text-purple-400" />
              <span>门票+额外记账</span>
            </div>
            <div className="text-xs font-bold text-purple-400 mt-0.5">
              ¥{totalOthers + totalExtras}
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
          <button
            onClick={() => setShowBatchModal(!showBatchModal)}
            className="text-amber-400 hover:text-amber-300 font-medium flex items-center space-x-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>{showBatchModal ? '收起批量调整' : '⚡ 批量调整每日食宿单价'}</span>
          </button>

          <button
            onClick={onResetDailyBudgets}
            className="text-slate-400 hover:text-rose-400 transition flex items-center space-x-1"
            title="恢复行程默认推荐的各天费用"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置为默认值</span>
          </button>
        </div>

        {/* Collapsible Batch Adjustment Toolbar */}
        {showBatchModal && (
          <div className="mt-2.5 p-2.5 rounded-lg bg-[#070b14] border border-slate-800 text-xs space-y-2">
            <div className="text-slate-300 font-bold text-[11px]">⚡ 一键批量设置每日平均预算：</div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <label className="text-slate-400 block mb-1">每日住宿单价 (元):</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="380"
                    value={batchLodging}
                    onChange={(e) => setBatchLodging(Number(e.target.value.replace(/[^0-9]/g, '')))}
                    onFocus={(e) => e.target.select()}
                    className="w-full bg-[#0b1120] text-slate-100 border border-slate-700 rounded px-2 py-1 text-xs outline-none"
                  />
                  <button
                    onClick={() => onBatchUpdate('lodging', batchLodging)}
                    className="px-2 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-[10px] font-bold shrink-0"
                  >
                    应用
                  </button>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">每日餐饮单价 (元):</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="180"
                    value={batchFood}
                    onChange={(e) => setBatchFood(Number(e.target.value.replace(/[^0-9]/g, '')))}
                    onFocus={(e) => e.target.select()}
                    className="w-full bg-[#0b1120] text-slate-100 border border-slate-700 rounded px-2 py-1 text-xs outline-none"
                  />
                  <button
                    onClick={() => onBatchUpdate('food', batchFood)}
                    className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-dark-900 font-bold rounded text-[10px] shrink-0"
                  >
                    应用
                  </button>
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400">
              * 点击“应用”将一键更新 13 天的所有对应项目，且保留各自已定制的路费、加油和额外项目。
            </div>
          </div>
        )}
      </div>

      {/* 13-Day Per-Day Interactive List */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-300 flex items-center justify-between px-1">
          <div className="flex items-center space-x-1.5">
            <Receipt className="w-3.5 h-3.5 text-amber-400" />
            <span>逐日开销明细与按天记账 (共 {dailyBudgets.length} 天)</span>
          </div>
          <span className="text-[10px] text-slate-400">点击卡片可修改金额或追加项目</span>
        </div>

        {dailyBudgets.map((b) => {
          const isExpanded = expandedDay === b.day_number;
          const dayData = days.find((d) => d.day_number === b.day_number) || {};
          const extras = b.extraItems || [];
          const extrasSum = extras.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
          const dayFuel = Number(b.fuel) || 0;
          const daySum =
            (Number(b.toll) || 0) +
            dayFuel +
            (Number(b.lodging) || 0) +
            (Number(b.food) || 0) +
            (Number(b.other) || 0) +
            extrasSum;

          const draft = newItemDrafts[b.day_number] || { name: '', amount: '' };

          return (
            <div
              key={b.day_number}
              className={`rounded-xl border transition-all ${
                isExpanded
                  ? 'bg-dark-850 border-amber-500/50 shadow-md shadow-amber-500/5'
                  : 'bg-dark-850/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Day Header Row */}
              <div
                onClick={() => setExpandedDay(isExpanded ? null : b.day_number)}
                className="p-2.5 cursor-pointer flex items-center justify-between select-none"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#070b14] border border-slate-700 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] text-slate-400 leading-none">
                      D{b.day_number < 10 ? `0${b.day_number}` : b.day_number}
                    </span>
                    <span className="text-[11px] font-black text-amber-400 leading-tight mt-0.5">
                      {b.date_str}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold text-slate-200">
                        {b.start_city} → {b.end_city}
                      </span>
                      {b.toll === 0 && dayData.is_toll_free === 1 && (
                        <span className="text-[9px] px-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          免路费
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center space-x-2">
                      <span>路费 ¥{b.toll}</span>
                      {dayFuel > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-amber-400 font-semibold">⛽ 加油 ¥{dayFuel}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>住 ¥{b.lodging}</span>
                      <span>•</span>
                      <span>餐 ¥{b.food}</span>
                      {extras.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-purple-400">+{extras.length}项额外</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <div className="text-right">
                    <div className="text-xs font-black text-amber-400">¥{daySum}</div>
                    <div className="text-[9px] text-slate-400">当日小计</div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-amber-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Day Expanded Form */}
              {isExpanded && (
                <div className="p-3 border-t border-slate-800 text-xs space-y-3 bg-[#080d1a] rounded-b-xl">
                  {/* 5 Inputs Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                    {/* Toll Input */}
                    <div className="bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span className="flex items-center space-x-1">
                          <Car className="w-3 h-3 text-emerald-400" />
                          <span>高速路费 (元)</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={b.toll === '' ? '' : (b.toll ?? '')}
                        onChange={(e) => handleCleanNumberChange(b.day_number, 'toll', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2 py-1 font-bold text-xs focus:border-amber-400 outline-none"
                      />
                      <div className="text-[9px] text-slate-400 mt-1 truncate">
                        {dayData.highway_codes || '常规路段'}
                      </div>
                    </div>

                    {/* Fuel Input (First-class!) */}
                    <div className="bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span className="flex items-center space-x-1">
                          <Fuel className="w-3 h-3 text-amber-400" />
                          <span>今日加油 (元)</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0 (未加油填0)"
                        value={b.fuel === '' ? '' : (b.fuel ?? '')}
                        onChange={(e) => handleCleanNumberChange(b.day_number, 'fuel', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2 py-1 font-bold text-xs focus:border-amber-400 outline-none"
                      />
                      <div className="text-[9px] text-slate-400 mt-1 truncate">
                        实际加油即录入
                      </div>
                    </div>

                    {/* Lodging Input */}
                    <div className="bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span className="flex items-center space-x-1">
                          <Home className="w-3 h-3 text-sky-400" />
                          <span>当晚住宿 (元)</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={b.lodging === '' ? '' : (b.lodging ?? '')}
                        onChange={(e) => handleCleanNumberChange(b.day_number, 'lodging', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2 py-1 font-bold text-xs focus:border-amber-400 outline-none"
                      />
                      <div className="text-[9px] text-slate-400 mt-1 truncate" title={dayData.lodging_city}>
                        宿: {dayData.lodging_city ? dayData.lodging_city.split(' ')[0] : '沿途酒店'}
                      </div>
                    </div>

                    {/* Food Input */}
                    <div className="bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span className="flex items-center space-x-1">
                          <Utensils className="w-3 h-3 text-amber-400" />
                          <span>餐饮美食 (元)</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={b.food === '' ? '' : (b.food ?? '')}
                        onChange={(e) => handleCleanNumberChange(b.day_number, 'food', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2 py-1 font-bold text-xs focus:border-amber-400 outline-none"
                      />
                      <div className="text-[9px] text-slate-400 mt-1 truncate">
                        老字号与小吃
                      </div>
                    </div>

                    {/* Tickets / Transit Other Input */}
                    <div className="bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span className="flex items-center space-x-1">
                          <Ticket className="w-3 h-3 text-purple-400" />
                          <span>门票/渡轮/基准杂项 (元)</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={b.other === '' ? '' : (b.other ?? '')}
                        onChange={(e) => handleCleanNumberChange(b.day_number, 'other', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2 py-1 font-bold text-xs focus:border-amber-400 outline-none"
                      />
                      <div className="text-[9px] text-slate-400 mt-1 truncate">
                        景点门票接驳
                      </div>
                    </div>
                  </div>

                  {/* Extra Custom Items List */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold text-slate-300 flex items-center justify-between">
                      <span className="flex items-center space-x-1">
                        <Plus className="w-3 h-3 text-amber-400" />
                        <span>今日额外追加开销项 ({extras.length})</span>
                      </span>
                      {extrasSum > 0 && (
                        <span className="text-purple-400 font-semibold text-[10px]">
                          额外合计: ¥{extrasSum}
                        </span>
                      )}
                    </div>

                    {extras.length > 0 ? (
                      <div className="space-y-1 bg-[#0b1120] p-2 rounded-lg border border-slate-800">
                        {extras.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-[11px] py-1 border-b border-slate-800/80 last:border-0"
                          >
                            <span className="text-slate-200 font-medium">• {item.name}</span>
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-amber-400">¥{item.amount}</span>
                              <button
                                onClick={() => onRemoveExtraItem(b.day_number, item.id)}
                                className="text-slate-400 hover:text-rose-400 transition p-0.5"
                                title="删除该项"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500 italic py-0.5">
                        暂无额外记录，可在下方直接按需添加
                      </div>
                    )}

                    {/* Inline Form to Add New Extra Item (HIGH CONTRAST & CLEAR) */}
                    <div className="flex items-center space-x-1.5 pt-1">
                      <input
                        type="text"
                        placeholder="开销项目 (如: 停车费/特产/洗车)"
                        value={draft.name || ''}
                        onChange={(e) => handleDraftChange(b.day_number, 'name', e.target.value)}
                        className="flex-1 bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2.5 py-1.5 text-xs placeholder:text-slate-500 focus:border-amber-400 outline-none"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="金额(元)"
                        value={draft.amount || ''}
                        onChange={(e) => {
                          const clean = e.target.value.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
                          handleDraftChange(b.day_number, 'amount', clean);
                        }}
                        onFocus={(e) => e.target.select()}
                        className="w-24 bg-[#070b14] text-slate-100 border border-slate-700 rounded px-2.5 py-1.5 text-xs placeholder:text-slate-500 focus:border-amber-400 outline-none font-bold"
                      />
                      <button
                        onClick={() => handleAddSubmit(b.day_number)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-dark-900 font-extrabold rounded text-xs flex items-center space-x-1 shrink-0 transition shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>添加</span>
                      </button>
                    </div>
                  </div>

                  {/* Day Footer Total */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                    <span className="text-slate-400">第 {b.day_number} 天综合总开销：</span>
                    <span className="text-sm font-black text-amber-300">
                      ¥{daySum} <span className="text-[10px] font-normal text-slate-400">元</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
