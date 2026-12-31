export const fmtMoney = (n: number, symbol = '₹') => `${symbol}${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
export const TX_TYPES = ['income', 'expense', 'debit', 'credit', 'transfer', 'savings'] as const;
export const TYPE_META: Record<string, { label: string; color: string; sign: string }> = {
  income: { label: 'Income', color: '#16a34a', sign: '+' },
  credit: { label: 'Credit', color: '#0891b2', sign: '+' },
  expense: { label: 'Expense', color: '#dc2626', sign: '-' },
  debit: { label: 'Debit', color: '#ea580c', sign: '-' },
  transfer: { label: 'Transfer', color: '#2563eb', sign: '±' },
  savings: { label: 'Savings', color: '#7c3aed', sign: '-' },
};
export const rangeLabel = (r: string) => ({ today: 'Today', week: 'This Week', month: 'This Month', last_month: 'Last Month', year: 'This Year', custom: 'Custom', all: 'All Time' } as any)[r] || r;
export function toInputDate(d = new Date()) { return d.toISOString().slice(0, 10); }
