'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useFinance } from '@/context/FinanceContext';
import { BellRing, Check, ShieldCheck, Sparkles, X } from 'lucide-react';

interface PendingAutoTx {
  id: string;
  amount: number;
  type: 'expense' | 'income';
  category: string;
  source: string;
  note: string;
  date: string;
  time: string;
  timestamp: number;
}

interface KashFolioNativeBridge {
  isAutoCatatEnabled: () => boolean;
  openAutoCatatSettings: () => void;
  getPendingTransactions: () => string;
  clearPendingTransactions: () => void;
  removePendingTransaction: (id: string) => void;
}

declare global {
  interface Window {
    KashFolioNative?: KashFolioNativeBridge;
  }
}

function formatRupiah(val: number): string {
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

export default function AutoCatatCard() {
  const { accounts, addTransaction } = useFinance();
  const [hasNative, setHasNative] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState<PendingAutoTx[]>([]);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const syncFromNative = useCallback(() => {
    if (typeof window === 'undefined' || !window.KashFolioNative) {
      setHasNative(false);
      return;
    }
    setHasNative(true);
    try {
      const isOn = window.KashFolioNative.isAutoCatatEnabled();
      setEnabled(isOn);
      const raw = window.KashFolioNative.getPendingTransactions();
      const parsed = JSON.parse(raw || '[]');
      if (Array.isArray(parsed)) {
        setPending(parsed);
      }
    } catch {
      // Ignore bridge parse errors
    }
  }, []);

  useEffect(() => {
    syncFromNative();
    const onVis = () => {
      if (document.visibilityState === 'visible') syncFromNative();
    };
    window.addEventListener('focus', syncFromNative);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('focus', syncFromNative);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [syncFromNative]);

  const resolveAccount = (source: string) => {
    const matched = accounts.find((a) =>
      a.name.toLowerCase().includes(source.toLowerCase()) ||
      source.toLowerCase().includes(a.name.toLowerCase())
    );
    return matched || accounts[0] || { id: 'cash', name: source || 'Tunai' };
  };

  const handleSaveOne = async (item: PendingAutoTx) => {
    const acc = resolveAccount(item.source);
    await addTransaction({
      type: item.type,
      amount: item.amount,
      category: item.category,
      account_id: acc.id,
      account_name: acc.name,
      date: item.date,
      time: item.time,
      note: `[Auto ${item.source}] ${item.note}`,
    });
    window.KashFolioNative?.removePendingTransaction(item.id);
    setPending((prev) => prev.filter((p) => p.id !== item.id));
    setStatusMsg(`Tercatat: ${formatRupiah(item.amount)} (${item.source})`);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleDismissOne = (id: string) => {
    window.KashFolioNative?.removePendingTransaction(id);
    setPending((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveAll = async () => {
    if (pending.length === 0 || savingAll) return;
    setSavingAll(true);
    let savedCount = 0;
    try {
      for (const item of pending) {
        const acc = resolveAccount(item.source);
        await addTransaction({
          type: item.type,
          amount: item.amount,
          category: item.category,
          account_id: acc.id,
          account_name: acc.name,
          date: item.date,
          time: item.time,
          note: `[Auto ${item.source}] ${item.note}`,
        });
        window.KashFolioNative?.removePendingTransaction(item.id);
        setPending((prev) => prev.filter((p) => p.id !== item.id));
        savedCount++;
      }
      if (savedCount > 0) {
        setStatusMsg(`${savedCount} transaksi otomatis berhasil dicatat!`);
        setTimeout(() => setStatusMsg(null), 3500);
      }
    } catch (err) {
      if (savedCount > 0) {
        setStatusMsg(`${savedCount} transaksi dicatat, sisanya belum disimpan.`);
        setTimeout(() => setStatusMsg(null), 3500);
      } else if (err instanceof Error) {
        setStatusMsg(err.message);
        setTimeout(() => setStatusMsg(null), 3500);
      }
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-emerald-500/12 via-teal-500/8 to-slate-900/5 dark:from-emerald-500/15 dark:via-teal-500/10 dark:to-slate-900 border border-emerald-500/25 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Auto-Catat QRIS &amp; Bank
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    enabled
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {hasNative ? (enabled ? 'Aktif • Lokal' : 'Belum Aktif') : 'Khusus Android'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                Catat otomatis notifikasi GoPay, DANA, OVO, ShopeePay, BCA, BRI, Mandiri &amp; SeaBank tanpa ketik manual.
              </p>
            </div>
          </div>

          {hasNative && !enabled && (
            <button
              type="button"
              onClick={() => setShowDisclosure(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shrink-0 shadow-sm active:scale-95 transition"
            >
              Aktifkan
            </button>
          )}
        </div>

        {statusMsg && (
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-3 py-2 rounded-xl flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {pending.length > 0 && (
          <div className="space-y-2 pt-1 border-t border-emerald-500/15">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {pending.length} Transaksi Terdeteksi
              </span>
              <button
                type="button"
                disabled={savingAll}
                onClick={handleSaveAll}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold disabled:opacity-50 transition"
              >
                {savingAll ? 'Menyimpan...' : 'Catat Semua'}
              </button>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {pending.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 bg-white/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 rounded-xl px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.source} • {item.category}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.note}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-extrabold ${
                        item.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'}
                      {formatRupiah(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSaveOne(item)}
                      title="Simpan transaksi"
                      className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDismissOne(item.id)}
                      title="Abaikan"
                      className="p-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-500 hover:text-rose-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showDisclosure && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Izin Akses Notifikasi
                </h3>
                <p className="text-xs text-slate-500">100% Lokal di Perangkat Anda</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              KashFolio memerlukan izin <strong>Akses Notifikasi</strong> semata-mata untuk membaca notifikasi transaksi masuk dari aplikasi bank &amp; e-wallet (GoPay, DANA, OVO, ShopeePay, BCA, BRI, Mandiri, SeaBank) agar pengeluaran langsung tercatat otomatis.
              <br />
              <br />
              Seluruh proses pembacaan berjalan <strong>100% lokal di HP Anda</strong> dan tidak mengirim isi notifikasi ke server mana pun.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDisclosure(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDisclosure(false);
                  window.KashFolioNative?.openAutoCatatSettings();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
              >
                Setuju &amp; Buka Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
