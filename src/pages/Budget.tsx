import { useState, useMemo } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { Category } from '../types';
import { formatCurrency } from '../utils';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Other'] as const;

export default function Budget() {
  const { budgets, expenses, setBudget, primaryCurrency, convertAmount } = useAppContext();

  const currentYearMonth = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentYearMonth);

  const [category, setCategoryForm] = useState<string>('');
  const [amount, setAmountForm] = useState<number | ''>('');

  const monthlyBudgets = useMemo(() => budgets.filter(b => b.month === selectedMonth), [budgets, selectedMonth]);
  const monthlyExpenses = useMemo(() => expenses.filter(e => e.date.startsWith(selectedMonth)), [expenses, selectedMonth]);

  const totalBudget = useMemo(() => monthlyBudgets.reduce((sum, b) => sum + b.amount, 0), [monthlyBudgets]);
  const totalSpent = useMemo(() => monthlyExpenses.reduce((sum, e) => sum + convertAmount(e.amount, e.currency), 0), [monthlyExpenses, convertAmount]);
  const totalRemaining = totalBudget - totalSpent;
  const isTotalOver = totalSpent > totalBudget && totalBudget > 0;

  const getCategorySpent = (cat: Category) => {
    return monthlyExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + convertAmount(e.amount, e.currency), 0);
  };

  const categoryStatus = useMemo(() => {
    return CATEGORIES.map(cat => {
      const budget = monthlyBudgets.find(b => b.category === cat);
      const spent = getCategorySpent(cat);
      const limit = budget ? budget.amount : 0;
      return { cat, limit, spent, isOver: limit > 0 && spent > limit, isUnder: limit > 0 && spent < limit };
    }).filter(status => status.limit > 0 || status.spent > 0);
  }, [monthlyBudgets, monthlyExpenses]);

  const overBudgets = categoryStatus.filter(s => s.isOver);
  const underBudgets = categoryStatus.filter(s => s.isUnder);

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !amount) return;
    setBudget({ category: category as Category, amount: Number(amount), month: selectedMonth });
    setCategoryForm('');
    setAmountForm('');
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Budget Planner</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Set monthly limits and track your progress.</p>
        </div>
        <div>
          <Input
            label="Select Month"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="flex flex-col gap-2 bg-[#0052FF] text-white border-[#0052FF] relative overflow-hidden md:col-span-1 animate-fadeSlideUp">
          <div className="z-10 flex items-center justify-between font-medium text-white/70">
            <span className="text-xs uppercase tracking-wider font-semibold">Total vs Budget</span>
          </div>
          <div className="z-10 mt-1">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight font-mono tabular-nums">{formatCurrency(totalSpent, primaryCurrency)}</span>
              <span className="text-white/70 font-medium">/ {formatCurrency(totalBudget, primaryCurrency)}</span>
            </div>
            <div className="mt-2 text-xs text-white/80 font-medium tracking-wide">
              {totalBudget === 0 ? 'No budget set for this month.' : isTotalOver ? (
                <span className="text-[var(--accent-red)]">Over budget by {formatCurrency(Math.abs(totalRemaining), primaryCurrency)}</span>
              ) : (
                <span className="text-[var(--accent-green)]">{formatCurrency(totalRemaining, primaryCurrency)} remaining</span>
              )}
            </div>
          </div>
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none animate-pulseGlow" />
        </Card>

        <Card className="flex flex-col gap-3 md:col-span-2 animate-fadeSlideUp" style={{ animationDelay: '80ms' }}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Monthly Insights</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full text-sm">
            <div className="bg-[var(--accent-red-light)] rounded-lg p-3 border border-[var(--accent-red)]/20 flex flex-col gap-2">
              <span className="text-xs font-semibold text-[var(--accent-red)] uppercase tracking-wider">Over Budget</span>
              {overBudgets.length > 0 ? (
                <ul className="space-y-1">
                  {overBudgets.map(s => (
                    <li key={s.cat} className="text-sm text-[var(--text-primary)] flex justify-between">
                      <span>{s.cat}</span>
                      <span className="text-[var(--accent-red)] font-medium font-mono tabular-nums">+{formatCurrency(s.spent - s.limit, primaryCurrency)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">No categories over budget. Good job.</p>
              )}
            </div>
            <div className="bg-[var(--accent-green-light)] rounded-lg p-3 border border-[var(--accent-green)]/20 flex flex-col gap-2">
              <span className="text-xs font-semibold text-[var(--accent-green)] uppercase tracking-wider">Under Budget</span>
              {underBudgets.length > 0 ? (
                <ul className="space-y-1">
                  {underBudgets.map(s => (
                    <li key={s.cat} className="text-sm text-[var(--text-primary)] flex justify-between">
                      <span>{s.cat}</span>
                      <span className="text-[var(--accent-green)] font-medium font-mono tabular-nums">-{formatCurrency(s.limit - s.spent, primaryCurrency)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">No categories under budget.</p>
              )}
            </div>
          </div>
        </Card>
      </div>

      <Card className="animate-fadeSlideUp" style={{ animationDelay: '160ms' }}>
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-4 tracking-tight">Set Budget for {new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric'})}</h2>
        <form onSubmit={handleSetBudget} className="flex flex-col sm:flex-row items-end gap-4">
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategoryForm(e.target.value)}
            options={CATEGORIES.map(c => ({ value: c, label: c }))}
            className="flex-1 w-full"
            required
          />
          <Input
            label={`Monthly Limit (${primaryCurrency})`}
            type="number"
            value={amount}
            onChange={(e) => setAmountForm(Number(e.target.value))}
            className="flex-1 w-full"
            required
          />
          <Button type="submit" className="w-full sm:w-auto h-[42px] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">Set/Update Budget</Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat, i) => {
          const budget = monthlyBudgets.find(b => b.category === cat);
          const spent = getCategorySpent(cat);
          const limit = budget ? budget.amount : 0;
          const percentage = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
          const isOver = spent > limit && limit > 0;

          if (!budget && spent === 0) return null;

          return (
            <Card key={cat} className="flex flex-col gap-4 animate-fadeSlideUp hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)]" style={{ animationDelay: `${240 + i * 60}ms` }}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[var(--text-primary)]">{cat}</h3>
                <span className={`text-sm font-bold font-mono tabular-nums ${isOver ? 'text-[var(--accent-red)]' : 'text-[var(--text-secondary)]'}`}>
                  {formatCurrency(spent, primaryCurrency)} <span className="font-medium text-xs opacity-75">/ {limit > 0 ? formatCurrency(limit, primaryCurrency) : 'No limit'}</span>
                </span>
              </div>

              <div className="relative h-2 w-full bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                <div
                  className={`absolute top-0 left-0 h-full rounded-full transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-out)] ${isOver ? 'bg-[var(--accent-red)]' : percentage > 80 ? 'bg-[var(--accent-amber)]' : 'bg-[#0052FF]'}`}
                  style={{ width: `${limit > 0 ? percentage : (spent > 0 ? 100 : 0)}%` }}
                />
              </div>

              {limit > 0 && (
                <div className="text-right text-xs font-semibold text-[var(--text-secondary)]">
                  {isOver ? (
                    <span className="text-[var(--accent-red)]">Over budget by {formatCurrency(spent - limit, primaryCurrency)}</span>
                  ) : (
                    <span>{formatCurrency(limit - spent, primaryCurrency)} remaining</span>
                  )}
                </div>
              )}
            </Card>
          );
        })}
        {monthlyBudgets.length === 0 && monthlyExpenses.length === 0 && (
          <div className="col-span-full py-12 text-center text-sm font-medium text-[var(--text-tertiary)] border border-dashed border-[var(--border-secondary)] rounded-lg animate-fadeSlideUp" style={{ animationDelay: '240ms' }}>
            No budgets set for this month. Set a budget above.
          </div>
        )}
      </div>
    </div>
  );
}
