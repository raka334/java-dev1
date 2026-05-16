import { useState, useMemo } from 'react';
import { useAppContext } from '../store';
import { Card } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, AreaChart, Area, Cell } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { formatCurrency } from '../utils';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

export default function Reports() {
  const { expenses, incomes, primaryCurrency, convertAmount } = useAppContext();
  const [timeframe, setTimeframe] = useState<6 | 12>(6);

  const chartData = useMemo(() => {
    const data = [];
    const now = new Date();

    for (let i = timeframe - 1; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i));
      const monthEnd = endOfMonth(monthStart);

      let totalIncome = 0;
      let totalExpense = 0;

      incomes.forEach(inc => {
        const d = new Date(inc.date);
        if (isWithinInterval(d, { start: monthStart, end: monthEnd })) {
          totalIncome += convertAmount(inc.amount, inc.currency || primaryCurrency);
        }
      });

      expenses.forEach(exp => {
        const d = new Date(exp.date);
        if (isWithinInterval(d, { start: monthStart, end: monthEnd })) {
          totalExpense += convertAmount(exp.amount, exp.currency || primaryCurrency);
        }
      });

      data.push({
        name: format(monthStart, 'MMM yyyy'),
        Income: Math.round(totalIncome),
        Expenses: Math.round(totalExpense),
        Balance: Math.round(totalIncome - totalExpense)
      });
    }
    return data;
  }, [incomes, expenses, timeframe, primaryCurrency, convertAmount]);

  const stats = useMemo(() => {
    let totalInc = 0;
    let totalExp = 0;
    chartData.forEach(d => {
      totalInc += d.Income;
      totalExp += d.Expenses;
    });
    return {
      totalIncome: totalInc,
      totalExpenses: totalExp,
      netSavings: totalInc - totalExp,
      savingsRate: totalInc > 0 ? ((totalInc - totalExp) / totalInc) * 100 : 0
    };
  }, [chartData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--bg-elevated)] p-4 border border-[var(--border-primary)] rounded-xl shadow-lg animate-fadeSlideUp">
          <p className="font-bold text-[var(--text-primary)] mb-2 text-sm">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-6 mb-1 text-sm font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-[var(--text-secondary)]">{entry.name}</span>
              </div>
              <span className="text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(entry.value, primaryCurrency)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Trend Analytics</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Analyze your income vs expenses over time.</p>
        </div>
        <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-lg">
          <button
            onClick={() => setTimeframe(6)}
            className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] ${timeframe === 6 ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            6 Months
          </button>
          <button
            onClick={() => setTimeframe(12)}
            className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] ${timeframe === 12 ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            1 Year
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex flex-col justify-center border-[var(--border-primary)] hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] animate-fadeSlideUp">
          <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Income</p>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(stats.totalIncome, primaryCurrency)}</h3>
            <TrendingUp className="text-[var(--accent-green)] mb-1" size={20} />
          </div>
        </Card>
        <Card className="flex flex-col justify-center border-[var(--border-primary)] hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] animate-fadeSlideUp" style={{ animationDelay: '80ms' }}>
          <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Expenses</p>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(stats.totalExpenses, primaryCurrency)}</h3>
            <TrendingDown className="text-[var(--accent-red)] mb-1" size={20} />
          </div>
        </Card>
        <Card className="flex flex-col justify-center border-[var(--border-primary)] hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] animate-fadeSlideUp" style={{ animationDelay: '160ms' }}>
          <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Net Savings</p>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl font-bold text-[var(--text-primary)] font-mono tabular-nums">{formatCurrency(stats.netSavings, primaryCurrency)}</h3>
            <Activity className="text-[#0052FF] mb-1" size={20} />
          </div>
        </Card>
        <Card className="flex flex-col justify-center border-[#0052FF]/20 bg-[var(--accent-blue-light)] hover:-translate-y-[2px] transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out)] animate-fadeSlideUp" style={{ animationDelay: '240ms' }}>
          <p className="text-sm font-semibold text-[#0052FF] uppercase tracking-wider mb-1">Avg. Savings Rate</p>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl font-bold text-[#0052FF] font-mono tabular-nums">{stats.savingsRate.toFixed(1)}%</h3>
          </div>
        </Card>
      </div>

      <Card className="p-6 border-[var(--border-primary)] animate-fadeSlideUp" style={{ animationDelay: '320ms' }}>
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1">Income & Expenses Trend</h2>
          <p className="text-sm text-[var(--text-secondary)]">Compare your cash flow over the selected period.</p>
        </div>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-green)" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="var(--accent-green)" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-red)" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="var(--accent-red)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-primary)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} tickFormatter={(val) => `${val / 1000}k`} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: 20 }} />
              <Area type="monotone" dataKey="Income" stroke="var(--accent-green)" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
              <Area type="monotone" dataKey="Expenses" stroke="var(--accent-red)" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-6 border-[var(--border-primary)] animate-fadeSlideUp" style={{ animationDelay: '400ms' }}>
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1">Monthly Net Balance</h2>
          <p className="text-sm text-[var(--text-secondary)]">Your savings (or deficit) each month.</p>
        </div>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-primary)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} tickFormatter={(val) => `${val / 1000}k`} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Bar dataKey="Balance" radius={[4, 4, 0, 0]}>
                {
                  chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.Balance >= 0 ? '#0052FF' : 'var(--accent-amber)'} />
                  ))
                }
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
