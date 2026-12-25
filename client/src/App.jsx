import React, { useState, useEffect } from 'react';
import { PanelLeftClose, PanelLeftOpen, Navigation, Wallet, Map, ListChecks } from 'lucide-react';
import Header, { NAV_ITEMS } from './components/Header';
import KpiRibbon from './components/KpiRibbon';
import PlanWorkshop from './components/PlanWorkshop';
import TimelineView from './components/TimelineView';
import POIAtlas from './components/POIAtlas';
import BudgetChecklist from './components/BudgetChecklist';
import MapView from './components/MapView';
import ExportModal from './components/ExportModal';
import DayExpenseModal from './components/DayExpenseModal';
import PrepView from './components/PrepView';
import { FALLBACK_PLANS, FALLBACK_DAYS, FALLBACK_POIS } from './data/fallbackData';
import { getPrepForProject } from './data/prepData';

const IS_LOCAL_API =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

function mapWmoWeather(code, minTemp) {
  if (code === 0) return minTemp <= -2 ? '☀️ 晴冷霜冻' : '☀️ 晴空万里';
  if (code === 1 || code === 2) return '🌤️ 晴间多云';
  if (code === 3) return '☁️ 阴天';
  if (code === 45 || code === 48) return '🌫️ 雾/团雾';
  if (code >= 51 && code <= 57) return '🌦️ 毛毛细雨';
  if (code >= 61 && code <= 67) return '🌧️ 小到中雨';
  if (code >= 71 && code <= 77) return '❄️ 降雪/雨夹雪';
  if (code >= 80 && code <= 82) return '🌦️ 阵雨';
  if (code >= 85 && code <= 86) return '🌨️ 阵雪';
  if (code >= 95) return '⛈️ 雷阵雨';
  return '⛅ 多云';
}

function resolveTargetIsoDate(dateStr) {
  if (!dateStr || !dateStr.includes('.')) return null;
  const [mm, dd] = dateStr.split('.').map((s) => s.trim().padStart(2, '0'));
  const now = new Date();
  let year = now.getFullYear();
  if (Number(mm) === 1 && now.getMonth() === 11) {
    year += 1;
  }
  return `${year}-${mm}-${dd}`;
}

function applyCachedWeather(daysList, planId) {
  try {
    const raw = localStorage.getItem(`trip_weather_cache_${planId}`);
    if (!raw) return daysList;
    const updates = JSON.parse(raw);
    if (!Array.isArray(updates) || !updates.length) return daysList;
    return (daysList || []).map((d) => {
      const u = updates.find((x) => x.day_number === d.day_number);
      return u ? { ...d, ...u } : d;
    });
  } catch (e) {
    return daysList;
  }
}

const shortStopLabel = (city = '') =>
  city
    .replace('春熙路·新南门', '成都新南门')
    .replace('四姑娘山镇', '四姑娘山')
    .replace('双桥沟全天深度游', '双桥沟')
    .replace('成都茶店子', '成都茶店子')
    .replace('黄龙九寨 → 九寨沟口', '九寨沟口')
    .replace('成都宽窄巷子', '宽窄巷子')
    .replace('天府机场✈️杭州', '成都返杭')
    .replace('丽江古城/束河', '丽江')
    .replace('虎跳峡·香格里拉', '香格里拉')
    .replace('德钦·飞来寺', '飞来寺')
    .replace('雨崩村·神瀑徒步', '雨崩神瀑')
    .replace('雨崩冰湖 → 返飞来寺', '雨崩冰湖')
    .replace('孔雀山垭口 → 香格里拉', '孔雀山')
    .replace('昆明滇池/海埂', '昆明')
    .replace('大理古城', '大理')
    .replace('大理（苍山·跨年夜）', '苍山')
    .replace('环洱海大闭环', '环洱海')
    .replace('洱海生态廊道+海东直通车', '环洱海')
    .replace('洱海分段打车自由行', '环洱海')
    .replace('大理站/古城', '大理')
    .replace('苍山洗马潭·古城跨年', '苍山')
    .replace('丽江古城/白沙', '丽江')
    .replace('丽江站/白沙古城', '丽江')
    .replace('玉龙雪山·蓝月谷', '玉龙雪山')
    .replace('丽江三义机场✈️杭州', '丽江返杭')
    .slice(0, 5);

export default function App() {
  const [activeTab, setActiveTab] = useState('timeline');
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [currentPlanId, setCurrentPlanId] = useState('plan-sc7-booked');
  const [days, setDays] = useState(() =>
    applyCachedWeather(FALLBACK_DAYS['plan-sc7-booked'] || [], 'plan-sc7-booked')
  );
  const [pois, setPois] = useState(FALLBACK_POIS['plan-sc7-booked'] || []);
  const [focusTarget, setFocusTarget] = useState(null);
  const [activeDayNumber, setActiveDayNumber] = useState(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Mobile Responsive View Mode ('map' | 'list') - Default to 'map' full-route overview on mobile!
  const [mobileViewMode, setMobileViewMode] = useState('map');

  // Desktop Collapsible Rail + Expense Modal + Weather Sync + Prep Checks
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [expenseModalDayNum, setExpenseModalDayNum] = useState(null);
  const [isSyncingWeather, setIsSyncingWeather] = useState(false);
  const [weatherSyncStatus, setWeatherSyncStatus] = useState('');
  const [prepCheckedMap, setPrepCheckedMap] = useState(() => {
    try {
      const saved = localStorage.getItem('trip_prep_checks_v1');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const handleTogglePrepCheck = (itemId) => {
    setPrepCheckedMap((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      try {
        localStorage.setItem('trip_prep_checks_v1', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const handleResetPrepChecks = () => {
    setPrepCheckedMap({});
    try {
      localStorage.removeItem('trip_prep_checks_v1');
    } catch (e) {}
  };

  const currentPlan = plans.find((p) => p.id === currentPlanId) || plans[0];
  const currentProjectId = currentPlan?.project_id || 'proj-sichuan';

  const [stats, setStats] = useState({
    daysCount: currentPlan?.total_days || 7,
    totalDistanceKm: currentPlan?.total_distance_km || 1356,
    estTollCost: currentPlan?.est_toll_cost || 526.62,
    tollSaved: currentPlan?.toll_saved || 0,
    estFuelCost: currentPlan?.est_fuel_cost || 0,
    poiCount: (FALLBACK_POIS['plan-sc7-booked'] || []).length,
  });

  useEffect(() => {
    if (!IS_LOCAL_API) return;
    fetch('/api/plans')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlans(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fallbackDays = applyCachedWeather(FALLBACK_DAYS[currentPlanId] || [], currentPlanId);
    const fallbackPois = FALLBACK_POIS[currentPlanId] || [];
    const matchedPlan = plans.find((p) => p.id === currentPlanId) || FALLBACK_PLANS[0];

    setDays(fallbackDays);
    setPois(fallbackPois);
    setActiveDayNumber(null);
    setFocusTarget(null);
    setStats({
      daysCount: matchedPlan?.total_days || fallbackDays.length,
      totalDistanceKm: matchedPlan?.total_distance_km || 0,
      estTollCost: matchedPlan?.est_toll_cost || 0,
      tollSaved: matchedPlan?.toll_saved || 0,
      estFuelCost: matchedPlan?.est_fuel_cost || 0,
      poiCount: fallbackPois.length,
    });

    if (!IS_LOCAL_API) return;
    fetch(`/api/plans/${currentPlanId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.days) && data.days.length > 0) {
          setDays(applyCachedWeather(data.days, currentPlanId));
          setPois(data.pois || fallbackPois);
          setStats({
            daysCount: data.total_days || data.days.length,
            totalDistanceKm: data.total_distance_km || 0,
            estTollCost: data.est_toll_cost || 0,
            tollSaved: data.toll_saved || 0,
            estFuelCost: data.est_fuel_cost || 0,
            poiCount: (data.pois || fallbackPois).length,
          });
        }
      })
      .catch(() => {});
  }, [currentPlanId]);

  // Browser Direct Open-Meteo Live Weather API Sync (Works 100% on GitHub Pages & Mobile!)
  const handleSyncWeather = async () => {
    if (isSyncingWeather || !days.length) return;
    setIsSyncingWeather(true);
    setWeatherSyncStatus('正在拉取气象API...');

    const parseLngLat = (s) => {
      if (!s) return null;
      const [lng, lat] = s.split(',').map(Number);
      return !isNaN(lat) && !isNaN(lng) ? { lat, lng } : null;
    };

    try {
      const cache = {};
      const getForecast = async (pt) => {
        const key = `${pt.lat.toFixed(2)},${pt.lng.toFixed(2)}`;
        if (!cache[key]) {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${pt.lat}&longitude=${pt.lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=16`;
          const r = await fetch(url);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          cache[key] = await r.json();
        }
        return cache[key];
      };

      const updates = [];
      for (const d of days) {
        const isoDate = resolveTargetIsoDate(d.date_str);
        const fromPt = parseLngLat(d.from_coords);
        const toPt = parseLngLat(d.to_coords);
        if (!isoDate || !fromPt || !toPt) continue;

        const [fData, tData] = await Promise.all([getForecast(fromPt), getForecast(toPt)]);
        const fIdx = fData?.daily?.time?.indexOf(isoDate) ?? -1;
        const tIdx = tData?.daily?.time?.indexOf(isoDate) ?? -1;

        if (fIdx !== -1 && tIdx !== -1) {
          const fMin = Math.round(fData.daily.temperature_2m_min[fIdx]);
          const fMax = Math.round(fData.daily.temperature_2m_max[fIdx]);
          const fProb = Math.round(fData.daily.precipitation_probability_max?.[fIdx] ?? 10);
          const fDesc = mapWmoWeather(fData.daily.weathercode[fIdx], fMin);

          const tMin = Math.round(tData.daily.temperature_2m_min[tIdx]);
          const tMax = Math.round(tData.daily.temperature_2m_max[tIdx]);
          const tProb = Math.round(tData.daily.precipitation_probability_max?.[tIdx] ?? 10);
          const tDesc = mapWmoWeather(tData.daily.weathercode[tIdx], tMin);

          updates.push({
            day_number: d.day_number,
            start_weather: fDesc,
            start_temp: `${fMin}°C ~ ${fMax}°C`,
            start_rain_prob: fProb,
            end_weather: tDesc,
            end_temp: `${tMin}°C ~ ${tMax}°C`,
            end_rain_prob: tProb,
            weather_summary: `[实时气象API ${isoDate}] ${d.start_city} ${fDesc}(${fMin}~${fMax}°C) → ${d.end_city} ${tDesc}(${tMin}~${tMax}°C)`,
          });
        }
      }

      const timeStr = new Date().toTimeString().slice(0, 5);
      if (updates.length > 0) {
        setDays((prev) =>
          prev.map((d) => {
            const u = updates.find((x) => x.day_number === d.day_number);
            return u ? { ...d, ...u } : d;
          })
        );
        try {
          localStorage.setItem(`trip_weather_cache_${currentPlanId}`, JSON.stringify(updates));
        } catch (e) {}
        if (IS_LOCAL_API) {
          fetch(`/api/plans/${currentPlanId}/save-weather`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ updates }),
          }).catch(() => {});
        }
        setWeatherSyncStatus(`已同步 ${updates.length}/${days.length} 天 (${timeStr})`);
      } else {
        setWeatherSyncStatus(`保持气候预测 (${timeStr})`);
      }
    } catch (err) {
      setWeatherSyncStatus('离线模式：使用内置气象预测');
    } finally {
      setIsSyncingWeather(false);
    }
  };

  // Per-plan default daily budgets
  const createInitialDailyBudgets = (daysList, planId) => {
    if (planId === 'plan-sc7-booked') {
      const lodgingMap = { 1: 168.7, 2: 149.88, 3: 140.55, 4: 161.3, 5: 199, 6: 194.24, 7: 0 };
      const transitMap = { 1: 0, 2: 78, 3: 0, 4: 78, 5: 183, 6: 187.62, 7: 0 };
      const ticketAndFlightMap = { 1: 890, 2: 0, 3: 200, 4: 0, 5: 70, 6: 70, 7: 0 };
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: transitMap[d.day_number] ?? 0,
        fuel: 0,
        lodging: lodgingMap[d.day_number] ?? 0,
        food: 100,
        other: ticketAndFlightMap[d.day_number] ?? 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-meili-tour') {
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: 0,
        fuel: 0,
        lodging: 0,
        food: d.day_number === 7 ? 60 : 80,
        other: d.day_number === 1 ? 4580 : d.day_number === 4 ? 120 : d.day_number === 5 ? 120 : 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-meili-suv') {
      const lodgingMap = { 1: 195, 2: 220, 3: 260, 4: 240, 5: 240, 6: 210, 7: 0 };
      const fuelMap = { 1: 60, 2: 120, 3: 140, 4: 0, 5: 60, 6: 180, 7: 120 };
      const otherMap = { 1: 3050, 2: 45, 3: 20, 4: 260, 5: 190, 6: 0, 7: 0 };
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: d.is_toll_free === 1 ? 0 : d.toll_amount || 0,
        fuel: fuelMap[d.day_number] ?? 0,
        lodging: lodgingMap[d.day_number] ?? 220,
        food: d.day_number === 7 ? 60 : 80,
        other: otherMap[d.day_number] ?? 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-meili-rail') {
      const lodgingMap = { 1: 190, 2: 210, 3: 240, 4: 220, 5: 220, 6: 200, 7: 0 };
      const otherMap = { 1: 1820, 2: 45, 3: 20, 4: 55, 5: 0, 6: 0, 7: 80 };
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: d.is_toll_free === 1 ? 0 : d.toll_amount || 0,
        fuel: 0,
        lodging: lodgingMap[d.day_number] ?? 210,
        food: d.day_number === 7 ? 75 : 95,
        other: otherMap[d.day_number] ?? 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-south-china') {
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: d.is_toll_free === 1 ? 0 : d.toll_amount || 0,
        fuel: 200,
        lodging: d.day_number === 13 ? 0 : 350,
        food: 180,
        other: 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-yn-tour') {
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: 0,
        fuel: 0,
        lodging: 0,
        food: d.day_number === 7 ? 30 : 45,
        other: d.day_number === 1 ? 4680 : 0,
        extraItems: [],
      }));
    }
    if (planId === 'plan-yn-taxi') {
      const lodgingMap = { 1: 175, 2: 190, 3: 210, 4: 210, 5: 195, 6: 195, 7: 0 };
      const taxiMap = { 1: 90, 2: 60, 3: 45, 4: 190, 5: 65, 6: 160, 7: 80 };
      const ticketMap = { 1: 1500, 2: 10, 3: 175, 4: 0, 5: 50, 6: 240, 7: 0 };
      return (daysList || []).map((d) => ({
        day_number: d.day_number,
        date_str: d.date_str,
        start_city: d.start_city,
        end_city: d.end_city,
        toll: d.is_toll_free === 1 ? 0 : d.toll_amount || 0,
        fuel: taxiMap[d.day_number] ?? 50,
        lodging: lodgingMap[d.day_number] ?? 195,
        food: d.day_number === 7 ? 60 : 90,
        other: ticketMap[d.day_number] ?? 0,
        extraItems: [],
      }));
    }
    const lodgingMap = { 1: 175, 2: 190, 3: 210, 4: 210, 5: 195, 6: 195, 7: 0 };
    const chargeMap = { 1: 45, 2: 50, 3: 0, 4: 45, 5: 0, 6: 0, 7: 20 };
    const otherMap = { 1: 3200, 2: 10, 3: 175, 4: 30, 5: 0, 6: 490, 7: 0 };
    return (daysList || []).map((d) => ({
      day_number: d.day_number,
      date_str: d.date_str,
      start_city: d.start_city,
      end_city: d.end_city,
      toll: d.is_toll_free === 1 ? 0 : d.toll_amount || 0,
      fuel: chargeMap[d.day_number] ?? 0,
      lodging: lodgingMap[d.day_number] ?? 195,
      food: 100,
      other: otherMap[d.day_number] ?? 0,
      extraItems: [],
    }));
  };

  const [dailyBudgets, setDailyBudgets] = useState([]);

  useEffect(() => {
    if (days && days.length > 0) {
      const storageKey = `trip_budgets_${currentPlanId}_v3`;
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length === days.length) {
            setDailyBudgets(parsed);
            return;
          }
        }
      } catch (e) {}
      setDailyBudgets(createInitialDailyBudgets(days, currentPlanId));
    }
  }, [days.length, currentPlanId]);

  const persistBudgets = (next) => {
    try {
      localStorage.setItem(`trip_budgets_${currentPlanId}_v3`, JSON.stringify(next));
    } catch (e) {}
  };

  const handleUpdateDayBudget = (dayNum, field, val) => {
    const cleanVal =
      val === '' ? '' : Math.round((parseFloat(String(val).replace(/[^0-9.]/g, '')) || 0) * 100) / 100;
    setDailyBudgets((prev) => {
      const next = prev.map((b) => (b.day_number === dayNum ? { ...b, [field]: cleanVal } : b));
      persistBudgets(next);
      return next;
    });
  };

  const handleAddExtraItem = (dayNum, label, amount) => {
    setDailyBudgets((prev) => {
      const next = prev.map((b) =>
        b.day_number === dayNum
          ? {
              ...b,
              extraItems: [...(b.extraItems || []), { id: Date.now(), label, amount: Number(amount) || 0 }],
            }
          : b
      );
      persistBudgets(next);
      return next;
    });
  };

  const handleRemoveExtraItem = (dayNum, itemId) => {
    setDailyBudgets((prev) => {
      const next = prev.map((b) =>
        b.day_number === dayNum
          ? { ...b, extraItems: (b.extraItems || []).filter((it) => it.id !== itemId) }
          : b
      );
      persistBudgets(next);
      return next;
    });
  };

  const handleResetDailyBudgets = () => {
    const fresh = createInitialDailyBudgets(days, currentPlanId);
    setDailyBudgets(fresh);
    persistBudgets(fresh);
  };

  const handleBatchUpdate = (field, val) => {
    setDailyBudgets((prev) => {
      const next = prev.map((b) => ({
        ...b,
        [field]: field === 'lodging' && b.day_number === days.length ? 0 : Number(val) || 0,
      }));
      persistBudgets(next);
      return next;
    });
  };

  const computedLiveTotalBudget =
    dailyBudgets && dailyBudgets.length > 0
      ? Math.round(
          dailyBudgets.reduce((sum, b) => {
            const ex = (b.extraItems || []).reduce((s, it) => s + (Number(it.amount) || 0), 0);
            return (
              sum +
              (Number(b.toll) || 0) +
              (Number(b.fuel) || 0) +
              (Number(b.lodging) || 0) +
              (Number(b.food) || 0) +
              (Number(b.other) || 0) +
              ex
            );
          }, 0) * 100
        ) / 100
      : currentPlan?.est_total_budget;

  const planWithLiveBudget = {
    ...currentPlan,
    est_total_budget: computedLiveTotalBudget || currentPlan?.est_total_budget,
  };

  const handleSelectDay = (dayNum) => {
    if (dayNum === null || dayNum === undefined) {
      setActiveDayNumber(null);
      setFocusTarget(null);
      return;
    }
    setActiveDayNumber(dayNum);
    const targetDay = days.find((d) => d.day_number === dayNum);
    if (targetDay) {
      setFocusTarget({ type: 'day', ...targetDay, _ts: Date.now() });
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
      if (isDesktop && !isSidebarCollapsed && activeTab !== 'timeline') {
        setActiveTab('timeline');
      }
      if (!isSidebarCollapsed) {
        setTimeout(() => {
          const el = document.getElementById(`day-card-${dayNum}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }
  };

  const handleFocusPoi = (poi) => {
    if (poi.day_number) setActiveDayNumber(poi.day_number);
    setFocusTarget({ type: 'poi', ...poi, _ts: Date.now() });
    // On mobile, tapping a POI card automatically jumps to Map view so the user sees where it is!
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileViewMode('map');
    }
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileViewMode('list');
    }
  };

  const handleSelectProject = (projectId) => {
    const firstInProj =
      plans.find((p) => (p.project_id || 'proj-sichuan') === projectId && p.is_default === 1) ||
      plans.find((p) => (p.project_id || 'proj-sichuan') === projectId);
    if (firstInProj) {
      setCurrentPlanId(firstInProj.id);
    }
  };

  const modalDayObj = days.find((d) => d.day_number === expenseModalDayNum);
  const modalBudgetObj = dailyBudgets.find((b) => b.day_number === expenseModalDayNum);

  // Mobile bottom drawer info when viewing Map on mobile (supports null = 全览状态 AND selected single day!)
  const mobileDrawerDay =
    activeDayNumber !== null && activeDayNumber !== undefined
      ? days.find((d) => d.day_number === activeDayNumber)
      : null;
  const mobileDrawerBudget = dailyBudgets.find((b) => b.day_number === mobileDrawerDay?.day_number);
  const mobileDrawerSum = mobileDrawerBudget
    ? Math.round(
        ((Number(mobileDrawerBudget.toll) || 0) +
          (Number(mobileDrawerBudget.fuel) || 0) +
          (Number(mobileDrawerBudget.lodging) || 0) +
          (Number(mobileDrawerBudget.food) || 0) +
          (Number(mobileDrawerBudget.other) || 0) +
          (mobileDrawerBudget.extraItems || []).reduce((s, it) => s + (Number(it.amount) || 0), 0)) *
          100
      ) / 100
    : 0;
  const mobileDrawerPrepHint =
    getPrepForProject(currentProjectId)?.dailyPrep?.[mobileDrawerDay?.day_number]?.[0]?.text || '';

  const renderActiveTabPanel = () => (
    <>
      {activeTab === 'workshop' && (
        <PlanWorkshop
          plans={plans}
          currentPlanId={currentPlanId}
          onSelectPlan={(id) => setCurrentPlanId(id)}
          onSelectProject={handleSelectProject}
          onGoToTimeline={() => handleTabClick('timeline')}
          onGoToTab={(tab) => handleTabClick(tab)}
        />
      )}

      {activeTab === 'timeline' && (
        <TimelineView
          projectId={currentProjectId}
          days={days}
          onFocusDay={(d) => handleSelectDay(d.day_number)}
          activeDayNumber={activeDayNumber}
          dailyBudgets={dailyBudgets}
          onOpenExpenseModal={(dayNum) => setExpenseModalDayNum(dayNum)}
          onSyncWeather={handleSyncWeather}
          isSyncingWeather={isSyncingWeather}
          checkedMap={prepCheckedMap}
          onToggleCheck={handleTogglePrepCheck}
        />
      )}

      {activeTab === 'prep' && (
        <PrepView
          projectId={currentProjectId}
          checkedMap={prepCheckedMap}
          onToggleCheck={handleTogglePrepCheck}
          onResetChecks={handleResetPrepChecks}
        />
      )}

      {['charging', 'hotel', 'food', 'sight'].includes(activeTab) && (
        <POIAtlas pois={pois} mode={activeTab} onFocusPoi={handleFocusPoi} />
      )}

      {activeTab === 'checklist' && (
        <BudgetChecklist
          stats={stats}
          days={days}
          dailyBudgets={dailyBudgets}
          onUpdateDayBudget={handleUpdateDayBudget}
          onAddExtraItem={handleAddExtraItem}
          onRemoveExtraItem={handleRemoveExtraItem}
          onResetDailyBudgets={handleResetDailyBudgets}
          onBatchUpdate={handleBatchUpdate}
        />
      )}
    </>
  );

  return (
    <div className="flex flex-col h-[100dvh] w-screen bg-dark-950 text-slate-100 overflow-hidden">
      {/* 1. Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabClick}
        onExportRoadbook={() => setIsExportOpen(true)}
        plans={plans}
        currentPlanId={currentPlanId}
        onSelectPlan={(id) => setCurrentPlanId(id)}
        onSelectProject={handleSelectProject}
        onSyncWeather={handleSyncWeather}
        isSyncingWeather={isSyncingWeather}
        weatherSyncStatus={weatherSyncStatus}
      />

      {/* 2. KPI Summary Ribbon (Slim single-row pills on mobile, 5-card grid on desktop) */}
      <KpiRibbon
        currentPlan={planWithLiveBudget}
        stats={stats}
        activeDayNumber={activeDayNumber}
        days={days}
      />

      {/* 2b. Mobile-Only Dual-View Switcher: [🗺️ 全屏地图 + 抽屉] <-> [📋 完整卡片视图] */}
      <div className="flex md:hidden bg-dark-900 border-b border-slate-800 px-2.5 py-1.5 gap-1.5 shrink-0 z-20">
        <button
          onClick={() => setMobileViewMode('map')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center space-x-1.5 transition ${
            mobileViewMode === 'map'
              ? 'bg-amber-500 text-dark-900 shadow'
              : 'bg-dark-850 text-slate-300 border border-slate-800'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          <span>地图 + 底部抽屉</span>
        </button>
        <button
          onClick={() => setMobileViewMode('list')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center space-x-1.5 transition ${
            mobileViewMode === 'list'
              ? 'bg-amber-500 text-dark-900 shadow'
              : 'bg-dark-850 text-slate-300 border border-slate-800'
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" />
          <span>完整列表 / 清单</span>
        </button>
      </div>

      {/* 3. Main Split Workspace (Desktop Side-by-Side | Mobile Dual-View) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* MOBILE LIST PANEL (< 768px when mobileViewMode === 'list') */}
        {mobileViewMode === 'list' && (
          <div className="flex md:hidden flex-1 flex-col overflow-hidden bg-dark-900 px-2.5 pt-2 pb-1">
            {renderActiveTabPanel()}
          </div>
        )}

        {/* DESKTOP COLLAPSIBLE LEFT SIDEBAR (>= 768px) */}
        {isSidebarCollapsed ? (
          <aside className="hidden md:flex w-[128px] bg-dark-900 border-r border-slate-800 p-2 flex-col overflow-hidden shrink-0 select-none">
            <button
              onClick={() => setIsSidebarCollapsed(false)}
              className="w-full py-1.5 px-2 mb-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-[11px] font-bold flex items-center justify-center space-x-1 transition shrink-0"
              title="展开完整详情栏"
            >
              <PanelLeftOpen className="w-3.5 h-3.5" />
              <span>展开详情</span>
            </button>

            <button
              onClick={() => handleSelectDay(null)}
              className={`w-full py-1.5 px-2 mb-2 rounded-lg border text-[11px] font-bold flex items-center justify-center space-x-1 transition shrink-0 ${
                activeDayNumber === null
                  ? 'bg-amber-500 text-dark-900 border-amber-400 shadow'
                  : 'bg-dark-850 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Navigation className="w-3 h-3" />
              <span>全部 1-{days.length} 段</span>
            </button>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {days.map((d) => {
                const isSelected = activeDayNumber === d.day_number;
                const wIcon = d.end_weather ? d.end_weather.split(' ')[0] : '🌤️';
                const maxT = d.end_temp ? d.end_temp.split('~').pop().trim() : '';
                return (
                  <button
                    key={d.id}
                    onClick={() => handleSelectDay(d.day_number)}
                    className={`w-full p-2 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-dark-900 border-amber-300 shadow-md font-bold'
                        : 'bg-dark-850/90 text-slate-200 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${
                          isSelected ? 'bg-dark-900 text-amber-400' : 'bg-slate-800 text-amber-400'
                        }`}
                      >
                        {d.day_number}
                      </span>
                      <span className="text-[10px] font-bold opacity-85">{d.date_str}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className="font-bold truncate">{shortStopLabel(d.end_city)}</span>
                      <span className={`text-[10px] shrink-0 ${isSelected ? 'text-dark-900' : 'text-cyan-300'}`}>
                        {wIcon}{maxT}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        ) : (
          <aside className="hidden md:flex w-[390px] lg:w-[410px] bg-dark-900 border-r border-slate-800 px-3 pt-2 pb-3 flex-col overflow-hidden shrink-0">
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-800/80 shrink-0">
              <span className="text-[11px] font-semibold text-slate-400">
                可收起侧栏为极简按天窄条，放大地图视野
              </span>
              <button
                onClick={() => setIsSidebarCollapsed(true)}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-amber-300 border border-slate-700 text-[11px] font-bold flex items-center space-x-1 transition shrink-0"
              >
                <PanelLeftClose className="w-3.5 h-3.5 text-amber-400" />
                <span>收起侧栏</span>
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">{renderActiveTabPanel()}</div>
          </aside>
        )}

        {/* INTERACTIVE MAP (Always visible on Desktop; visible on Mobile when mobileViewMode === 'map') */}
        <main
          className={`flex-1 flex flex-col relative overflow-hidden ${
            mobileViewMode === 'list' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex-1 relative overflow-hidden">
            <MapView
              currentPlanId={currentPlanId}
              days={days}
              pois={pois}
              focusTarget={focusTarget}
              activeDayNumber={activeDayNumber}
              onSelectDay={handleSelectDay}
              activeTab={activeTab}
              isSidebarCollapsed={isSidebarCollapsed}
              onExpandSidebar={() => setIsSidebarCollapsed(false)}
              dailyBudgets={dailyBudgets}
              onOpenExpenseModal={(dayNum) => setExpenseModalDayNum(dayNum)}
              isVisible={mobileViewMode === 'map'}
            />
          </div>

          {/* MOBILE BOTTOM DRAWER: Full-Overview Compact Bar vs Single-Day Action Drawer */}
          {mobileDrawerDay ? (
            <div className="md:hidden bg-slate-900 border-t border-amber-500/40 px-3 py-2.5 shrink-0 z-20 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-dark-900 font-black text-xs flex items-center justify-center shrink-0">
                    {mobileDrawerDay.day_number}
                  </span>
                  <span className="text-xs font-extrabold text-slate-100 truncate">
                    {mobileDrawerDay.date_str} · {mobileDrawerDay.start_city} → {mobileDrawerDay.end_city}
                  </span>
                </div>
                <button
                  onClick={() => handleSelectDay(null)}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700 font-bold shrink-0"
                >
                  返回全览
                </button>
              </div>

              {mobileDrawerPrepHint && (
                <div className="text-[11px] text-amber-200/95 bg-amber-950/30 border border-amber-500/25 rounded-lg px-2 py-1 truncate">
                  🎒 {mobileDrawerPrepHint}
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                <a
                  href={`https://uri.amap.com/navigation?from=${
                    mobileDrawerDay.from_coords || ''
                  },${encodeURIComponent(mobileDrawerDay.start_city)}&to=${
                    mobileDrawerDay.to_coords || ''
                  },${encodeURIComponent(
                    mobileDrawerDay.end_city
                  )}&mode=car&policy=1&coordinate=wgs84&callnative=1&src=roadbook`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-1.5 rounded-lg bg-slate-800 text-slate-100 border border-slate-700 text-[11px] font-bold text-center"
                >
                  🧭 高德导航
                </a>
                <button
                  onClick={() => setExpenseModalDayNum(mobileDrawerDay.day_number)}
                  className="py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center justify-center space-x-1"
                >
                  <Wallet className="w-3 h-3" />
                  <span>¥{mobileDrawerSum} 记账</span>
                </button>
                <button
                  onClick={() => {
                    setActiveDayNumber(mobileDrawerDay.day_number);
                    setActiveTab('timeline');
                    setMobileViewMode('list');
                  }}
                  className="py-1.5 rounded-lg bg-amber-500 text-dark-900 text-[11px] font-extrabold text-center shadow"
                >
                  展开全天详情
                </button>
              </div>
            </div>
          ) : (
            <div className="md:hidden bg-slate-900/95 border-t border-slate-800 px-3 py-2 shrink-0 z-20 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-amber-300 truncate">
                  🗺️ 全程 1~{days.length} 段路线总览（点击地图数字或段条看单日）
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                  {currentPlan?.subtitle || currentPlan?.transport_mode}
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveTab('timeline');
                  setMobileViewMode('list');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-dark-900 text-[11px] font-extrabold shrink-0 shadow"
              >
                看逐日列表
              </button>
            </div>
          )}
        </main>
      </div>

      {/* 4. MOBILE THUMB-FRIENDLY BOTTOM NAVIGATION BAR (< 768px) */}
      <nav
        className="flex md:hidden items-center justify-between bg-slate-950 border-t border-slate-800 px-1 pt-1 shrink-0 z-30 overflow-x-auto"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 6px)' }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && mobileViewMode === 'list';
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileViewMode('list');
              }}
              className={`flex flex-col items-center justify-center min-w-[44px] flex-1 py-1 rounded-lg transition ${
                isActive ? 'text-amber-400 font-extrabold bg-amber-500/10' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals (Solid #020617 High-Z-Index Backdrop) */}
      {expenseModalDayNum !== null && modalDayObj && modalBudgetObj && (
        <DayExpenseModal
          day={modalDayObj}
          dayBudget={modalBudgetObj}
          isEvPlan={currentPlanId === 'plan-yn-ev'}
          onUpdateField={handleUpdateDayBudget}
          onAddExtraItem={handleAddExtraItem}
          onRemoveExtraItem={handleRemoveExtraItem}
          onClose={() => setExpenseModalDayNum(null)}
        />
      )}

      {isExportOpen && (
        <div
          className="fixed inset-0 z-[9999999] flex items-center justify-center"
          style={{ backgroundColor: '#020617' }}
        >
          <ExportModal
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            plan={currentPlan}
            days={days}
            pois={pois}
            stats={stats}
            dailyBudgets={dailyBudgets}
          />
        </div>
      )}
    </div>
  );
}
