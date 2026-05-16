import { useState } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input, Select } from '../components/ui';
import { Income, IncomeSource, CURRENCIES, Currency } from '../types';
import { format } from 'date-fns';
import { Trash2, Edit2, Plus, Download, Search } from 'lucide-react';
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
  const [searchTerm, setSearchTerm] = useState('');

  const resetForm = () => {
    setSource('');
    setAmount('');
    setCurrency(primaryCurrency);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (income: Income) => {
    setSource(income.source);
    setAmount(income.amount);
    setCurrency(income.currency || primaryCurrency);
    setDate(income.date);
    setDescription(income.description || '');
    setEditingId(income.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !amount || !date) return;
    
    if (editingId) {
      updateIncome(editingId, { source: source as IncomeSource, amount: Number(amount), currency, date, description });
    } else {
      addIncome({ source: source as IncomeSource, amount: Number(amount), currency, date, description });
    }
    resetForm();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Income</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage your income sources and history.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => exportTransactionsCSV([], incomes)} className="flex items-center justify-center gap-2">
            <Download size={16} />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white focus:ring-slate-900 shadow-sm gap-2">
              <Plus size={16} />
              <span>Add Income</span>
            </Button>
          )}
        </div>
      </header>

      {isAdding && (
        <Card className="border-emerald-100 shadow-sm border-t-4 border-t-emerald-600">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">{editingId ? 'Edit Income' : 'New Income'}</h2>
            <Button variant="ghost" className="text-slate-500 hover:text-slate-900 py-1 px-2 h-auto" onClick={resetForm}>Cancel</Button>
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
                className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-600 focus:ring-2"
              />
              <label htmlFor="isRecurringIncome" className="text-sm font-medium text-slate-700">Make this a monthly recurring income</label>
            </div>
            <div className="md:col-span-3 mt-2">
              <Button type="submit" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500">{editingId ? 'Save Changes' : 'Add Income'}</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="flex flex-col p-0 overflow-hidden shadow-sm border-slate-200/60">
        <div className="p-4 border-b border-slate-100 flex items-center bg-white">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search income by source or description..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 transition-colors shadow-sm placeholder:text-slate-400"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Source</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Amount</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {incomes
                .filter(i => 
                  i.source.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  (i.description && i.description.toLowerCase().includes(searchTerm.toLowerCase()))
                )
                .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map(income => (
                <tr key={income.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-slate-600">
                    {format(new Date(income.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-900 font-medium flex items-center gap-2">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold uppercase tracking-wider">
                      {income.source}
                    </span>
                    <span className="text-slate-600">{income.description}</span>
                    {income.isRecurring && <span className="text-[10px] bg-slate-800 text-white px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Recurs</span>}
                    {income.recurringParentId && <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono uppercase tracking-widest shrink-0">Auto</span>}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-emerald-600 text-right">
                    +{formatCurrency(income.amount, income.currency || primaryCurrency)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(income)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-slate-100 transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => deleteIncome(income.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {incomes.filter(i => 
                  i.source.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  (i.description && i.description.toLowerCase().includes(searchTerm.toLowerCase()))
                ).length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-500">
                     <div className="flex flex-col items-center justify-center gap-2">
                       <span className="text-sm font-medium">No income found.</span>
                       {!searchTerm && <span className="text-xs text-slate-400">Click Add Income to start tracking.</span>}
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
