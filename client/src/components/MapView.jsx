import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Maximize2, Navigation, CloudSun, Wallet, PanelLeftOpen } from 'lucide-react';
import { createMapLayers } from '../config/mapConfig';
import { TRAJECTORIES_BY_PLAN } from '../data/highwayTrajectories';

const TAB_TO_CATEGORIES = {
  charging: ['ev_charging', 'border_port'],
  hotel: ['hotel'],
  food: ['gourmet', 'night_market'],
  sight: ['attraction'],
};

// Compute clean geometric point along polyline for numbered segment shield 1..N
function getSegmentLabelPosition(coords = []) {
  if (!coords || coords.length === 0) return null;
  if (coords.length === 1) return coords[0];
  // Check if closed loop (start ~ end, e.g. Erhai loop Day 4) -> place on East shore (~62% along loop)
  const first = coords[0];
  const last = coords[coords.length - 1];
  const isLoop = Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.05;
  const targetRatio = isLoop ? 0.62 : 0.5;

  let totalLen = 0;
  const segLens = [];
  for (let i = 0; i < coords.length - 1; i++) {
    const len = Math.hypot(coords[i + 1][0] - coords[i][0], coords[i + 1][1] - coords[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen === 0) return coords[Math.floor(coords.length / 2)];

  const targetDist = totalLen * targetRatio;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= targetDist) {
      const t = (targetDist - acc) / (segLens[i] || 1);
      return [
        coords[i][0] + (coords[i + 1][0] - coords[i][0]) * t,
        coords[i][1] + (coords[i + 1][1] - coords[i][1]) * t,
      ];
    }
    acc += segLens[i];
  }
  return coords[Math.floor(coords.length / 2)];
}

export default function MapView({
  currentPlanId = 'plan-sc7-booked',
  days = [],
  pois = [],
  focusTarget,
  activeDayNumber,
  onSelectDay,
  activeTab,
  isSidebarCollapsed = false,
  onExpandSidebar,
  dailyBudgets = [],
  onOpenExpenseModal,
  isVisible = true,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({});
  const markersGroupRef = useRef(null);
  const routeLayersGroupRef = useRef(null);
  const wasHiddenRef = useRef(false);

  const [activeTileLayer, setActiveTileLayer] = useState('amap_road');
  const [showWeatherPins, setShowWeatherPins] = useState(true);

  const planSegments =
    TRAJECTORIES_BY_PLAN[currentPlanId] || TRAJECTORIES_BY_PLAN['plan-sc7-booked'] || [];

  const getResponsivePadding = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    return isMobile ? [24, 28] : [55, 55];
  };

  const fitCurrentRouteOverview = (animate = false) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.invalidateSize({ animate: false });
    const segs =
      TRAJECTORIES_BY_PLAN[currentPlanId] || TRAJECTORIES_BY_PLAN['plan-sc7-booked'] || [];
    const allCoords = segs.flatMap((s) => s.coords || []);
    if (allCoords.length >= 2) {
      map.fitBounds(L.latLngBounds(allCoords), {
        padding: getResponsivePadding(),
        maxZoom: 10,
        animate,
        duration: animate ? 0.6 : 0,
      });
    }
  };

  const parseCoords = (str) => {
    if (!str) return null;
    const parts = str.split(',').map(Number);
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return [parts[1], parts[0]];
    }
    return null;
  };

  // Initialize Map + ResizeObserver so collapsing sidebar smoothly expands map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const layers = createMapLayers();
    layersRef.current = layers;

    const map = L.map(mapContainerRef.current, {
      center: [31.65, 103.65],
      zoom: 7,
      zoomControl: false,
      layers: [layers.amap_road],
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    routeLayersGroupRef.current = L.featureGroup().addTo(map);
    markersGroupRef.current = L.featureGroup().addTo(map);
    mapInstanceRef.current = map;

    // Fit full route overview right after initial layout
    setTimeout(() => {
      if (mapContainerRef.current && mapContainerRef.current.offsetWidth > 0) {
        fitCurrentRouteOverview(false);
      } else {
        wasHiddenRef.current = true;
      }
    }, 60);

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width === 0 || rect.height === 0) {
        wasHiddenRef.current = true;
        return;
      }
      map.invalidateSize({ animate: false });
      if (wasHiddenRef.current) {
        wasHiddenRef.current = false;
        fitCurrentRouteOverview(false);
      }
    });
    ro.observe(mapContainerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Auto fit full overview bounds when switching plans OR when mobile map tab becomes visible
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isVisible) return;
    const timer = setTimeout(() => {
      if (!focusTarget) {
        fitCurrentRouteOverview(false);
      } else {
        map.invalidateSize({ animate: false });
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [currentPlanId, isVisible]);

  const switchLayer = (type) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    Object.values(layersRef.current).forEach((layer) => {
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
    });
    if (layersRef.current[type]) {
      map.addLayer(layersRef.current[type]);
      setActiveTileLayer(type);
    }
  };

  const fitAllBounds = () => {
    if (onSelectDay) onSelectDay(null);
    fitCurrentRouteOverview(true);
  };

  // Focus on specific day segment or POI
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !focusTarget) return;

    if (focusTarget.type === 'poi' && focusTarget.lat && focusTarget.lng) {
      map.flyTo([focusTarget.lat, focusTarget.lng], 13, { duration: 0.85 });
    } else if (focusTarget.type === 'day' && focusTarget.day_number) {
      const seg = planSegments.find((s) => s.day_number === focusTarget.day_number);
      if (seg && seg.coords && seg.coords.length >= 2) {
        map.fitBounds(L.latLngBounds(seg.coords), { padding: [80, 80], maxZoom: 12, animate: true, duration: 0.8 });
      } else {
        const toC = parseCoords(focusTarget.to_coords);
        if (toC) map.flyTo(toC, 11, { duration: 0.8 });
      }
    }
  }, [focusTarget, currentPlanId]);

  // Render Routes + Bold Numbered Segment Badges (1..7) + City Weather Pins + POIs
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !routeLayersGroupRef.current || !markersGroupRef.current) return;

    routeLayersGroupRef.current.clearLayers();
    markersGroupRef.current.clearLayers();

    const hasActiveDay = activeDayNumber !== null && activeDayNumber !== undefined;

    const sortedSegments = [...planSegments].sort((a, b) => {
      if (a.day_number === activeDayNumber) return 1;
      if (b.day_number === activeDayNumber) return -1;
      return a.day_number - b.day_number;
    });

    // 0. Special Sacred Peak Landmark for Meili Project: Kawagarbo Peak (6,740m) standing right between Yubeng (East) and Kongqueshan (West)!
    if (currentPlanId.startsWith('plan-meili')) {
      const meiliPeakIcon = L.divIcon({
        html: `
          <div style="transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;">
            <div style="
              display:inline-flex;align-items:center;gap:4px;
              padding:3px 9px;border-radius:9999px;
              background:linear-gradient(135deg,#0f172a,#1e293b);
              border:2px solid #fbbf24;color:#fde68a;
              font-size:11px;font-weight:900;white-space:nowrap;
              box-shadow:0 4px 14px rgba(245,158,11,0.45);
            ">
              <span>🏔️ 梅里雪山·卡瓦格博 6740m</span>
            </div>
          </div>
        `,
        className: 'meili-sacred-peak-badge',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([28.4385, 98.6850], { icon: meiliPeakIcon, zIndexOffset: 1500 })
        .bindPopup(`
          <div style="padding:6px;min-width:220px;color:#f1f5f9;">
            <div style="font-weight:900;color:#fbbf24;font-size:13px;">🏔️ 梅里雪山主峰 · 卡瓦格博 (6,740m)</div>
            <div style="font-size:11px;color:#67e8f9;margin-top:4px;">“雨崩和孔雀山离得不远，中间就隔了梅里！”</div>
            <div style="font-size:10px;color:#cbd5e1;margin-top:4px;line-height:1.45;">东麓山脚即为【雨崩村(神瀑/冰湖)】，西侧翻德贡公路即为【孔雀山垭口(天心十二湖)】，飞来寺正对其东坡日照金山。</div>
          </div>
        `)
        .addTo(markersGroupRef.current);
    }

    // 0b. Special Landmarks for Sichuan Project: Siguniang Yaomei Peak (6,250m) & Jiuzhaigou Blue Ice!
    if (currentPlanId.startsWith('plan-sc7')) {
      const scLandmarks = [
        {
          coords: [31.106, 102.902],
          label: '🏔️ 四姑娘山·幺妹峰 6250m',
          desc: '“蜀山皇后”，D3双桥沟与D4长坪沟核心仰望雪峰',
        },
        {
          coords: [33.165, 103.905],
          label: '💎 九寨沟·冬韵蓝冰翠海',
          desc: 'D6全天畅游五花海、诺日朗冰瀑与3100m长海',
        },
      ];
      scLandmarks.forEach((lm) => {
        const lmIcon = L.divIcon({
          html: `<div style="transform:translate(-50%,-50%);cursor:pointer;">
            <div style="padding:2px 8px;border-radius:9999px;background:#0f172a;border:1.8px solid #fbbf24;color:#fde68a;font-size:10px;font-weight:900;white-space:nowrap;box-shadow:0 4px 12px rgba(245,158,11,0.4);">
              ${lm.label}
            </div>
          </div>`,
          className: 'sichuan-landmark-badge',
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        L.marker(lm.coords, { icon: lmIcon, zIndexOffset: 1400 })
          .bindPopup(`<div style="padding:5px;color:#f1f5f9;"><b style="color:#fbbf24;">${lm.label}</b><div style="font-size:11px;margin-top:3px;">${lm.desc}</div></div>`)
          .addTo(markersGroupRef.current);
      });
    }

    // 1. Draw Route Polylines + Numbered Midpoint Shields (1, 2, 3, 4, 5, 6, 7)
    sortedSegments.forEach((seg) => {
      if (!seg.coords || seg.coords.length < 2) return;
      const isSelected = hasActiveDay && seg.day_number === activeDayNumber;
      const isDimmed = hasActiveDay && !isSelected;
      const dayInfo = days.find((d) => d.day_number === seg.day_number);

      // Dark outer halo for maximum legibility
      L.polyline(seg.coords, {
        color: '#0f172a',
        weight: isSelected ? 11 : isDimmed ? 4 : 7,
        opacity: isSelected ? 0.92 : isDimmed ? 0.22 : 0.7,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersGroupRef.current);

      // Colored core line
      const coreLine = L.polyline(seg.coords, {
        color: isSelected ? '#f59e0b' : seg.color || '#38bdf8',
        weight: isSelected ? 6.5 : isDimmed ? 2.5 : 4.2,
        opacity: isSelected ? 1 : isDimmed ? 0.3 : 0.94,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersGroupRef.current);

      if (isSelected) {
        L.polyline(seg.coords, {
          color: '#fef08a',
          weight: 2.5,
          opacity: 0.95,
          dashArray: '8, 12',
          lineCap: 'round',
        }).addTo(routeLayersGroupRef.current);
      }

      const weatherLine = dayInfo?.end_weather
        ? `<div style="color:#67e8f9;font-size:11px;margin-top:3px;">🌤️ ${dayInfo.date_str}：${dayInfo.start_weather || ''} (${dayInfo.start_temp || ''}) → ${dayInfo.end_weather} (${dayInfo.end_temp || ''})</div>`
        : '';

      coreLine.bindTooltip(
        `<div style="padding:4px 6px;min-width:190px;">
          <div style="font-weight:800;color:#fbbf24;font-size:12px;">第 ${seg.day_number} 段 (${dayInfo?.date_str || ''}) · ${seg.title}</div>
          <div style="color:#e2e8f0;font-size:11px;margin-top:2px;">🛣️ ${seg.highways}</div>
          ${weatherLine}
        </div>`,
        { className: 'leaflet-dark-tooltip', sticky: true }
      );

      coreLine.on('click', () => {
        if (onSelectDay) onSelectDay(seg.day_number);
      });

      // BOLD NUMBERED ROUTE SEGMENT BADGE (1, 2, 3, 4, 5, 6, 7) AT ROUTE MIDPOINT!
      const midPos = getSegmentLabelPosition(seg.coords);
      if (midPos) {
        const segColor = isSelected ? '#f59e0b' : seg.color || '#38bdf8';
        const shieldSize = isSelected ? 30 : 24;
        const shieldHtml = `
          <div style="
            width:${shieldSize}px;height:${shieldSize}px;border-radius:9999px;
            background:${isSelected ? 'linear-gradient(135deg,#fbbf24,#d97706)' : '#0f172a'};
            border:${isSelected ? '3px solid #fef08a' : `2.5px solid ${segColor}`};
            color:${isSelected ? '#0f172a' : '#f8fafc'};
            display:flex;align-items:center;justify-content:center;
            font-size:${isSelected ? 14 : 12}px;font-weight:900;
            opacity:${isDimmed ? 0.55 : 1};
            box-shadow:0 4px 12px rgba(0,0,0,0.65);
            cursor:pointer;
          " title="第 ${seg.day_number} 段路线：${seg.title}">
            ${seg.day_number}
          </div>
        `;
        const shieldIcon = L.divIcon({
          html: shieldHtml,
          className: 'route-segment-number-shield',
          iconSize: [shieldSize, shieldSize],
          iconAnchor: [Math.round(shieldSize / 2), Math.round(shieldSize / 2)],
        });
        const shieldMarker = L.marker(midPos, {
          icon: shieldIcon,
          zIndexOffset: isSelected ? 1200 : 700 + seg.day_number,
        }).addTo(markersGroupRef.current);

        shieldMarker.on('click', () => {
          if (onSelectDay) onSelectDay(seg.day_number);
        });
      }
    });

    // 2. Draw Deduplicated City Weather Capsules (avoid stacking duplicate pins at same city)
    const cityGroups = {};
    days.forEach((d) => {
      const coords = parseCoords(d.to_coords);
      if (!coords) return;
      const key = `${coords[0].toFixed(2)},${coords[1].toFixed(2)}`;
      if (!cityGroups[key]) {
        cityGroups[key] = { coords, days: [] };
      }
      cityGroups[key].days.push(d);
    });

    Object.values(cityGroups).forEach((group) => {
      // Pick the active day if it belongs to this city, otherwise the first day arriving here
      const repDay = group.days.find((d) => d.day_number === activeDayNumber) || group.days[0];
      const isSelected = hasActiveDay && group.days.some((d) => d.day_number === activeDayNumber);
      const weatherShort = repDay.end_weather ? repDay.end_weather.split(' ')[0] : '🌤️';
      const tempShort = repDay.end_temp || '';
      const dayLabel =
        group.days.length > 1
          ? `D${group.days.map((x) => x.day_number).join('/')}`
          : `D${repDay.day_number}`;

      if (!showWeatherPins) return;

      const capsuleHtml = `
        <div style="transform:translate(-50%, -135%);cursor:pointer;">
          <div style="
            display:inline-flex;align-items:center;gap:4px;
            padding:2px 7px;border-radius:9999px;
            background:${isSelected ? '#f59e0b' : 'rgba(15,23,42,0.92)'};
            border:1.5px solid ${isSelected ? '#fef08a' : '#475569'};
            color:${isSelected ? '#0f172a' : '#f8fafc'};
            font-size:10px;font-weight:800;white-space:nowrap;
            box-shadow:0 4px 10px rgba(0,0,0,0.5);
          ">
            <span>${dayLabel}</span>
            <span>${weatherShort}</span>
            <span style="color:${isSelected ? '#0f172a' : '#67e8f9'};">${tempShort}</span>
          </div>
        </div>
      `;

      const icon = L.divIcon({
        html: capsuleHtml,
        className: 'custom-weather-day-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker(group.coords, {
        icon,
        zIndexOffset: isSelected ? 1050 : 500,
      }).addTo(markersGroupRef.current);

      const popupHtml = `
        <div style="padding:6px;min-width:240px;max-width:290px;color:#f1f5f9;font-family:system-ui;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-weight:900;color:#fbbf24;font-size:13px;">D${repDay.day_number} · ${repDay.date_str} · ${repDay.end_city}</span>
            <span style="font-size:10px;color:#7dd3fc;">${repDay.distance_km} km</span>
          </div>
          <div style="font-size:11px;font-weight:700;color:#e2e8f0;margin-top:3px;">${repDay.title}</div>
          <div style="margin-top:6px;padding:6px 8px;border-radius:6px;background:rgba(30,41,59,0.95);border:1px solid #334155;">
            <div style="font-size:11px;color:#67e8f9;font-weight:700;">🌤️ ${repDay.start_weather || ''} (${repDay.start_temp || ''}) → ${repDay.end_weather || ''} (${repDay.end_temp || ''})</div>
            ${repDay.weather_tips ? `<div style="font-size:10px;color:#cbd5e1;margin-top:3px;line-height:1.4;">⚠️ ${repDay.weather_tips}</div>` : ''}
          </div>
          ${repDay.lodging_city ? `<div style="font-size:10px;color:#a5b4fc;margin-top:4px;">🏨 ${repDay.lodging_city}</div>` : ''}
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 310 });
      marker.on('click', () => {
        if (onSelectDay) onSelectDay(repDay.day_number);
      });
    });

    // 3. Draw POIs
    const activeTabCategories = TAB_TO_CATEGORIES[activeTab] || null;
    pois.forEach((p) => {
      if (!p.lat || !p.lng) return;

      let iconSymbol = '🏔️';
      let badgeColor = '#0ea5e9';
      if (p.category === 'ev_charging' || p.category === 'border_port') {
        iconSymbol = '⚡';
        badgeColor = '#10b981';
      } else if (p.category === 'hotel') {
        iconSymbol = '🏨';
        badgeColor = '#6366f1';
      } else if (p.category === 'gourmet' || p.category === 'night_market') {
        iconSymbol = '🍲';
        badgeColor = '#f59e0b';
      }

      const isTabMatch = !activeTabCategories || activeTabCategories.includes(p.category);
      const isDayMatch = !hasActiveDay || p.day_number === activeDayNumber;
      const isHighlighted = isTabMatch && isDayMatch;

      const size = isHighlighted ? 24 : 16;
      const opacity = isHighlighted ? 0.96 : 0.3;

      const poiIcon = L.divIcon({
        html: `<div style="
          width:${size}px;height:${size}px;border-radius:9999px;
          background:${badgeColor};border:1.5px solid #0f172a;
          display:flex;align-items:center;justify-content:center;
          font-size:${isHighlighted ? 11 : 8}px;opacity:${opacity};
          box-shadow:0 2px 6px rgba(0,0,0,0.45);cursor:pointer;
        ">${iconSymbol}</div>`,
        className: 'custom-poi-pin',
        iconSize: [size, size],
        iconAnchor: [Math.round(size / 2), Math.round(size / 2)],
      });

      const poiMarker = L.marker([p.lat, p.lng], {
        icon: poiIcon,
        zIndexOffset: isHighlighted ? 350 : 90,
      }).addTo(markersGroupRef.current);

      const dayMatch = days.find((d) => d.day_number === p.day_number);
      poiMarker.bindPopup(`
        <div style="padding:5px;min-width:210px;color:#f1f5f9;">
          <div style="font-size:10px;color:#fbbf24;font-weight:700;">D${p.day_number} (${dayMatch?.date_str || ''}) · ${p.city}</div>
          <div style="font-size:12px;font-weight:800;margin-top:2px;">${iconSymbol} ${p.name}</div>
          ${p.must_try ? `<div style="font-size:11px;color:#6ee7b7;margin-top:4px;">✨ ${p.must_try}</div>` : ''}
          ${p.ticket_info ? `<div style="font-size:10px;color:#fcd34d;margin-top:3px;">💰 ${p.ticket_info}</div>` : ''}
          ${p.tips ? `<div style="font-size:10px;color:#cbd5e1;margin-top:4px;line-height:1.4;">${p.tips}</div>` : ''}
        </div>
      `);
    });
  }, [currentPlanId, days, pois, activeDayNumber, activeTab, showWeatherPins]);

  // Active day floating mini card when left sidebar is collapsed
  const activeDayObj = days.find((d) => d.day_number === activeDayNumber);
  const activeDayBudget = (dailyBudgets || []).find((b) => b.day_number === activeDayNumber);
  const activeDaySum = activeDayBudget
    ? (Number(activeDayBudget.toll) || 0) +
      (Number(activeDayBudget.fuel) || 0) +
      (Number(activeDayBudget.lodging) || 0) +
      (Number(activeDayBudget.food) || 0) +
      (Number(activeDayBudget.other) || 0) +
      (activeDayBudget.extraItems || []).reduce((s, it) => s + (Number(it.amount) || 0), 0)
    : 0;

  return (
    <div className="relative w-full h-full bg-dark-950 overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top-Left Compact Floating Summary Card (shown only when sidebar is collapsed & a day is selected) */}
      {isSidebarCollapsed && activeDayObj && (
        <div className="hidden md:block absolute top-3 left-3 z-[400] max-w-[360px] bg-dark-900/95 backdrop-blur border border-amber-500/50 rounded-xl p-2.5 shadow-2xl text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2 min-w-0">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-dark-900 font-black text-xs flex items-center justify-center shrink-0">
                {activeDayObj.day_number}
              </span>
              <span className="text-xs font-bold truncate">
                {activeDayObj.date_str} · {activeDayObj.start_city} → {activeDayObj.end_city}
              </span>
            </div>
            <span className="text-[10px] text-cyan-300 font-semibold shrink-0">
              {activeDayObj.end_weather} {activeDayObj.end_temp}
            </span>
          </div>
          <div className="text-[11px] text-slate-300 mt-1 truncate">{activeDayObj.title}</div>
          <div className="mt-2 flex items-center justify-between gap-1.5 text-[10px]">
            <span className="text-slate-400">{activeDayObj.distance_km} km</span>
            <div className="flex items-center space-x-1.5">
              <a
                href={`https://uri.amap.com/navigation?from=${activeDayObj.from_coords || ''},${encodeURIComponent(
                  activeDayObj.start_city
                )}&to=${activeDayObj.to_coords || ''},${encodeURIComponent(
                  activeDayObj.end_city
                )}&mode=car&policy=1&coordinate=wgs84&callnative=1&src=roadbook`}
                target="_blank"
                rel="noreferrer"
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
              >
                🧭 高德
              </a>
              <button
                onClick={() => onOpenExpenseModal && onOpenExpenseModal(activeDayObj.day_number)}
                className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 font-bold flex items-center space-x-0.5"
              >
                <Wallet className="w-2.5 h-2.5" />
                <span>¥{activeDaySum} 记账</span>
              </button>
              <button
                onClick={onExpandSidebar}
                className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-dark-900 font-bold flex items-center space-x-0.5"
              >
                <PanelLeftOpen className="w-2.5 h-2.5" />
                <span>详情</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top-Right Map Controls (Responsive compact on mobile) */}
      <div className="absolute top-2.5 right-2.5 md:top-3 md:right-3 z-[400] flex items-center space-x-1 md:space-x-1.5">
        <div className="flex items-center bg-dark-900/95 backdrop-blur border border-slate-700 rounded-lg p-0.5 md:p-1 shadow-xl">
          {[
            { id: 'amap_road', label: '标准路网', short: '路网' },
            { id: 'dark', label: '深色暗黑', short: '暗黑' },
            { id: 'satellite', label: '卫星影像', short: '卫星' },
          ].map((l) => (
            <button
              key={l.id}
              onClick={() => switchLayer(l.id)}
              className={`px-1.5 md:px-2 py-1 rounded text-[10px] md:text-[11px] font-semibold transition ${
                activeTileLayer === l.id
                  ? 'bg-amber-500 text-dark-900'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span className="md:hidden">{l.short}</span>
              <span className="hidden md:inline">{l.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowWeatherPins((v) => !v)}
          className={`flex items-center space-x-1 px-2 md:px-2.5 py-1 md:py-1.5 rounded-lg text-[10px] md:text-[11px] font-bold border shadow-xl transition ${
            showWeatherPins
              ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/50'
              : 'bg-dark-900/90 text-slate-400 border-slate-700'
          }`}
          title="显示或隐藏地图天气胶囊"
        >
          <CloudSun className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">天气标签</span>
        </button>

        <button
          onClick={fitAllBounds}
          className="flex items-center space-x-1 px-2 md:px-2.5 py-1 md:py-1.5 bg-dark-900/95 hover:bg-slate-800 text-slate-200 rounded-lg text-[10px] md:text-[11px] font-semibold border border-slate-700 shadow-xl transition"
        >
          <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">全景</span>
        </button>
      </div>

      {/* Bottom Floating Segment Switcher Bar (1..7) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[400] max-w-[92%] bg-dark-900/95 backdrop-blur-md border border-slate-700 rounded-xl px-2 py-1.5 shadow-2xl flex items-center space-x-1 overflow-x-auto">
        <button
          onClick={fitAllBounds}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition flex items-center space-x-1 ${
            activeDayNumber === null
              ? 'bg-amber-500 text-dark-900 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Navigation className="w-3 h-3" />
          <span>全部 1-{days.length} 段</span>
        </button>

        {days.map((d) => {
          const isSelected = activeDayNumber === d.day_number;
          return (
            <button
              key={d.id}
              onClick={() => onSelectDay && onSelectDay(d.day_number)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition flex items-center space-x-1 ${
                isSelected
                  ? 'bg-amber-500 text-dark-900 shadow-md scale-105'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title={`第 ${d.day_number} 段 (${d.date_str})：${d.title}`}
            >
              <span className="w-4 h-4 rounded-full bg-dark-950/30 inline-flex items-center justify-center text-[10px] font-black">
                {d.day_number}
              </span>
              <span className="text-[10px] opacity-85">{d.date_str}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
