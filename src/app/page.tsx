'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useFinance } from '@/context/FinanceContext';
import CategoryIcon from '@/components/CategoryIcon';
import TransactionModal from '@/components/TransactionModal';
import AutoCatatCard from '@/components/AutoCatatCard';
import DailyBudgetCard from '@/components/DailyBudgetCard';
import { TransactionType } from '@/types/finance';
import {
  Eye,
  EyeOff,
  Plus,
  TrendingDown,
  TrendingUp,
  Trash2,
  ChevronRight,
  Wallet,
  PieChart,
  Users,
} from 'lucide-react';

function formatRupiah(val: number): string {
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

export default function DashboardPage() {
  const {
    user,
    totalBalance,
    totalIncomeMonth,
    totalExpenseMonth,
    transactions,
    deleteTransaction,
  } = useFinance();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('expense');

  const openQuickModal = (type: TransactionType = 'expense') => {
    setModalType(type);
    setModalOpen(true);
  };

  useEffect(() => {
    const onQuickAdd = () => openQuickModal('expense');
    window.addEventListener('kashfolio:open-quick-add', onQuickAdd);
    if (typeof window !== 'undefined' && window.location.search.includes('add=1')) {
      openQuickModal('expense');
      window.history.replaceState({}, '', '/');
    }
    return () => window.removeEventListener('kashfolio:open-quick-add', onQuickAdd);
  }, []);

  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const currentDateFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const todayTransactions = useMemo(
    () => transactions.filter((t) => t.date === todayStr),
    [transactions, todayStr]
  );

  const displayedTransactions = useMemo(
    () => (todayTransactions.length > 0 ? todayTransactions : transactions.slice(0, 8)),
    [todayTransactions, transactions]
  );

  return (
    <div className="max-w-md md:max-w-xl mx-auto px-4 py-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {currentDateFormatted}
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Halo, {user?.name?.split(' ')[0] || 'Kawan'} 👋
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setIsBalanceHidden(!isBalanceHidden)}
          aria-label="Sembunyikan Saldo"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isBalanceHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* 1. Sisa Jatah Harian (Core Focus) */}
      <DailyBudgetCard />

      {/* Ringkasan Saldo & Bulan Ini (Compact) */}
      <div className="rounded-2xl bg-slate-900 dark:bg-black text-white p-4 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Saldo
            </div>
            <div className="text-2xl font-black tracking-tight mt-0.5">
              {isBalanceHidden ? 'Rp ••••••' : formatRupiah(totalBalance)}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openQuickModal('expense')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm active:scale-95 transition"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Catat</span>
            </button>
            <button
              type="button"
              onClick={() => openQuickModal('income')}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold active:scale-95 transition"
              title="Catat Pemasukan"
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <div>
              <div className="text-[10px] text-slate-400">Masuk Bulan Ini</div>
              <div className="font-bold text-emerald-400">
                {isBalanceHidden ? '••••' : formatRupiah(totalIncomeMonth)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-3.5 h-3.5" />
            </span>
            <div>
              <div className="text-[10px] text-slate-400">Keluar Bulan Ini</div>
              <div className="font-bold text-rose-400">
                {isBalanceHidden ? '••••' : formatRupiah(totalExpenseMonth)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Auto-Catat QRIS & Bank (Pembeda Utama) */}
      <AutoCatatCard />

      {/* 3. Daftar Pengeluaran Hari Ini / Terbaru */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {todayTransactions.length > 0 ? 'Transaksi Hari Ini' : 'Transaksi Terbaru'}
          </h2>
          <Link
            href="/transaksi"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-0.5 hover:underline"
          >
            Semua <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {displayedTransactions.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              Belum ada catatan hari ini
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ketuk tombol + di bawah untuk catat jajan dalam 3 detik, atau aktifkan Auto-Catat QRIS di atas.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
            {displayedTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0"
                    style={{ color: tx.category_color || '#64748B' }}
                  >
                    <CategoryIcon
                      name={tx.category_icon || 'MoreHorizontal'}
                      size={18}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {tx.category}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {tx.note || tx.account_name} • {tx.time || tx.date}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-extrabold ${
                      tx.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.type === 'transfer'
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isBalanceHidden
                      ? '••••'
                      : `${tx.type === 'income' ? '+' : tx.type === 'transfer' ? '⇄ ' : '-'}${formatRupiah(tx.amount)}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTransaction(tx.id)}
                    aria-label="Hapus transaksi"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Menu Lainnya (Rekening, Analitik, Hutang - tetap bisa diakses tanpa menuhin layar) */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <Link
          href="/rekening"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-500/40 transition"
        >
          <Wallet className="w-3.5 h-3.5 text-emerald-500" />
          <span>Rekening</span>
        </Link>
        <Link
          href="/analitik"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-500/40 transition"
        >
          <PieChart className="w-3.5 h-3.5 text-sky-500" />
          <span>Analitik</span>
        </Link>
        <Link
          href="/hutang"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-500/40 transition"
        >
          <Users className="w-3.5 h-3.5 text-amber-500" />
          <span>Hutang</span>
        </Link>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
      />
    </div>
  );
}
