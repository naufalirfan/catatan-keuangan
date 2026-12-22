'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useFinance } from '@/context/FinanceContext';
import CategoryIcon from '@/components/CategoryIcon';
import TransactionModal from '@/components/TransactionModal';
import TransferSaldoModal from '@/components/TransferSaldoModal';
import GoogleDriveModal from '@/components/GoogleDriveModal';
import AutoCatatCard from '@/components/AutoCatatCard';
import DailyBudgetCard from '@/components/DailyBudgetCard';
import { TransactionType } from '@/types/finance';
import { 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  EyeOff, 
  Plus, 
  Camera, 
  ArrowRightLeft, 
  ChevronRight, 
  Wallet, 
  Crown,
  Trash2,
  Users,
  Coins
} from 'lucide-react';
import SavingsGoalModal from '@/components/SavingsGoalModal';
import { SavingsGoal } from '@/types/finance';

export default function DashboardPage() {
  const { 
    user, 
    userPlan,
    setShowPlanModal,
    totalBalance, 
    totalIncomeMonth, 
    totalExpenseMonth, 
    netCashFlowMonth,
    accounts, 
    transactions, 
    categoryExpensesMonth,
    deleteTransaction,
    savingsGoals,
    debts,
  } = useFinance();

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('expense');
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);

  // Filter tag state for Recent Transactions
  const [selectedTxFilter, setSelectedTxFilter] = useState<string>('all');

  // Savings Goal Quick Modal
  const [isSavingsModalOpen, setIsSavingsModalOpen] = useState(false);
  const [savingsModalMode, setSavingsModalMode] = useState<'create_edit' | 'deposit'>('deposit');
  const [selectedGoalForModal, setSelectedGoalForModal] = useState<SavingsGoal | null>(null);

  const openDepositModal = (goal: SavingsGoal) => {
    setSelectedGoalForModal(goal);
    setSavingsModalMode('deposit');
    setIsSavingsModalOpen(true);
  };

  const openManualModal = (type: TransactionType = 'expense') => {
    setModalType(type);
    setModalOpen(true);
  };

  const currentDateFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Calculate Savings Rate for Nordic Circular Ring
  const savingsRate = useMemo(() => {
    if (totalIncomeMonth <= 0) {
      return totalBalance > 0 ? 75 : 0;
    }
    const rate = Math.round(((totalIncomeMonth - totalExpenseMonth) / totalIncomeMonth) * 100);
    return Math.max(0, Math.min(100, rate));
  }, [totalIncomeMonth, totalExpenseMonth, totalBalance]);

  // Filtered transactions
  const filteredRecentTransactions = useMemo(() => {
    let list = transactions;
    if (selectedTxFilter !== 'all') {
      list = list.filter(t => t.category.toLowerCase().includes(selectedTxFilter.toLowerCase()));
    }
    return list.slice(0, 6);
  }, [transactions, selectedTxFilter]);

  const uniqueCategories = useMemo(() => {
    const cats = Array.from(new Set(transactions.map(t => t.category))).slice(0, 4);
    return cats;
  }, [transactions]);

  return (
    <div className="max-w-md md:max-w-xl mx-auto px-4 py-5 space-y-5">
      
      {/* Header: Greeting & Plan Badge */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {currentDateFormatted}
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
            Halo, {user?.name?.split(' ')[0] || 'Kawan'} <span>{'\u{1F44B}'}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Plan Badge */}
          <button
            onClick={() => setShowPlanModal(true)}
            title="Klik untuk info paket Free / Pro"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black shadow-sm transition-all active:scale-95 bg-amber-400 hover:bg-amber-500 text-slate-950"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{userPlan === 'pro' ? 'PRO' : 'FREE'}</span>
          </button>

          <button
            onClick={() => setIsBalanceHidden(!isBalanceHidden)}
            aria-label="Sembunyikan Saldo"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isBalanceHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Sisa Jatah Harian & Auto-Catat QRIS/Bank */}
      <DailyBudgetCard />
      <AutoCatatCard />

      {/* Hero Financial Card (Composio 2x2 Terminal Anchor with Central Blue Voltage Spotlight Glow) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#000000] p-6 text-white border border-[#222222] shadow-[0_0_40px_rgba(0,0,0,0.8)]">
        {/* Central Voltage Blue Spotlight Glow */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_35%,rgba(26,38,255,0.25)_0%,rgba(0,7,205,0.1)_45%,transparent_75%)]" />

        {/* Top Bar: Title & Active Accounts Pill */}
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#888888] tracking-widest uppercase">
              Total Saldo Bersih
            </span>
            <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-1 tabular-nums drop-shadow-[0_0_15px_rgba(26,38,255,0.35)]">
              {isBalanceHidden ? '••••••••' : `Rp ${totalBalance.toLocaleString('id-ID')}`}
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-md bg-[#181818] text-[#a8a8a8] border border-[#262626] text-[10px] font-semibold uppercase tracking-wider">
            {accounts.length} Akun Aktif
          </span>
        </div>

        {/* Middle Section: 2x2 Terminal Mockup Style Metric Grid */}
        <div className="relative z-10 grid grid-cols-12 gap-3 items-center pt-5 pb-1">
          
          {/* Radial Circular Gauge */}
          <div className="col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  className="stroke-[#1a1a1a]"
                  strokeWidth="7"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  className="stroke-[#00d4ff] transition-all duration-1000 ease-out drop-shadow-[0_0_6px_#00d4ff]"
                  strokeWidth="7"
                  strokeDasharray={238.76}
                  strokeDashoffset={238.76 - (238.76 * savingsRate) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute text-center flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-white tabular-nums leading-none">
                  {savingsRate}%
                </span>
                <span className="text-[9px] font-medium text-[#888888] mt-0.5">
                  Tersimpan
                </span>
              </div>
            </div>
          </div>

          {/* Income, Expense, Net Flow Terminal Stack */}
          <div className="col-span-7 space-y-2 pl-3 border-l border-[#222222]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#a8a8a8] text-[11px] font-medium flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#33d17a]" /> Masuk:
              </span>
              <span className="font-bold text-[#33d17a] tabular-nums">
                {isBalanceHidden ? '••••••' : `+Rp ${totalIncomeMonth.toLocaleString('id-ID')}`}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#a8a8a8] text-[11px] font-medium flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-[#ff4d4d]" /> Keluar:
              </span>
              <span className="font-bold text-[#ff4d4d] tabular-nums">
                {isBalanceHidden ? '••••••' : `-Rp ${totalExpenseMonth.toLocaleString('id-ID')}`}
              </span>
            </div>

            <div className="pt-2 border-t border-[#1e1e1e] flex items-center justify-between text-xs">
              <span className="text-[#888888] font-medium text-[11px]">Arus Kas:</span>
              <span className={`font-semibold tabular-nums px-2 py-0.5 rounded-md text-[10px] ${
                netCashFlowMonth >= 0
                  ? 'bg-[#33d17a]/10 text-[#33d17a] border border-[#33d17a]/30'
                  : 'bg-[#ff4d4d]/10 text-[#ff4d4d] border border-[#ff4d4d]/30'
              }`}>
                {netCashFlowMonth >= 0 ? '+' : ''}
                {isBalanceHidden ? '••••••' : `Rp ${netCashFlowMonth.toLocaleString('id-ID')}`}
              </span>
            </div>
          </div>

        </div>

      </div>

      {/* Quick Action Pills Bar - Composio 8px Radius */}
      <div className="grid grid-cols-4 gap-2">
        <Link
          href="/ai-input"
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-[#0007cd] hover:bg-[#0005a3] text-white font-semibold shadow-[0_0_16px_rgba(26,38,255,0.35)] active:scale-95 transition-all text-center"
        >
          <Camera className="w-5 h-5 text-white" />
          <span className="text-[11px]">Scan AI</span>
        </Link>

        <button
          onClick={() => openManualModal('expense')}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] shadow-sm hover:border-[#333333] dark:hover:bg-[#202020] active:scale-95 transition-all text-center group"
        >
          <div className="p-1 rounded-md text-[#00d4ff]">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-medium text-slate-700 dark:text-[#a8a8a8] group-hover:text-white">Catat</span>
        </button>

        <button
          onClick={() => setIsTransferModalOpen(true)}
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] shadow-sm hover:border-[#333333] dark:hover:bg-[#202020] active:scale-95 transition-all text-center group"
        >
          <div className="p-1 rounded-md text-[#1a26ff] dark:text-[#3861fb]">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-medium text-slate-700 dark:text-[#a8a8a8] group-hover:text-white">Transfer</span>
        </button>

        <Link
          href="/hutang"
          className="flex flex-col items-center gap-1 p-3 rounded-lg bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] shadow-sm hover:border-[#333333] dark:hover:bg-[#202020] active:scale-95 transition-all text-center group"
        >
          <div className="p-1 rounded-md text-[#7b3aed]">
            <Users className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-medium text-slate-700 dark:text-[#a8a8a8] group-hover:text-white">Hutang</span>
        </Link>
      </div>

      {/* Modular Technical Account Cards Carousel */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-[#00d4ff]" />
            Rekening & Dompet
          </h2>
          <Link
            href="/rekening"
            className="text-xs font-semibold text-[#1a26ff] dark:text-[#3861fb] hover:underline flex items-center gap-1"
          >
            Kelola ({accounts.length}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
          {accounts.map((acc, idx) => {
            return (
              <Link
                key={acc.id}
                href="/rekening"
                className="min-w-[185px] snap-start p-4 rounded-xl border border-slate-200 dark:border-[#222222] bg-white dark:bg-[#181818] hover:border-[#333333] dark:hover:bg-[#1f1f1f] shadow-sm flex flex-col justify-between transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <span 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm"
                    style={{ backgroundColor: acc.color }}
                  >
                    <CategoryIcon name={acc.icon} className="w-4 h-4" />
                  </span>
                  <span className="text-[9px] font-semibold uppercase px-2 py-0.5 rounded-md bg-[#f1f5f9] dark:bg-[#222222] text-slate-700 dark:text-[#a8a8a8] border border-slate-200 dark:border-[#333333]">
                    {idx === 0 ? 'PRIMARY' : acc.type}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-[#a8a8a8] truncate">
                    {acc.name}
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-1 tabular-nums tracking-tight">
                    {isBalanceHidden ? '••••••' : `Rp ${acc.balance.toLocaleString('id-ID')}`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Catatan Hutang Widget */}
      {debts && debts.length > 0 && (
        <div className="p-5 rounded-xl bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#7b3aed]" />
                Catatan Hutang & Piutang
              </h2>
              <p className="text-[10px] text-slate-400 dark:text-[#888888]">
                {debts.filter(d => d.status === 'unpaid').length} transaksi belum lunas
              </p>
            </div>
            <Link href="/hutang" className="text-xs font-semibold text-[#1a26ff] dark:text-[#3861fb] flex items-center gap-0.5">
              Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {debts.filter(d => d.status === 'unpaid').slice(0, 2).map((debt) => (
              <Link
                key={debt.id}
                href="/hutang"
                className="p-3 rounded-lg bg-slate-50 dark:bg-[#222222] border border-slate-200/80 dark:border-[#2d2d2d] hover:border-[#333333] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {debt.person_name}
                  </span>
                  <span className={`text-[10px] font-bold ${
                    debt.type === 'receivable' ? 'text-[#33d17a]' : 'text-[#ff4d4d]'
                  }`}>
                    {debt.type === 'receivable' ? 'Piutang' : 'Hutang'}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  Rp {(debt.total_amount - (debt.paid_amount || 0)).toLocaleString('id-ID')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Target Tabungan Preview Widget */}
      {savingsGoals.length > 0 && (
        <div className="p-5 rounded-xl bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Target Tabungan
              </h2>
            </div>
            <Link href="/analitik" className="text-xs font-semibold text-[#1a26ff] dark:text-[#3861fb] flex items-center">
              Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {savingsGoals.slice(0, 2).map((goal) => {
              const pct = goal.target_amount > 0 ? Math.round((goal.current_amount / goal.target_amount) * 100) : 0;
              return (
                <div key={goal.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#222222] border border-slate-200/80 dark:border-[#2d2d2d] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-white">
                      {goal.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => openDepositModal(goal)}
                      className="px-3 py-1 rounded-md bg-[#0007cd] hover:bg-[#0005a3] text-white text-[10px] font-semibold transition-colors flex items-center gap-1 shadow-sm"
                    >
                      + Nabung
                    </button>
                  </div>
                  <div className="flex justify-between text-[11px] tabular-nums font-medium">
                    <span className="text-slate-500 dark:text-[#888888]">
                      Rp {goal.current_amount.toLocaleString('id-ID')} / Rp {goal.target_amount.toLocaleString('id-ID')}
                    </span>
                    <span className="font-bold text-[#00d4ff]">
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-[#181818] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, pct)}%`, backgroundColor: goal.color || '#1a26ff' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Transactions List with Composio Filter Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Transaksi Terkini
          </h2>
          <Link href="/transaksi" className="text-xs font-semibold text-[#1a26ff] dark:text-[#3861fb] flex items-center">
            Semua ({transactions.length}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Category Pills Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedTxFilter('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              selectedTxFilter === 'all'
                ? 'bg-[#0007cd] text-white shadow-[0_0_12px_rgba(26,38,255,0.35)] border border-[#1a26ff]/50'
                : 'bg-slate-100 dark:bg-[#181818] text-slate-600 dark:text-[#a8a8a8] border border-slate-200 dark:border-[#222222]'
            }`}
          >
            Semua
          </button>
          {uniqueCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedTxFilter(cat)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                selectedTxFilter === cat
                  ? 'bg-[#0007cd] text-white shadow-[0_0_12px_rgba(26,38,255,0.35)] border border-[#1a26ff]/50'
                  : 'bg-slate-100 dark:bg-[#181818] text-slate-600 dark:text-[#a8a8a8] border border-slate-200 dark:border-[#222222]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredRecentTransactions.length === 0 ? (
          <div className="p-8 rounded-xl bg-white dark:bg-[#181818] border border-slate-200 dark:border-[#222222] text-center space-y-3">
            <p className="text-xs text-slate-400 dark:text-[#888888]">Belum ada transaksi pada kategori ini.</p>
            <button
              onClick={() => openManualModal('expense')}
              className="px-4 py-2 rounded-md bg-[#0007cd] hover:bg-[#0005a3] text-white font-medium text-xs transition-colors shadow-[0_0_12px_rgba(26,38,255,0.3)]"
            >
              Mulai Catat Transaksi
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredRecentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="p-3 rounded-xl bg-white dark:bg-[#181818] border border-slate-200/80 dark:border-[#222222] shadow-sm flex items-center justify-between group hover:border-[#333333] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: tx.category_color || '#0007cd' }}
                  >
                    <CategoryIcon name={tx.category_icon || 'Wallet'} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {tx.note || tx.category}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-[#888888] flex items-center gap-1.5 mt-0.5">
                      <span className="font-medium text-slate-500 dark:text-[#a8a8a8]">{tx.account_name}</span>
                      <span>•</span>
                      <span>{tx.date}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className={`text-xs font-bold block tabular-nums ${
                      tx.type === 'expense'
                        ? 'text-[#ff4d4d]'
                        : tx.type === 'income'
                        ? 'text-[#33d17a]'
                        : 'text-[#00d4ff]'
                    }`}>
                      {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''}
                      Rp {tx.amount.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[9px] uppercase font-semibold text-slate-400 dark:text-[#888888]">
                      {tx.category}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm('Hapus transaksi ini?')) {
                        deleteTransaction(tx.id);
                      }
                    }}
                    title="Hapus"
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-[#ff4d4d] transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
      />
      <TransferSaldoModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
      />
      <GoogleDriveModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
      />
      <SavingsGoalModal
        isOpen={isSavingsModalOpen}
        onClose={() => {
          setIsSavingsModalOpen(false);
          setSelectedGoalForModal(null);
        }}
        goalToEdit={selectedGoalForModal}
        mode={savingsModalMode}
      />
    </div>
  );
}