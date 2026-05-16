import { useState } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { Category, Expense, CURRENCIES, Currency } from '../types';
import { format } from 'date-fns';
import { Trash2, Edit2, Plus, ArrowDownRight, Search } from 'lucide-react';
import { exportTransactionsCSV, formatCurrency } from '../utils';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Other'] as const;

export default function Expenses() {
  const { expenses, addExpense, updateExpense, deleteExpense, primaryCurrency } = useAppContext();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState<Currency>(primaryCurrency);
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCurrency(primaryCurrency);
    setCategory('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setIsRecurring(false);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (expense: Expense) => {
    setTitle(expense.title);
    setAmount(expense.amount);
    setCurrency(expense.currency || primaryCurrency);
    setCategory(expense.category);
    setDate(expense.date);
    setNotes(expense.notes || '');
    setIsRecurring(expense.isRecurring || false);
    setEditingId(expense.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !category || !date) return;

    if (editingId) {
      updateExpense(editingId, { title, amount: Number(amount), currency, category: category as Category, date, notes, isRecurring });
    } else {
      addExpense({ title, amount: Number(amount), currency, category: category as Category, date, notes, isRecurring });
    }
    resetForm();
  };

  const filtered = expenses
    .filter(e =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.notes && e.notes.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const hasResults = filtered.length > 0;
  const hasData = expenses.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Expenses</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Track and manage your daily spending.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => exportTransactionsCSV(expenses, [])} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
            <ArrowDownRight size={16} />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
              <Plus size={16} />
              <span>Add Expense</span>
            </Button>
          )}
        </div>
      </header>

      {isAdding && (
        <Card className="border-[#0052FF]/30 shadow-sm border-t-4 border-t-[#0052FF] animate-fadeSlideUp">
          <div className="flex items-center justify-between mb-4 border-b border-[var(--border-primary)] pb-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">{editingId ? 'Edit Expense' : 'New Expense'}</h2>
            <Button variant="ghost" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1 px-2 h-auto transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]" onClick={resetForm}>Cancel</Button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required />
              <Select
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                options={CURRENCIES.map(c => ({ value: c, label: c }))}
                required
              />
            </div>
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={CATEGORIES.map(c => ({ value: c, label: c }))}
              required
            />
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            <div className="md:col-span-2">
              <Input label="Notes (Optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex items-center gap-3 mt-1">
              <input
                type="checkbox"
                id="isRecurring"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 text-[#0052FF] border-[var(--border-secondary)] rounded focus:ring-[#0052FF] focus:ring-2"
              />
              <label htmlFor="isRecurring" className="text-sm font-medium text-[var(--text-primary)]">Make this a monthly recurring expense</label>
            </div>
            <div className="md:col-span-2 mt-2">
              <Button type="submit" className="w-full sm:w-auto transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">{editingId ? 'Save Changes' : 'Add Expense'}</Button>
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
              placeholder="Search expenses by title or notes..."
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
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Title</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Category</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-right">Amount</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-primary)]">
              {filtered.map((expense, i) => (
                <tr key={expense.id} className="hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)] group animate-fadeSlideUp" style={{ animationDelay: `${150 + i * 40}ms` }}>
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] font-mono tabular-nums">
                    {format(new Date(expense.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[var(--text-primary)] font-medium">
                    <div className="flex items-center gap-2">
                      {expense.title}
                      {expense.isRecurring && <span className="text-[10px] bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Recurs</span>}
                      {expense.recurringParentId && <span className="text-[10px] bg-[var(--accent-blue-light)] text-[#0052FF] px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Auto</span>}
                    </div>
                    {expense.notes && <p className="text-xs text-[var(--text-tertiary)] font-normal mt-0.5">{expense.notes}</p>}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-primary)] text-[11px] font-semibold uppercase tracking-wider">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-[var(--text-primary)] text-right font-mono tabular-nums">
                    {formatCurrency(expense.amount, expense.currency || primaryCurrency)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[var(--duration-fast)] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
                      <button onClick={() => handleEdit(expense)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[#0052FF] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Edit ${expense.title}`}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => deleteExpense(expense.id)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Delete ${expense.title}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!hasResults && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-[var(--text-secondary)]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <span className="text-sm font-medium">{hasData ? 'No matching expenses found.' : 'No expenses found.'}</span>
                      {!hasData && <span className="text-xs text-[var(--text-tertiary)]">Click Add Expense to start tracking.</span>}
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
