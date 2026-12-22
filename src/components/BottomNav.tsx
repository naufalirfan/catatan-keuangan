'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  ReceiptText,
  Plus,
  LayoutGrid,
} from 'lucide-react';

interface BottomNavProps {
  onOpenManualModal?: () => void;
}

export default function BottomNav({ onOpenManualModal }: BottomNavProps) {
  const rawPathname = usePathname() || '/';
  const pathname = rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  const router = useRouter();

  const handleQuickAdd = () => {
    if (onOpenManualModal) {
      onOpenManualModal();
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kashfolio:open-quick-add'));
      if (pathname !== '/') {
        router.push('/?add=1');
      }
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-xl border-t border-slate-200 dark:border-[#222222] safe-area-pb transition-colors">
      <div className="max-w-md md:max-w-xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center min-w-[60px] min-h-[44px] py-1 px-2 rounded-lg transition-all ${
            pathname === '/'
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-400 hover:text-slate-700 dark:text-[#888888] dark:hover:text-white'
          }`}
        >
          <Home className={`w-5 h-5 ${pathname === '/' ? 'scale-110 stroke-[2.5]' : ''}`} />
          <span className="text-[11px] mt-1 tracking-tight">Beranda</span>
        </Link>

        <Link
          href="/transaksi"
          className={`flex flex-col items-center justify-center min-w-[60px] min-h-[44px] py-1 px-2 rounded-lg transition-all ${
            pathname === '/transaksi'
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-400 hover:text-slate-700 dark:text-[#888888] dark:hover:text-white'
          }`}
        >
          <ReceiptText className={`w-5 h-5 ${pathname === '/transaksi' ? 'scale-110 stroke-[2.5]' : ''}`} />
          <span className="text-[11px] mt-1 tracking-tight">Riwayat</span>
        </Link>

        <button
          type="button"
          onClick={handleQuickAdd}
          className="relative -top-4 flex flex-col items-center group focus:outline-none"
          aria-label="Catat Transaksi Baru"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/35 flex items-center justify-center transition-all active:scale-95 border-2 border-white dark:border-[#0f0f0f]">
            <Plus className="w-7 h-7 stroke-[2.6]" />
          </div>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tracking-wider uppercase">
            Catat
          </span>
        </button>

        <Link
          href="/pengaturan"
          className={`flex flex-col items-center justify-center min-w-[60px] min-h-[44px] py-1 px-2 rounded-lg transition-all ${
            pathname === '/pengaturan'
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-400 hover:text-slate-700 dark:text-[#888888] dark:hover:text-white'
          }`}
        >
          <LayoutGrid className={`w-5 h-5 ${pathname === '/pengaturan' ? 'scale-110 stroke-[2.5]' : ''}`} />
          <span className="text-[11px] mt-1 tracking-tight">Lainnya</span>
        </Link>
      </div>
    </nav>
  );
}
