import React from 'react';
import {
  Compass,
  Calendar,
  Zap,
  Building2,
  UtensilsCrossed,
  Mountain,
  Wallet,
  Download,
  Sparkles,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  ClipboardCheck,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'workshop', label: '总览', shortLabel: '总览', icon: Compass },
  { id: 'timeline', label: '行程', shortLabel: '行程', icon: Calendar },
  { id: 'prep', label: '准备·注意', shortLabel: '准备', icon: ClipboardCheck },
  { id: 'charging', label: '交通/充电', shortLabel: '交通', icon: Zap },
  { id: 'hotel', label: '住宿', shortLabel: '住宿', icon: Building2 },
  { id: 'food', label: '美食', shortLabel: '美食', icon: UtensilsCrossed },
  { id: 'sight', label: '景点', shortLabel: '景点', icon: Mountain },
  { id: 'checklist', label: '预算', shortLabel: '预算', icon: Wallet },
];

export default function Header({
  activeTab,
  setActiveTab,
  onExportRoadbook,
  plans = [],
  currentPlanId,
  onSelectPlan,
  onSelectProject,
  onSyncWeather,
  isSyncingWeather = false,
  weatherSyncStatus = '',
}) {
  const currentPlan = plans.find((p) => p.id === currentPlanId) || plans[0];
  const currentProjectId = currentPlan?.project_id || 'proj-sichuan';

  const projects = [];
  const seenProj = new Set();
  plans.forEach((p) => {
    const pid = p.project_id || 'proj-sichuan';
    if (!seenProj.has(pid)) {
      seenProj.add(pid);
      projects.push({
        id: pid,
        name: p.project_name || p.name,
      });
    }
  });

  const subPlans = plans.filter((p) => (p.project_id || 'proj-sichuan') === currentProjectId);

  return (
    <header className="bg-dark-900 border-b border-slate-800 px-2.5 md:px-3 py-1.5 z-30 shrink-0">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Logo + Level 1 Project Dropdown + (Desktop) Level 2 Sub-Plan Pills */}
        <div className="flex items-center space-x-1.5 min-w-0 flex-1 md:flex-initial">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-md shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-dark-900" />
          </div>

          <div className="relative flex items-center min-w-0 flex-1 md:flex-initial">
            <select
              aria-label="选择旅行大项目"
              value={currentProjectId}
              onChange={(e) => onSelectProject && onSelectProject(e.target.value)}
              className="w-full md:w-auto appearance-none bg-dark-850 hover:bg-slate-800 border border-amber-500/45 text-slate-100 text-xs font-extrabold rounded-lg pl-2.5 pr-6 py-1.5 cursor-pointer focus:outline-none focus:border-amber-400 transition truncate"
            >
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id} className="bg-slate-900 text-slate-100">
                  {proj.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-amber-400 absolute right-1.5 pointer-events-none" />
          </div>

          {/* Desktop Level 2 Sub-Plan Pills */}
          <ChevronRight className="hidden md:block w-3.5 h-3.5 text-slate-600 shrink-0" />
          <div
            className="hidden md:flex items-center space-x-1 bg-dark-950/90 p-0.5 rounded-lg border border-slate-800 overflow-x-auto"
            role="group"
            aria-label="当前项目的出行子方案"
          >
            {subPlans.map((sp) => {
              const isSubActive = sp.id === currentPlanId;
              return (
                <button
                  key={sp.id}
                  onClick={() => onSelectPlan && onSelectPlan(sp.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-all ${
                    isSubActive
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  {sp.sub_name || sp.short_name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Center-Right: 8 Navigation Tabs */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <nav className="hidden md:flex items-center space-x-0.5 bg-dark-850 p-1 rounded-lg border border-slate-800 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-amber-500 text-dark-900 shadow font-bold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Weather Sync + Export Buttons (Compact on mobile, labeled on desktop) */}
          {weatherSyncStatus && (
            <span className="hidden 2xl:inline-block text-[10px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded">
              {weatherSyncStatus}
            </span>
          )}
          <button
            onClick={onSyncWeather}
            disabled={isSyncingWeather}
            className="flex items-center space-x-1 px-2 py-1.5 bg-cyan-950/70 hover:bg-cyan-900/70 text-cyan-200 rounded-lg text-xs font-semibold border border-cyan-700/50 transition disabled:opacity-50"
            title="调用气象台接口实时拉取最新逐日天气预报"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncingWeather ? 'animate-spin' : ''}`} />
            <span className="hidden lg:inline">{isSyncingWeather ? '同步中' : '实时天气'}</span>
          </button>

          <button
            onClick={onExportRoadbook}
            className="flex items-center space-x-1 px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition"
            title="导出可打印/离线完整路书"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden lg:inline">导出</span>
          </button>
        </div>
      </div>

      {/* Mobile Second Sub-Row: Sub-Plan Switcher Pills (only shown on mobile when project has >1 sub-plan) */}
      {subPlans.length > 1 && (
        <div className="flex md:hidden items-center space-x-1.5 overflow-x-auto pt-1.5 mt-1.5 border-t border-slate-800/70">
          {subPlans.map((sp) => {
            const isSubActive = sp.id === currentPlanId;
            return (
              <button
                key={sp.id}
                onClick={() => onSelectPlan && onSelectPlan(sp.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition ${
                  isSubActive
                    ? 'bg-amber-500 text-dark-900 shadow'
                    : 'bg-dark-850 text-slate-300 border border-slate-800'
                }`}
              >
                {sp.sub_name || sp.short_name}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
