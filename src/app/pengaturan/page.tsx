'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useFinance } from '@/context/FinanceContext';
import CategoryManager from '@/components/CategoryManager';
import {
  Wallet,
  PieChart,
  Handshake,
  BellRing,
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  ShieldCheck,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  Tag,
  CheckCircle2,
  Settings,
} from 'lucide-react';

export default function PengaturanPage() {
  const {
    exportToJson,
    exportToCsv,
    exportToExcel,
    importFromJson,
    resetToDefault,
  } = useFinance();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showCategories, setShowCategories] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isAndroidApp, setIsAndroidApp] = useState(false);
  const [isNotifGranted, setIsNotifGranted] = useState(false);

  useEffect(() => {
    const checkNative = () => {
      if (typeof window !== 'undefined' && window.KashFolioNative) {
        setIsAndroidApp(true);
        try {
          setIsNotifGranted(Boolean(window.KashFolioNative.isAutoCatatEnabled()));
        } catch {
          setIsNotifGranted(false);
        }
      }
    };
    checkNative();
    window.addEventListener('focus', checkNative);
    return () => window.removeEventListener('focus', checkNative);
  }, []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importFromJson(text);
      flash('Backup berhasil dipulihkan!');
    } catch {
      flash('File backup tidak valid. Pastikan file berformat JSON KashFolio.');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    const ok = window.confirm(
      'Reset semua data ke kondisi awal? Sebaiknya lakukan Backup JSON terlebih dahulu.'
    );
    if (!ok) return;
    resetToDefault();
    flash('Data berhasil direset ke kondisi awal.');
  };

  return (
    <div className="space-y-5 pb-24 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Menu &amp; Pengaturan
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            100% Gratis &bull; Tanpa Iklan &bull; Tersimpan Lokal di HP
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 1. Menu Fitur Lengkap */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Fitur Keuangan
          </h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <Link
            href="/rekening"
            className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Dompet &amp; Rekening</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Atur saldo tunai, bank, dan e-wallet</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            href="/analitik"
            className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Ringkasan &amp; Grafik</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Lihat porsi pengeluaran &amp; anggaran bulanan</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            href="/hutang"
            className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Handshake className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Catatan Hutang &amp; Piutang</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Pantau pinjaman dan tagihan ke teman</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </section>

      {/* 2. Auto-Catat QRIS & Bank */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Auto-Catat QRIS &amp; m-Banking
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                Baca notifikasi transaksi GoPay, DANA, OVO, ShopeePay, BCA, BRI, Mandiri, BNI, dan SeaBank secara 100% lokal di HP Anda.
              </p>
            </div>
          </div>
          {isAndroidApp && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                isNotifGranted
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-amber-500/15 text-amber-500'
              }`}
            >
              {isNotifGranted ? 'Aktif' : 'Belum Aktif'}
            </span>
          )}
        </div>
        {isAndroidApp && (
          <button
            type="button"
            onClick={() => window.KashFolioNative?.openAutoCatatSettings()}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
          >
            {isNotifGranted ? 'Kelola Izin Akses Notifikasi' : 'Aktifkan Izin Akses Notifikasi'}
          </button>
        )}
      </section>

      {/* 3. Kelola Kategori (Collapsible) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCategories((prev) => !prev)}
          className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Kelola Kategori</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Tambah atau ubah 6 kategori inti</p>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              showCategories ? 'rotate-180' : ''
            }`}
          />
        </button>
        {showCategories && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800">
            <CategoryManager />
          </div>
        )}
      </section>

      {/* 4. Backup & Export Lokal */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Backup &amp; Export Data Lokal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Simpan salinan data Anda ke memori HP atau ekspor ke Excel/CSV kapan saja.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportToJson();
              flash('Backup JSON berhasil diunduh.');
            }}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            Backup JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
          >
            <Upload className="w-4 h-4 text-blue-500" />
            Pulihkan JSON
          </button>

          <button
            type="button"
            onClick={() => {
              exportToExcel();
              flash('File Excel berhasil diekspor.');
            }}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export Excel
          </button>

          <button
            type="button"
            onClick={() => {
              exportToCsv();
              flash('File CSV berhasil diekspor.');
            }}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Reset Data ke Kondisi Awal
          </button>
        </div>
      </section>

      {/* 5. Tentang & Masukan */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              KashFolio v2.2.0
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              100% Gratis, bebas iklan, dan semua data tersimpan privat di HP Anda.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="mailto:naufalfaster@gmail.com?subject=Kritik%20%26%20Saran%20KashFolio"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Kirim Kritik &amp; Saran
          </a>
          <Link
            href="/privacy-policy"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </section>
    </div>
  );
}
