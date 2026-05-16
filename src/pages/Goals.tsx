import { useState } from 'react';
import { useAppContext } from '../store';
import { Card, Button, Input } from '../components/ui';
import { Goal, CURRENCIES, Currency } from '../types';
import { formatCurrency } from '../utils';
import { Target, Plus, Edit2, Trash2, TrendingUp } from 'lucide-react';
import { Select } from '../components/ui';

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, primaryCurrency, convertAmount } = useAppContext();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState<number | ''>('');
  const [savedAmount, setSavedAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState<Currency>(primaryCurrency);
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState('#0052FF');

  const [addingFundsId, setAddingFundsId] = useState<string | null>(null);
  const [fundsToAdd, setFundsToAdd] = useState<number | ''>('');

  const COLORS = ['#0052FF', '#05B169', '#F0B90B', '#DF5F67', '#EC4899', '#8B5CF6'];

  const resetForm = () => {
    setName('');
    setTargetAmount('');
    setSavedAmount('');
    setCurrency(primaryCurrency);
    setDeadline('');
    setColor('#0052FF');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (goal: Goal) => {
    setName(goal.name);
    setTargetAmount(goal.targetAmount);
    setSavedAmount(goal.savedAmount);
    setCurrency(goal.currency || primaryCurrency);
    setDeadline(goal.deadline || '');
    setColor(goal.color || '#0052FF');
    setEditingId(goal.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;

    if (editingId) {
      updateGoal(editingId, { name, targetAmount: Number(targetAmount), savedAmount: Number(savedAmount) || 0, currency, deadline, color });
    } else {
      addGoal({ name, targetAmount: Number(targetAmount), savedAmount: Number(savedAmount) || 0, currency, deadline, color });
    }
    resetForm();
  };

  const handleAddFunds = (goal: Goal) => {
    if (!fundsToAdd || Number(fundsToAdd) <= 0) return;
    updateGoal(goal.id, { savedAmount: goal.savedAmount + Number(fundsToAdd) });
    setAddingFundsId(null);
    setFundsToAdd('');
  };

  const totalTarget = goals.reduce((sum, g) => sum + convertAmount(g.targetAmount, g.currency || primaryCurrency), 0);
  const totalSaved = goals.reduce((sum, g) => sum + convertAmount(g.savedAmount, g.currency || primaryCurrency), 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Savings Goals</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Set targets and track your progress.</p>
        </div>
        <div className="flex items-center gap-2">
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
              <Plus size={16} />
              <span>Add Goal</span>
            </Button>
          )}
        </div>
      </header>

      {goals.length > 0 && !isAdding && (
        <Card className="bg-[#0052FF] border-[#0052FF] text-white mb-2 overflow-hidden relative animate-fadeSlideUp">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full mix-blend-multiply filter blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2 animate-pulseGlow" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--accent-green)] rounded-full mix-blend-multiply filter blur-3xl opacity-10 translate-y-1/2 -translate-x-1/2 animate-pulseGlow" style={{ animationDelay: '2s' }} />

          <div className="flex flex-col md:flex-row gap-6 items-center justify-between relative z-10 p-2">
            <div>
              <p className="text-white/70 text-sm font-medium mb-1">Overall Savings Progress</p>
              <div className="text-3xl font-bold tracking-tight font-mono tabular-nums">
                {formatCurrency(totalSaved, primaryCurrency)} <span className="text-white/50 text-lg font-normal">/ {formatCurrency(totalTarget, primaryCurrency)}</span>
              </div>
            </div>

            <div className="flex-1 w-full max-w-md">
              <div className="flex justify-between text-xs font-medium mb-2">
                <span className="text-white/70">Progress</span>
                <span className="text-white font-mono tabular-nums">{Math.round(overallProgress)}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-white h-3 rounded-full transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-out)]"
                  style={{ width: `${Math.min(overallProgress, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      {isAdding && (
        <Card className="border-[#0052FF]/30 shadow-sm border-t-4 border-t-[#0052FF] animate-fadeSlideUp">
          <div className="flex items-center justify-between mb-4 border-b border-[var(--border-primary)] pb-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">{editingId ? 'Edit Goal' : 'New Goal'}</h2>
            <Button variant="ghost" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1 px-2 h-auto transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]" onClick={resetForm}>Cancel</Button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input label="Goal Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vacation to Europe" required />
            <div className="grid grid-cols-2 gap-4">
               <Input label="Target Amount" type="number" value={targetAmount} onChange={(e) => setTargetAmount(Number(e.target.value))} required />
               <Select
                  label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  options={CURRENCIES.map(c => ({ value: c, label: c }))}
                  required
                />
            </div>
            <Input label="Already Saved (Optional)" type="number" value={savedAmount} onChange={(e) => setSavedAmount(Number(e.target.value))} />
            <Input label="Target Date (Optional)" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">Theme Color</label>
              <div className="flex gap-3">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-spring)] ${color === c ? 'scale-110 border-[var(--text-primary)]' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="md:col-span-2 mt-2">
              <Button type="submit" className="w-full sm:w-auto transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">{editingId ? 'Save Changes' : 'Add Goal'}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal, i) => {
          const progress = goal.targetAmount > 0 ? Math.min((goal.savedAmount / goal.targetAmount) * 100, 100) : 0;
          const isComplete = progress >= 100;

          return (
            <Card key={goal.id} className="flex flex-col relative overflow-hidden group animate-fadeSlideUp hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)]" style={{ animationDelay: `${200 + i * 80}ms` }}>
              {isComplete && (
                <div className="absolute top-0 right-0 bg-[var(--accent-green)] text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-10">
                  COMPLETED
                </div>
              )}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: goal.color || '#0052FF' }}>
                    <Target size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--text-primary)] leading-tight">{goal.name}</h3>
                    {goal.deadline && (
                      <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">Target: {new Date(goal.deadline).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity duration-[var(--duration-fast)] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
                  <button onClick={() => handleEdit(goal)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[#0052FF] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Edit ${goal.name}`}>
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => deleteGoal(goal.id)} className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] rounded-md hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)]" aria-label={`Delete ${goal.name}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex justify-center mb-6">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="56" fill="transparent" stroke="var(--bg-tertiary)" strokeWidth="12" />
                    <circle
                      cx="64" cy="64" r="56" fill="transparent"
                      stroke={isComplete ? 'var(--accent-green)' : (goal.color || '#0052FF')}
                      strokeWidth="12"
                      strokeDasharray={351.86}
                      strokeDashoffset={351.86 - (351.86 * progress) / 100}
                      strokeLinecap="round"
                      className="transition-[stroke-dashoffset] duration-[var(--duration-slow)] ease-[var(--ease-out)]"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-mono tabular-nums">{Math.round(progress)}%</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-sm mb-6 px-2">
                <div className="text-center">
                  <p className="text-[var(--text-secondary)] font-medium text-xs uppercase tracking-wider mb-1">Saved</p>
                  <p className="font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(goal.savedAmount, goal.currency || primaryCurrency)}</p>
                </div>
                <div className="text-center">
                  <p className="text-[var(--text-secondary)] font-medium text-xs uppercase tracking-wider mb-1">Target</p>
                  <p className="font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(goal.targetAmount, goal.currency || primaryCurrency)}</p>
                </div>
              </div>

              <div className="mt-auto px-1">
                {addingFundsId === goal.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={fundsToAdd}
                      onChange={(e) => setFundsToAdd(Number(e.target.value))}
                      className="h-9 text-sm"
                      autoFocus
                    />
                    <Button onClick={() => handleAddFunds(goal)} className="h-9 px-3 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">Add</Button>
                    <Button variant="ghost" className="h-9 px-2 text-[var(--text-secondary)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]" onClick={() => setAddingFundsId(null)}>Cancel</Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    className="w-full transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]"
                    onClick={() => setAddingFundsId(goal.id)}
                    disabled={isComplete}
                  >
                    <TrendingUp size={16} className="mr-2" />
                    {isComplete ? 'Goal Reached' : 'Add Funds'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {!isAdding && goals.length === 0 && (
        <div className="flex flex-col items-center justify-center text-[var(--text-tertiary)] py-16 bg-[var(--bg-elevated)] rounded-2xl border border-dashed border-[var(--border-secondary)] animate-fadeSlideUp" style={{ animationDelay: '200ms' }}>
          <Target size={48} className="mb-4 text-[var(--border-secondary)]" />
          <p className="text-[var(--text-secondary)] font-medium">No savings goals yet.</p>
          <p className="text-sm mt-1">Set a goal to start saving for something special.</p>
          <Button onClick={() => setIsAdding(true)} className="mt-6 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">Create Your First Goal</Button>
        </div>
      )}
    </div>
  );
}
