import React, { useState } from 'react';
import { X, Copy, Check, Printer, FileText } from 'lucide-react';
import { getPrepForProject } from '../data/prepData';

export default function ExportModal({
  isOpen,
  onClose,
  plan,
  currentPlan,
  days = [],
  pois = [],
  stats = {},
  dailyBudgets = [],
}) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const activePlan = plan || currentPlan || {};
  const projectId = activePlan.project_id || 'proj-sichuan';
  const prep = getPrepForProject(projectId);

  const totalBudgetSum =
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
      : activePlan.est_total_budget || 0;

  const markdownText = `# ${activePlan.name || '智能随身路书'}
> 所属项目：${activePlan.project_name || ''} | 子方案：${activePlan.sub_name || ''}
> 行程周期：${activePlan.date_range || ''} (${stats.daysCount || days.length}天) | 总里程：${(stats.totalDistanceKm || 0).toLocaleString()} km
> 交通方式：${activePlan.transport_mode || ''} | 预算总计：¥${totalBudgetSum}

---

## 一、行前核心防错红线与准备清单

### 🚨 核心防错与安检红线
${(prep.redLines || []).map((r, i) => `${i + 1}. ${r}`).join('\n')}

### 📋 行前物资与预约清单
${(prep.sections || [])
  .map(
    (s) =>
      `#### ${s.title}\n${s.items.map((it) => `- [ ] ${it.text} (${it.tag || ''})`).join('\n')}`
  )
  .join('\n\n')}

---

## 二、逐日行程排期（含当日乘车/景区准备、实时天气与费用）

${days
  .map((d) => {
    const b = (dailyBudgets || []).find((item) => item.day_number === d.day_number);
    const extras = b?.extraItems || [];
    const extrasSum = extras.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const daySum = b
      ? Math.round(
          ((Number(b.toll) || 0) +
            (Number(b.fuel) || 0) +
            (Number(b.lodging) || 0) +
            (Number(b.food) || 0) +
            (Number(b.other) || 0) +
            extrasSum) *
            100
        ) / 100
      : 0;
    const dPreps = prep.dailyPrep?.[d.day_number] || [];

    return `### 【D${d.day_number} · ${d.date_str}】${d.start_city} → ${d.end_city} (${d.distance_km}km)
- **当日主题**：${d.title}
- **每日天气**：${d.start_weather || ''} (${d.start_temp || ''}) ➔ ${d.end_weather || ''} (${d.end_temp || ''}) | ${d.weather_tips || ''}
- **交通/车次**：${d.highway_codes || ''}
- **当晚住宿**：${d.lodging_city || ''}
- **当日费用**：¥${daySum} ${b ? `(交通¥${b.toll} | 住宿¥${b.lodging} | 餐食¥${b.food} | 门票/机票¥${b.other})` : ''}
${
  dPreps.length > 0
    ? `- **🎒 今日乘车与游览准备**：\n${dPreps.map((p) => `  - [ ] ${p.text}`).join('\n')}`
    : ''
}
- **上午安排**：${d.morning_plan}
- **下午安排**：${d.afternoon_plan}
- **晚间安排**：${d.evening_plan}
- **注意事项**：${d.driving_tips}
`;
  })
  .join('\n')}

---

## 三、沿线交通枢纽、已订酒店、景点与美食坐标

${pois
  .map(
    (p) => `- **[D${p.day_number} · ${p.city}] ${p.name}** (${p.tag || ''})
  - 要点：${p.must_try || ''} | 费用/时间：${p.ticket_info || ''} (${p.open_hours || ''})
  - 地址：${p.address}
  - 贴士：${p.tips}`
  )
  .join('\n')}
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(markdownText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="w-full max-w-3xl bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] mx-4">
      <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-100">
            导出完整随身路书（含行前准备清单 & 逐日乘车注意事项）
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto bg-slate-950/60">
        <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
          {markdownText}
        </pre>
      </div>

      <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-end space-x-2">
        <button
          onClick={copyToClipboard}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-bold border border-slate-700 flex items-center space-x-1.5 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
          <span>{copied ? '已复制完整 Markdown 路书' : '复制 Markdown 到手机备忘录'}</span>
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-md transition"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>打印 / 存为 PDF</span>
        </button>
      </div>
    </div>
  );
}
