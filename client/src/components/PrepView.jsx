import React from 'react';
import { ShieldAlert, CheckSquare, Square, RotateCcw, ClipboardList } from 'lucide-react';
import { getPrepForProject } from '../data/prepData';

export default function PrepView({
  projectId = 'proj-sichuan',
  checkedMap = {},
  onToggleCheck,
  onResetChecks,
}) {
  const prep = getPrepForProject(projectId);
  const allItems = prep.sections.flatMap((s) => s.items);
  const doneCount = allItems.filter((it) => !!checkedMap[it.id]).length;
  const totalCount = allItems.length || 1;
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1 text-slate-200 space-y-3 pb-8">
      {/* Header & Progress Bar */}
      <div className="bg-gradient-to-br from-dark-850 to-dark-900 p-3.5 rounded-xl border border-amber-500/40 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xs font-black text-amber-300 flex items-center space-x-1.5">
              <ClipboardList className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{prep.title}</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{prep.subtitle}</p>
          </div>
          <button
            onClick={onResetChecks}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] border border-slate-700 flex items-center space-x-1 shrink-0 transition"
            title="重置勾选状态"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>重置</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 bg-dark-950/90 px-3 py-2 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="font-bold text-slate-300">行前准备完成度（自动保存在本机）</span>
            <span className="font-black text-emerald-400">
              {doneCount} / {allItems.length} 项 ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Red-Line Precautions Banner */}
      {prep.redLines && prep.redLines.length > 0 && (
        <div className="bg-rose-950/30 border border-rose-700/50 rounded-xl p-3 space-y-1.5">
          <div className="text-xs font-black text-rose-300 flex items-center space-x-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>核心防错与安全红线（出发前必读）</span>
          </div>
          <ul className="space-y-1.5 text-[11px] text-rose-100/90 leading-relaxed pt-0.5">
            {prep.redLines.map((line, idx) => (
              <li key={idx} className="flex items-start space-x-1.5">
                <span className="text-rose-400 font-black shrink-0">•</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Categorized Checkable Prep Lists */}
      {prep.sections.map((sec) => (
        <div key={sec.id} className="bg-dark-850 border border-slate-800 rounded-xl p-3">
          <h3 className="text-xs font-bold text-amber-300 mb-2">{sec.title}</h3>
          <div className="space-y-1.5">
            {sec.items.map((item) => {
              const checked = !!checkedMap[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleCheck && onToggleCheck(item.id)}
                  className={`w-full text-left p-2 rounded-lg border flex items-start justify-between gap-2 transition ${
                    checked
                      ? 'bg-emerald-950/25 border-emerald-700/40 text-slate-400'
                      : 'bg-dark-900/80 border-slate-800 hover:border-slate-700 text-slate-100'
                  }`}
                >
                  <div className="flex items-start space-x-2 min-w-0">
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <span className={`text-[11px] leading-relaxed ${checked ? 'line-through opacity-75' : ''}`}>
                      {item.text}
                    </span>
                  </div>
                  {item.tag && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        item.tag.includes('闹钟') || item.tag.includes('保命')
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-slate-800 text-amber-300 border border-slate-700'
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
