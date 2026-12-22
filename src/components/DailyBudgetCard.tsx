'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { Pencil, Check, Flame } from 'lucide-react';

const STORAGE_KEY = 'kashfolio_daily_budget_limit';
const DEFAULT_DAILY_LIMIT = 100000;

function formatRupiah(val: number): string {
  const abs = Math.abs(Math.round(val));
  return (val < 0 ? '-Rp ' : 'Rp ') + abs.toLocaleString('id-ID');
}

export default function DailyBudgetCard() {
  const { transactions } = useFinance();
  const [dailyLimit, setDailyLimit] = useState<number>(DEFAULT_DAILY_LIMIT);
  const [isEditing, setIsEditing] = useState(false);
  const [inputVal, setInputVal] = useState(String(DEFAULT_DAILY_LIMIT));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (saved && saved > 0) {
      setDailyLimit(saved);
      setInputVal(String(saved));
    }
  }, []);

  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const todayExpense = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'expense' && t.date === todayStr)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [transactions, todayStr]);

  const remaining = dailyLimit - todayExpense;
  const usedPct = dailyLimit > 0 ? Math.min(100, Math.round((todayExpense / dailyLimit) * 100)) : 0;
  const isOver = remaining < 0;
  const isWarn = !isOver && usedPct >= 75;

  const saveLimit = () => {
    const parsed = Number(inputVal.replace(/[^0-9]/g, ''));
    if (parsed >= 5000) {
      setDailyLimit(parsed);
      localStorage.setItem(STORAGE_KEY, String(parsed));
    } else {
      setInputVal(String(dailyLimit));
    }
    setIsEditing(false);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Sisa Jatah Hari Ini
            </div>
            <div
              className={`text-lg font-black tracking-tight ${
                isOver
                  ? 'text-rose-600 dark:text-rose-400'
                  : isWarn
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {formatRupiah(remaining)}
            </div>
          </div>
        </div>

        {isEditing ? (
          <div className="flex items-center gap-1">
            <input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-24 px-2 py-1 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 focus:outline-none"
              placeholder="100000"
            />
            <button
              type="button"
              onClick={saveLimit}
              className="p-1.5 rounded-lg bg-emerald-500 text-white"
              title="Simpan target harian"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <span>Target {formatRupiah(dailyLimit)}</span>
            <Pencil className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isOver ? 'bg-rose-500' : isWarn ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${usedPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>Terpakai hari ini: <strong className="text-slate-700 dark:text-slate-200">{formatRupiah(todayExpense)}</strong></span>
        <span>{isOver ? 'Melebihi jatah!' : `${usedPct}% dari jatah`}</span>
      </div>
    </div>
  );
}
