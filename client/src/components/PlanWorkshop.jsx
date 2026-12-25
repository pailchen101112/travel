import React from 'react';
import { ChevronRight, CheckCircle2, FolderKanban, Sparkles, ArrowRight } from 'lucide-react';

export default function PlanWorkshop({
  plans = [],
  currentPlanId,
  onSelectPlan,
  onSelectProject,
  onGoToTimeline,
  onGoToTab,
}) {
  const currentPlan = plans.find((p) => p.id === currentPlanId) || plans[0];
  const currentProjectId = currentPlan?.project_id || 'proj-yunnan';

  // Deduplicate Level 1 Projects
  const projects = [];
  const seen = new Set();
  plans.forEach((p) => {
    const pid = p.project_id || 'proj-yunnan';
    if (!seen.has(pid)) {
      seen.add(pid);
      const count = plans.filter((x) => (x.project_id || 'proj-yunnan') === pid).length;
      projects.push({
        id: pid,
        name: p.project_name || p.name,
        date_range: p.date_range,
        total_days: p.total_days,
        subCount: count,
      });
    }
  });

  // Level 2 Sub-plans of current project
  const currentSubPlans = plans.filter((p) => (p.project_id || 'proj-yunnan') === currentProjectId);

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1 text-slate-200 space-y-3 pb-6">
      {/* Current Sub-Plan Hero */}
      <div className="bg-gradient-to-br from-dark-850 to-dark-900 p-3.5 rounded-xl border border-amber-500/40 shadow-lg">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-bold text-amber-400 flex items-center space-x-1">
            <Sparkles className="w-3 h-3" />
            <span>{currentPlan?.project_name}</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
            {currentPlan?.sub_name}
          </span>
        </div>
        <h2 className="text-sm font-black text-slate-100 leading-snug mt-1">{currentPlan?.name}</h2>
        <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{currentPlan?.description}</p>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={onGoToTimeline}
            className="py-2 bg-amber-500 hover:bg-amber-400 text-dark-900 font-bold rounded-lg text-xs flex items-center justify-center space-x-1 shadow-md transition"
          >
            <span>进入逐日行程排期</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onGoToTab && onGoToTab('charging')}
            className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-lg text-xs border border-slate-700 flex items-center justify-center space-x-1 transition"
          >
            <span>⚡ 交通与补能枢纽</span>
            <ArrowRight className="w-3 h-3 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Level 2: Sub-Plans within Current Project */}
      <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-100">
            本项目出行子方案对比 ({currentSubPlans.length}套)
          </span>
          <span className="text-[10px] text-amber-400">与顶部二级胶囊同步</span>
        </div>

        <div className="space-y-2">
          {currentSubPlans.map((sp, idx) => {
            const isActive = sp.id === currentPlanId;
            return (
              <button
                key={sp.id}
                onClick={() => onSelectPlan && onSelectPlan(sp.id)}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-500/60 shadow-md'
                    : 'bg-dark-900/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-100 flex items-center space-x-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-400">
                      子方案 {idx + 1}
                    </span>
                    <span>{sp.sub_name || sp.short_name}</span>
                    {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                  </span>
                  <span className="text-xs font-black text-amber-400">
                    ¥{(sp.est_total_budget || 0).toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-sky-300/90 mt-1 font-medium">{sp.transport_mode}</div>
                <div className="text-[10px] text-slate-400 mt-1 leading-relaxed">{sp.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Level 1: All Trip Projects Library */}
      <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
            <FolderKanban className="w-3.5 h-3.5 text-amber-400" />
            <span>一级旅行大项目库（永久独立存档）</span>
          </span>
          <span className="text-[10px] text-slate-400">共 {projects.length} 个项目</span>
        </div>

        <div className="space-y-1.5">
          {projects.map((proj) => {
            const isProjActive = proj.id === currentProjectId;
            return (
              <button
                key={proj.id}
                onClick={() => onSelectProject && onSelectProject(proj.id)}
                className={`w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between transition ${
                  isProjActive
                    ? 'bg-amber-500/10 border-amber-500/50 text-slate-100'
                    : 'bg-dark-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span className="text-xs font-bold">{proj.name}</span>
                <span className="text-[10px] text-amber-400/90 font-semibold">
                  含 {proj.subCount} 套子方案
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
