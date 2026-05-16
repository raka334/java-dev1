import { useState } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { Income, IncomeSource, CURRENCIES, Currency } from '../types';
import { format } from 'date-fns';
import { Trash2, Edit2, Plus, ArrowUpRight, Search } from 'lucide-react';
import { exportTransactionsCSV, formatCurrency } from '../utils';

const SOURCES = ['Salary', 'Freelancing', 'Business', 'Investment', 'Other'] as const;

export default function IncomePage() {
  const { incomes, addIncome, updateIncome, deleteIncome, primaryCurrency } = useAppContext();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [source, setSource] = useState<string>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState<Currency>(primaryCurrency);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const resetForm = () => {
    setSource('');
    setAmount('');
    setCurrency(primaryCurrency);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setIsRecurring(false);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (income: Income) => {
    setSource(income.source);
    setAmount(income.amount);
    setCurrency(income.currency || primaryCurrency);
    setDate(income.date);
    setDescription(income.description || '');
    setIsRecurring(income.isRecurring || false);
    setEditingId(income.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !amount || !date) return;

    if (editingId) {
      updateIncome(editingId, { source: source as IncomeSource, amount: Number(amount), currency, date, description, isRecurring });
    } else {
      addIncome({ source: source as IncomeSource, amount: Number(amount), currency, date, description, isRecurring });
    }
    resetForm();
  };

  const filtered = incomes
    .filter(i =>
      i.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.description && i.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const hasResults = filtered.length > 0;
  const hasData = incomes.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Income</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Manage your income sources and history.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => exportTransactionsCSV([], incomes)} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
            <ArrowUpRight size={16} />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
              <Plus size={16} />
              <span>Add Income</span>
            </Button>
          )}
        </div>
      </header>

      {isAdding && (
        <Card className="border-[var(--accent-green)]/30 shadow-sm border-t-4 border-t-[var(--accent-green)] animate-fadeSlideUp">
          <div className="flex items-center justify-between mb-4 border-b border-[var(--border-primary)] pb-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">{editingId ? 'Edit Income' : 'New Income'}</h2>
            <Button variant="ghost" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1 px-2 h-auto transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]" onClick={resetForm}>Cancel</Button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Select
              label="Source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              options={SOURCES.map(c => ({ value: c, label: c }))}
              required
            />
            <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
              <Input label="Amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required />
              <Select
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                options={CURRENCIES.map(c => ({ value: c, label: c }))}
                required
              />
              <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="md:col-span-3">
              <Input label="Description (Optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="md:col-span-3 flex items-center gap-3 mt-1">
              <input
                type="checkbox"
                id="isRecurringIncome"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 text-[var(--accent-green)] border-[var(--border-secondary)] rounded focus:ring-[var(--accent-green)] focus:ring-2"
              />
              <label htmlFor="isRecurringIncome" className="text-sm font-medium text-[var(--text-primary)]">Make this a monthly recurring income</label>
            </div>
            <div className="md:col-span-3 mt-2">
              <Button type="submit" className="w-full sm:w-auto bg-[var(--accent-green)] hover:bg-[#049A5C] focus:ring-[var(--accent-green)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">{editingId ? 'Save Changes' : 'Add Income'}</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="flex flex-col p-0 overflow-hidden shadow-sm border-[var(--border-primary)] animate-fadeSlideUp" style={{ animationDelay: '100ms' }}>
        <div className="p-4 border-b border-[var(--border-primary)] flex items-center bg-[var(--bg-elevated)]">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={16} />
            <input
              type="text"
              placeholder="Search income by source or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/30 focus:border-transparent transition-colors placeholder:text-[var(--text-tertiary)]"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-primary)]">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Date</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Source</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-right">Amount</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-primary)]">
              {filtered.map((income, i) => (
                <tr key={income.id} className="hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)] group animate-fadeSlideUp" style={{ animationDelay: `${150 + i * 40}ms` }}>
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] font-mono tabular-nums">
                    {format(new Date(income.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[var(--text-primary)] font-medium">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-primary)] text-[11px] font-semibold uppercase tracking-wider">
                        {income.source}
                      </span>
                      {income.description && <span className="text-[var(--text-secondary)]">{income.description}</span>}
                      {income.isRecurring && <span className="text-[10px] bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Recurs</span>}
                      {income.recurringParentId && <span className="text-[10px] bg-[var(--accent-blue-light)] text-[#0052FF] px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Auto</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-[var(--accent-green)] text-right font-mono tabular-nums">
                    +{formatCurrency(income.amount, income.currency || primaryCurrency)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[var(--duration-fast)] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
                      <button onClick={() => handleEdit(income)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[#0052FF] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Edit ${income.source}`}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => deleteIncome(income.id)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Delete ${income.source}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!hasResults && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-[var(--text-secondary)]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <span className="text-sm font-medium">{hasData ? 'No matching income found.' : 'No income found.'}</span>
                      {!hasData && <span className="text-xs text-[var(--text-tertiary)]">Click Add Income to start tracking.</span>}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
