import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Car,
  Zap,
  Sparkles,
  CloudSun,
  Ticket,
  ChevronDown,
  ChevronUp,
  Flame,
  Info
} from 'lucide-react';
import DailyBudgetManager from './DailyBudgetManager';
import { FALLBACK_CHECKLISTS } from '../data/fallbackData';

export default function BudgetChecklist({
  stats,
  days = [],
  dailyBudgets = [],
  onUpdateDayBudget,
  onAddExtraItem,
  onRemoveExtraItem,
  onResetDailyBudgets,
  onBatchUpdate
}) {
  // Vehicle type toggle: default to 'ev' (小米 YU7 纯电 SUV)
  const [vehicleType, setVehicleType] = useState('ev');

  // ICE parameters
  const [fuelPrice, setFuelPrice] = useState(8.2);
  const [consumption, setConsumption] = useState(7.5);

  // EV parameters (小米 YU7 纯电 SUV 冬季高原综合电耗)
  const [evConsumption, setEvConsumption] = useState(19.5); // kWh per 100km (冬季高原含暖风)
  const [chargingPrice, setChargingPrice] = useState(1.55); // RMB per kWh at fast charger

  const [lodgingDaily, setLodgingDaily] = useState(195);
  const [showTicketTable, setShowTicketTable] = useState(false);

  const [checklists, setChecklists] = useState(FALLBACK_CHECKLISTS || []);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!isLocal) return;
    fetch('/api/checklists')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setChecklists(data);
        }
      })
      .catch(() => {});
  }, []);

  const totalKm = stats.totalDistanceKm || 700;
  const daysCount = stats.daysCount || 7;

  // ICE Energy Cost
  const totalFuelCost = Math.round((totalKm / 100) * consumption * fuelPrice);

  // EV Energy Cost
  const totalKwh = Math.round((totalKm / 100) * evConsumption);
  const totalEvChargingCost = Math.round(totalKwh * chargingPrice);

  const activeEnergyCost = vehicleType === 'ice' ? totalFuelCost : totalEvChargingCost;

  const totalLodgingCost = Math.max(daysCount - 1, 6) * lodgingDaily; // 6晚住宿
  const foodEstimate = daysCount * 100; // 单人游含早快捷酒店，午晚餐约 ¥100/天
  const flightAndRental = 1500 + 1700; // 往返机票约 ¥1,500 + 小米YU7 6天含异地还车约 ¥1,700
  const grandTotal = (stats.estTollCost || 300) + activeEnergyCost + totalLodgingCost + foodEstimate + flightAndRental;

  const toggleCheck = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Ticket Itemized Table (Yunnan 7-Day EV SUV + Yulong Small-Group Tour)
  const ticketItems = [
    { date: '12.29', city: '昆明', spot: '杭州✈️昆明直飞 + 机场提小米YU7', price: 0, tips: '往返机票约 ¥1,500、租车约 ¥1,700 已计入总预算；滇池免费' },
    { date: '12.30', city: '昆明-大理', spot: '海埂大坝红嘴鸥 / 大理古城', price: 10, tips: '景点均免费，鸥粮约 ¥10/包' },
    { date: '12.31', city: '大理', spot: '苍山洗马潭大索道 (3,966m 冬雪)', price: 175, tips: '含进山费+往返索道；若大风停运备选感通索道(¥110)' },
    { date: '01.01', city: '大理', spot: '环洱海 130km (龙龛/喜洲/双廊/文笔村)', price: 30, tips: '沿途全部免费，仅预留外围停车费约 ¥30' },
    { date: '01.02', city: '丽江', spot: '白沙古镇 / 束河古镇 / 丽江古城', price: 0, tips: '三大古镇均免费慢游，适应 2,400m 海拔' },
    { date: '01.03', city: '丽江', spot: '玉龙雪山+蓝月谷 6-8人纯玩商务车小团', price: 490, tips: '全包冰川大索道+进山费+环保车+氧气+防寒服+酒店接送，省心免抢票' },
    { date: '01.04', city: '丽江', spot: '黑龙潭公园雪山倒影 + 三义机场还车归杭', price: 0, tips: '早间打卡免费，还车前清空氧气瓶' },
  ];

  const totalTicketPerPerson = ticketItems.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1 text-slate-200">
      {/* Vehicle Type Switcher Card */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-slate-800 mb-3 shadow-md">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-bold text-slate-100 flex items-center space-x-1.5">
            <Car className="w-4 h-4 text-amber-400" />
            <span>自驾车型动力与能耗模式切换</span>
          </div>
          <span className="text-[10px] text-slate-400">适配不同车型精确预算</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setVehicleType('ice')}
            className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center space-x-2 transition ${
              vehicleType === 'ice'
                ? 'bg-amber-500 text-dark-900 border-amber-400 shadow-md font-extrabold'
                : 'bg-dark-900 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            <span>🚗 燃油汽车 (汽油/混动)</span>
          </button>

          <button
            onClick={() => setVehicleType('ev')}
            className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center space-x-2 transition ${
              vehicleType === 'ev'
                ? 'bg-sky-500 text-dark-900 border-sky-400 shadow-md font-extrabold'
                : 'bg-dark-900 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>⚡ 纯电新能源 (EV 电车)</span>
          </button>
        </div>
      </div>

      {/* Budget Calculator Card */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-slate-800 mb-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-bold text-slate-100 flex items-center space-x-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>全程开销预算测算器 (2人同行基准)</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
            国庆免通立省 ¥{stats.tollSaved || 1580}
          </span>
        </div>

        {/* Dynamic Sliders depending on vehicle type */}
        {vehicleType === 'ice' ? (
          <div className="grid grid-cols-2 gap-3 mb-3 text-[11px] bg-dark-900/80 p-2.5 rounded-lg border border-slate-800">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>92#/95# 油价 (元/升):</span>
                <span className="text-amber-400 font-bold">¥{fuelPrice}</span>
              </div>
              <input
                type="range"
                min="7.0"
                max="9.5"
                step="0.1"
                value={fuelPrice}
                onChange={(e) => setFuelPrice(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>百公里平均油耗 (L):</span>
                <span className="text-amber-400 font-bold">{consumption} L</span>
              </div>
              <input
                type="range"
                min="5.0"
                max="13.0"
                step="0.5"
                value={consumption}
                onChange={(e) => setConsumption(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 mb-3 text-[11px] bg-dark-900/80 p-2.5 rounded-lg border border-slate-800">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>高速快充均价 (元/度):</span>
                <span className="text-sky-400 font-bold">¥{chargingPrice}</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.5"
                step="0.05"
                value={chargingPrice}
                onChange={(e) => setChargingPrice(parseFloat(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>百公里综合电耗 (度):</span>
                <span className="text-sky-400 font-bold">{evConsumption} kWh</span>
              </div>
              <input
                type="range"
                min="13.0"
                max="25.0"
                step="0.5"
                value={evConsumption}
                onChange={(e) => setEvConsumption(parseFloat(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>
          </div>
        )}

        {/* Integrated Daily Budget Manager with Per-Day Amount Editing & Items */}
        <DailyBudgetManager
          days={days}
          dailyBudgets={dailyBudgets}
          onUpdateDayBudget={onUpdateDayBudget}
          onAddExtraItem={onAddExtraItem}
          onRemoveExtraItem={onRemoveExtraItem}
          onResetDailyBudgets={onResetDailyBudgets}
          onBatchUpdate={onBatchUpdate}
          activeEnergyCost={activeEnergyCost}
          vehicleType={vehicleType}
        />

        {/* EV Specific Road Tips (Inspired by Claude Artifact) */}
        {vehicleType === 'ev' && (
          <div className="mt-3 p-2.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-[11px] text-sky-200 leading-relaxed space-y-1">
            <div className="font-bold text-sky-400 flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5" />
              <span>纯电长途自驾高能秘籍 (来自老司机实战经验)：</span>
            </div>
            <p>• <strong>续航打折法则：</strong>标称400-500km，高速实际按280-320km计算；翻越黔南高原大峡谷时爬坡再打8折。</p>
            <p>• <strong>国庆避队补能：</strong>10.1-10.7 高速服务区充电桩排队极长，建议在沿途<strong>市区或县城出口快充站</strong>充满，既省时间又避堵！</p>
            <p>• <strong>电量红线：</strong>电量跌至 30% 即找桩，绝不冒险拖到 10% 以下。</p>
          </div>
        )}
      </div>

      {/* Regional Climate & Weather Guide (Inspired by Claude artifact) */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-slate-800 mb-4 shadow-md">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-100 mb-2">
          <CloudSun className="w-4 h-4 text-amber-400" />
          <span>沿途4大区域气候与穿衣装备指南</span>
        </div>
        <div className="space-y-2 text-[11px]">
          <div className="p-2 bg-dark-900 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-200">湘赣江南走廊 (9.25-9.27 杭州/南昌/宜春/长沙)</span>
              <div className="text-slate-400 text-[10px]">秋老虎高温持续，最高34~35°C；短袖透气为主，长途备足车内饮水防晒</div>
            </div>
            <div className="text-right">
              <span className="text-amber-400 font-bold">23°C ~ 35°C</span>
            </div>
          </div>

          <div className="p-2 bg-dark-900 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-200">西南喀斯特高原与昆明 (9.28-9.30 贵州/花江峡谷/兴义/昆明)</span>
              <div className="text-slate-400 text-[10px]">喀斯特午后多局地雷雨横风；春城昆明早晚仅16~17°C，务必带薄冲锋衣/厚卫衣</div>
            </div>
            <div className="text-right">
              <span className="text-sky-400 font-bold">16°C ~ 29°C</span>
            </div>
          </div>

          <div className="p-2 bg-dark-900 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-200">两广与粤港澳大湾区 (10.1-10.3 百色/南宁/珠海/澳门/深圳)</span>
              <div className="text-slate-400 text-[10px]">国庆免通期间对流活跃多雷雨，港珠澳大桥海面阵风偏大；需备便携折叠雨具</div>
            </div>
            <div className="text-right">
              <span className="text-amber-400 font-bold">24°C ~ 32°C</span>
            </div>
          </div>

          <div className="p-2 bg-dark-900 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-200">闽浙海岸与归途降温 (10.4-10.7 潮汕/厦门/霞浦/宁波/杭州)</span>
              <div className="text-slate-400 text-[10px]">厦门22~29°C晴好海风；10.6-10.7冷空气南下！宁波杭州骤降至16~21°C，备防寒外套</div>
            </div>
            <div className="text-right">
              <span className="text-rose-400 font-bold">16°C ~ 29°C (骤降)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Itemized Table (Collapsible, inspired by Claude artifact) */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-slate-800 mb-4 shadow-md">
        <div
          onClick={() => setShowTicketTable(!showTicketTable)}
          className="flex items-center justify-between cursor-pointer select-none"
        >
          <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-100">
            <Ticket className="w-4 h-4 text-emerald-400" />
            <span>沿途核心景点门票与预约明细表</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] text-emerald-400 font-semibold">
              单人门票仅约 ¥{totalTicketPerPerson} (多处免费)
            </span>
            {showTicketTable ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </div>
        </div>

        {showTicketTable && (
          <div className="mt-3 overflow-x-auto text-[11px] border-t border-slate-800 pt-2">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="py-1">日期</th>
                  <th className="py-1">城市</th>
                  <th className="py-1">景点 / 渡船</th>
                  <th className="py-1">票价</th>
                  <th className="py-1">预约与避坑提示</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {ticketItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-dark-900/50">
                    <td className="py-1.5 text-amber-400 font-semibold">{item.date}</td>
                    <td className="py-1.5 text-slate-300">{item.city}</td>
                    <td className="py-1.5 font-medium text-slate-100">{item.spot}</td>
                    <td className="py-1.5">
                      <span className={item.price === 0 ? 'text-emerald-400 font-bold' : 'text-slate-200'}>
                        {item.price === 0 ? '免费' : `¥${item.price}`}
                      </span>
                    </td>
                    <td className="py-1.5 text-slate-400">{item.tips}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HK / Macao Self-driving Essential Protocol */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-rose-500/30 mb-4 shadow-lg">
        <div className="flex items-center space-x-2 text-xs font-bold text-rose-400 mb-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>港澳自驾与口岸通关核心实操策略 (必读)</span>
        </div>
        <div className="space-y-2 text-[11px] text-slate-300 leading-relaxed bg-dark-900/70 p-3 rounded-lg border border-slate-800">
          <div className="flex items-start space-x-1.5">
            <span className="font-bold text-amber-400 shrink-0">1. 车牌限制：</span>
            <span>内地单牌车无法直接开进香港/澳门市区道路（需粤Z两地牌或许可证）。</span>
          </div>
          <div className="flex items-start space-x-1.5">
            <span className="font-bold text-emerald-400 shrink-0">2. 最优解法：</span>
            <span>自驾车驻停在<strong>【珠海港珠澳大桥口岸地下停车场】</strong>或<strong>【深圳湾口岸P2停车场】</strong>（日均约 ¥60~80，车位充裕）。</span>
          </div>
          <div className="flex items-start space-x-1.5">
            <span className="font-bold text-sky-400 shrink-0">3. 通关游览：</span>
            <span>轻装持往来港澳通行证自助闸机通关进入澳门；澳门游玩后，乘港珠澳大桥穿梭巴士（“金巴”，24小时运营，票价约¥65/人，40分钟）穿越世纪大桥直抵香港维港！</span>
          </div>
        </div>
      </div>

      {/* Golden Week Toll-free Timing Hacks */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-emerald-500/30 mb-4 shadow-lg">
        <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 mb-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>10.1 - 10.7 国庆免通卡点省钱秘籍</span>
        </div>
        <div className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed bg-dark-900/70 p-3 rounded-lg border border-slate-800">
          <p>
            • <strong>免通节点：</strong>2026年10月1日 00:00 至 10月7日 24:00（以驶出收费站为准）。
          </p>
          <p>
            • <strong>9.30 节前卡点：</strong>若9月30日深夜在南宁路段赶路，可于 23:45 进服务区休息，等过了 00:00 再出收费站，即可享受全程免交过路费！
          </p>
          <p>
            • <strong>10.7 返程防超时：</strong>10月7日深夜若遇杭州进城大拥堵可能超过 24:00，切记在 23:30 提前从最近匝道出站结算一次再进，仅缴最后几十公里，避免全程补费！
          </p>
        </div>
      </div>

      {/* Pre-trip Inspection Checklist */}
      <div className="bg-dark-850 p-3.5 rounded-xl border border-slate-800 mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-slate-100 flex items-center space-x-1.5">
            <Car className="w-4 h-4 text-amber-400" />
            <span>自驾行前检查与装备备忘录</span>
          </div>
          <span className="text-[10px] text-slate-400">
            已打勾 {Object.values(checkedItems).filter(Boolean).length} / {checklists.length} 项
          </span>
        </div>

        <div className="space-y-2 mt-3">
          {checklists.map((item) => {
            const isDone = !!checkedItems[item.id];
            return (
              <div
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`p-2.5 rounded-lg border text-xs cursor-pointer transition flex items-start space-x-2.5 ${
                  isDone
                    ? 'bg-emerald-500/5 border-emerald-500/30 text-slate-400 line-through'
                    : 'bg-dark-900 border-slate-800 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 shrink-0 transition ${
                    isDone
                      ? 'bg-emerald-500 border-emerald-500 text-dark-900'
                      : 'border-slate-600 bg-dark-850'
                  }`}
                >
                  {isDone && <CheckCircle className="w-3 h-3 text-dark-900" />}
                </div>
                <div>
                  <div className="font-semibold text-slate-100 flex items-center space-x-1.5">
                    <span>{item.item_name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-normal">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.note}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
