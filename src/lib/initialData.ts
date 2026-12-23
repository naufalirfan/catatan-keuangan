import { Account, Category, Transaction } from '@/types/finance';

export const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'acc-cash',
    name: 'Uang Tunai (Dompet)',
    type: 'cash',
    balance: 500000,
    color: '#10B981',
    icon: 'Banknote',
  },
  {
    id: 'acc-bca',
    name: 'Rekening Bank',
    type: 'bank',
    balance: 2500000,
    color: '#0060AF',
    icon: 'Landmark',
  },
  {
    id: 'acc-gopay',
    name: 'E-Wallet / QRIS',
    type: 'ewallet',
    balance: 350000,
    color: '#00AED6',
    icon: 'Smartphone',
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  // Expense (6 kategori inti)
  { id: 'cat-food', name: 'Makan', type: 'expense', icon: 'UtensilsCrossed', color: '#F97316' },
  { id: 'cat-transport', name: 'Transport', type: 'expense', icon: 'Car', color: '#3B82F6' },
  { id: 'cat-groceries', name: 'Belanja', type: 'expense', icon: 'ShoppingBag', color: '#EC4899' },
  { id: 'cat-bills', name: 'Tagihan', type: 'expense', icon: 'Zap', color: '#EAB308' },
  { id: 'cat-entertainment', name: 'Hiburan', type: 'expense', icon: 'Film', color: '#8B5CF6' },
  { id: 'cat-other-exp', name: 'Lainnya', type: 'expense', icon: 'MoreHorizontal', color: '#64748B' },

  // Income (3 kategori inti)
  { id: 'cat-salary', name: 'Gaji', type: 'income', icon: 'BadgeDollarSign', color: '#10B981' },
  { id: 'cat-gift', name: 'Bonus / Hadiah', type: 'income', icon: 'Gift', color: '#F59E0B' },
  { id: 'cat-other-inc', name: 'Pemasukan Lain', type: 'income', icon: 'MoreHorizontal', color: '#64748B' },
];

export const getInitialTransactions = (userId: string = 'demo-user'): Transaction[] => {
  const today = new Date();
  const getOffsetDate = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return [
    {
      id: 'tx-1',
      user_id: userId,
      type: 'income',
      amount: 12500000,
      category: 'Gaji',
      category_icon: 'BadgeDollarSign',
      category_color: '#10B981',
      account_id: 'acc-bca',
      account_name: 'BCA Prioritas',
      date: getOffsetDate(5),
      time: '09:00',
      note: 'Gaji Pokok & Tunjangan Maret',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-2',
      user_id: userId,
      type: 'expense',
      amount: 45000,
      category: 'Makan',
      category_icon: 'UtensilsCrossed',
      category_color: '#F97316',
      account_id: 'acc-gopay',
      account_name: 'GoPay',
      date: getOffsetDate(0),
      time: '12:30',
      note: 'Makan siang Nasi Padang Komplit',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-3',
      user_id: userId,
      type: 'expense',
      amount: 150000,
      category: 'Transport',
      category_icon: 'Car',
      category_color: '#3B82F6',
      account_id: 'acc-mandiri',
      account_name: 'Mandiri Livin',
      date: getOffsetDate(1),
      time: '08:15',
      note: 'Isi BBM Pertamax Full Tank',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-4',
      user_id: userId,
      type: 'expense',
      amount: 385000,
      category: 'Tagihan',
      category_icon: 'Zap',
      category_color: '#EAB308',
      account_id: 'acc-bca',
      account_name: 'BCA Prioritas',
      date: getOffsetDate(3),
      time: '19:40',
      note: 'Tagihan Internet IndiHome',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-5',
      user_id: userId,
      type: 'income',
      amount: 2500000,
      category: 'Bonus / Hadiah',
      category_icon: 'Gift',
      category_color: '#F59E0B',
      account_id: 'acc-bca',
      account_name: 'BCA Prioritas',
      date: getOffsetDate(2),
      time: '15:20',
      note: 'Pembayaran DP Web Development Klien',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-6',
      user_id: userId,
      type: 'transfer',
      amount: 500000,
      category: 'Transfer Saldo',
      category_icon: 'ArrowRightLeft',
      category_color: '#6366F1',
      account_id: 'acc-bca',
      account_name: 'BCA Prioritas',
      to_account_id: 'acc-gopay',
      to_account_name: 'GoPay',
      date: getOffsetDate(2),
      time: '10:00',
      note: 'Top up GoPay mingguan',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tx-split-demo',
      user_id: userId,
      type: 'expense',
      amount: 250000,
      category: '2 kategori',
      category_icon: 'GitFork',
      category_color: '#10B981',
      account_id: 'acc-bca',
      account_name: 'BCA Prioritas',
      date: getOffsetDate(0),
      time: '07:00',
      note: 'Pembayaran utilitas & transport mingguan',
      created_at: new Date().toISOString(),
      splits: [
        {
          category: 'Tagihan',
          category_icon: 'Zap',
          category_color: '#EAB308',
          percentage: 60,
          amount: 150000,
        },
        {
          category: 'Transport',
          category_icon: 'Car',
          category_color: '#3B82F6',
          percentage: 40,
          amount: 100000,
        },
      ],
    },
  ];
};
