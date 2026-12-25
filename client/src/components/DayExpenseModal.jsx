import React, { useState } from 'react';
import { X, Wallet, Plus, Trash2, Check } from 'lucide-react';

export default function DayExpenseModal({
  day,
  dayBudget,
  isEvPlan = true,
  onUpdateField,
  onAddExtraItem,
  onRemoveExtraItem,
  onClose,
}) {
  const [newLabel, setNewLabel] = useState('');
  const [newAmount, setNewAmount] = useState('');

  if (!day || !dayBudget) return null;

  const extras = dayBudget.extraItems || [];
  const extrasSum = extras.reduce((s, it) => s + (Number(it.amount) || 0), 0);
  const dayTotal =
    Math.round(
      ((Number(dayBudget.toll) || 0) +
        (Number(dayBudget.fuel) || 0) +
        (Number(dayBudget.lodging) || 0) +
        (Number(dayBudget.food) || 0) +
        (Number(dayBudget.other) || 0) +
        extrasSum) *
        100
    ) / 100;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAmount) return;
    onAddExtraItem(day.day_number, newLabel.trim(), Number(newAmount) || 0);
    setNewLabel('');
    setNewAmount('');
  };

  const fields = [
    { key: 'toll', label: '路桥费 / 城际车票 (¥)' },
    { key: 'fuel', label: isEvPlan ? '纯电快充电费 (¥)' : '加油 / 包车交通 (¥)' },
    { key: 'lodging', label: '当日酒店住宿 (¥)' },
    { key: 'food', label: '当日餐饮一人食 (¥)' },
    { key: 'other', label: '门票 / 小团 / 机票租车 (¥)' },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-4"
      style={{ backgroundColor: '#020617' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black text-xs">
              D{day.day_number}
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100">
                {day.date_str} · {day.start_city} → {day.end_city}
              </h3>
              <p className="text-[10px] text-slate-400">单日快捷记账（修改实时自动保存，无需跳转 Tab）</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            aria-label="关闭记账弹窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2.5">
            {fields.map((f) => (
              <div
                key={f.key}
                className={f.key === 'other' ? 'col-span-2' : ''}
              >
                <label className="block text-[10px] text-slate-400 mb-1 font-medium">
                  {f.label}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={dayBudget[f.key] ?? 0}
                  onChange={(e) => onUpdateField(day.day_number, f.key, e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-100 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* Extra Expense Items */}
          <div className="pt-2 border-t border-slate-800">
            <div className="text-[11px] font-bold text-slate-300 mb-2">当日临时新增开销（氧气瓶 / 咖啡 / 伴手礼等）</div>

            {extras.length > 0 && (
              <div className="space-y-1.5 mb-2.5">
                {extras.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs"
                  >
                    <span className="text-slate-200">{item.label}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-amber-400">¥{item.amount}</span>
                      <button
                        onClick={() => onRemoveExtraItem(day.day_number, item.id)}
                        className="text-slate-500 hover:text-rose-400 transition"
                        title="删除此项"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAdd} className="flex items-center space-x-1.5">
              <input
                type="text"
                placeholder="项目名称 (如: 喜洲粑粑)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <input
                type="number"
                placeholder="金额"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-lg text-xs font-bold flex items-center space-x-1 shrink-0 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加</span>
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Wallet className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">第 {day.day_number} 天合计：</span>
            <span className="text-base font-black text-amber-400">¥{dayTotal.toLocaleString()}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 shadow-md transition"
          >
            <Check className="w-3.5 h-3.5" />
            <span>完成记账</span>
          </button>
        </div>
      </div>
    </div>
  );
}
