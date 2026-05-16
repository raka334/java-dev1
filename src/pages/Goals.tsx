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
  const [color, setColor] = useState('#6366f1'); // Default indigo-500

  // Quick Add Funds State
  const [addingFundsId, setAddingFundsId] = useState<string | null>(null);
  const [fundsToAdd, setFundsToAdd] = useState<number | ''>('');

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];

  const resetForm = () => {
    setName('');
    setTargetAmount('');
    setSavedAmount('');
    setCurrency(primaryCurrency);
    setDeadline('');
    setColor('#6366f1');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (goal: Goal) => {
    setName(goal.name);
    setTargetAmount(goal.targetAmount);
    setSavedAmount(goal.savedAmount);
    setCurrency(goal.currency || primaryCurrency);
    setDeadline(goal.deadline || '');
    setColor(goal.color || '#6366f1');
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
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Savings Goals</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Set targets and track your progress.</p>
        </div>
        <div className="flex items-center gap-2">
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center justify-center gap-2">
              <Plus size={16} />
              <span>Add Goal</span>
            </Button>
          )}
        </div>
      </header>

      {goals.length > 0 && !isAdding && (
        <Card className="bg-slate-900 border-slate-800 text-white mb-2 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between relative z-10 p-2">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-1">Overall Savings Progress</p>
              <div className="text-3xl font-bold tracking-tight">
                {formatCurrency(totalSaved, primaryCurrency)} <span className="text-slate-500 text-lg font-normal">/ {formatCurrency(totalTarget, primaryCurrency)}</span>
              </div>
            </div>
            
            <div className="flex-1 w-full max-w-md">
              <div className="flex justify-between text-xs font-medium mb-2">
                <span className="text-slate-300">Progress</span>
                <span className="text-white">{Math.round(overallProgress)}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
                <div 
                  className="bg-indigo-500 h-3 rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${Math.min(overallProgress, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {isAdding && (
        <Card className="border-indigo-100 shadow-sm border-t-4 border-t-indigo-600">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">{editingId ? 'Edit Goal' : 'New Goal'}</h2>
            <Button variant="ghost" className="text-slate-500 hover:text-slate-900 py-1 px-2 h-auto" onClick={resetForm}>Cancel</Button>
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
              <label className="block text-sm font-semibold text-slate-700 mb-2">Theme Color</label>
              <div className="flex gap-3">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${color === c ? 'scale-110 border-slate-900 shadow-sm' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="md:col-span-2 mt-2">
              <Button type="submit" className="w-full sm:w-auto">{editingId ? 'Save Changes' : 'Add Goal'}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map(goal => {
          const progress = goal.targetAmount > 0 ? Math.min((goal.savedAmount / goal.targetAmount) * 100, 100) : 0;
          const isComplete = progress >= 100;

          return (
            <Card key={goal.id} className="flex flex-col relative overflow-hidden group">
              {isComplete && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-10">
                  COMPLETED
                </div>
              )}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: goal.color || '#6366f1' }}>
                    <Target size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight">{goal.name}</h3>
                    {goal.deadline && (
                      <p className="text-xs text-slate-500 font-medium mt-1">Target: {new Date(goal.deadline).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(goal)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => deleteGoal(goal.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex justify-center mb-6">
                {/* Circular Progress */}
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="56" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                    <circle 
                      cx="64" cy="64" r="56" fill="transparent" 
                      stroke={isComplete ? '#10b981' : (goal.color || '#6366f1')} 
                      strokeWidth="12" 
                      strokeDasharray={351.86} 
                      strokeDashoffset={351.86 - (351.86 * progress) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-bold tracking-tight text-slate-900">{Math.round(progress)}%</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-sm mb-6 px-2">
                <div className="text-center">
                  <p className="text-slate-500 font-medium text-xs uppercase tracking-wider mb-1">Saved</p>
                  <p className="font-bold text-slate-900">{formatCurrency(goal.savedAmount, goal.currency || primaryCurrency)}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-500 font-medium text-xs uppercase tracking-wider mb-1">Target</p>
                  <p className="font-bold text-slate-900">{formatCurrency(goal.targetAmount, goal.currency || primaryCurrency)}</p>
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
                    <Button onClick={() => handleAddFunds(goal)} className="h-9 px-3 bg-slate-900 hover:bg-slate-800 text-white">Add</Button>
                    <Button variant="ghost" className="h-9 px-2 text-slate-500" onClick={() => setAddingFundsId(null)}>Cancel</Button>
                  </div>
                ) : (
                  <Button 
                    variant="secondary" 
                    className="w-full bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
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
         <div className="flex flex-col items-center justify-center text-slate-400 py-16 bg-white rounded-2xl border border-slate-200 border-dashed">
            <Target size={48} className="mb-4 text-slate-300" />
            <p className="text-slate-500 font-medium">No savings goals yet.</p>
            <p className="text-sm mt-1">Set a goal to start saving for something special.</p>
            <Button onClick={() => setIsAdding(true)} className="mt-6">Create Your First Goal</Button>
         </div>
      )}
    </div>
  );
}
