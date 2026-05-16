import { useAppContext } from '../store';
import { Card, Button } from '../components/ui';
import { ArrowUpRight, ArrowDownRight, LayoutTemplate, PiggyBank, Briefcase, Wallet } from 'lucide-react';
import { exportTransactionsCSV, formatCurrency } from '../utils';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

type Transaction = {
  id: string;
  title: string;
  amount: number;
  currency?: string;
  date: string;
  type: 'income' | 'expense';
  category?: string;
};

export default function Dashboard() {
  const { expenses, incomes, primaryCurrency, convertAmount } = useAppContext();

  const totalIncome = incomes.reduce((sum, item) => sum + convertAmount(item.amount, item.currency), 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + convertAmount(item.amount, item.currency), 0);
  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((balance) / totalIncome) * 100 : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round((savingsRate * 1.5) + 20)));

  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + convertAmount(curr.amount, curr.currency);
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value })).filter(item => item.value > 0);
  const COLORS = ['#0052FF', '#05B169', '#DF5F67', '#0EA5E9', '#F0B90B', '#14B8A6', '#D946EF'];

  const allTransactions: Transaction[] = [
    ...expenses.map(e => ({ id: e.id, title: e.title, amount: e.amount, currency: e.currency, date: e.date, type: 'expense' as const, category: e.category })),
    ...incomes.map(i => ({ id: i.id, title: i.source, amount: i.amount, currency: i.currency, date: i.date, type: 'income' as const }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const StatCard = ({ title, amount, icon, type, delay }: { title: string, amount: number, icon: React.ReactNode, type: 'neutral' | 'positive' | 'negative', delay: number }) => {
    const isPositive = type === 'positive';
    const isNegative = type === 'negative';

    return (
      <Card className="flex flex-col gap-2 animate-fadeSlideUp" hover style={{ animationDelay: `${delay}ms` }}>
        <div className="flex items-center justify-between text-[var(--text-secondary)] font-medium">
          <span className="text-sm uppercase tracking-wider">{title}</span>
          <div className={`p-2 rounded-lg ${isPositive ? 'bg-[var(--accent-green-light)] text-[var(--accent-green)]' : isNegative ? 'bg-[var(--accent-red-light)] text-[var(--accent-red)]' : 'bg-[var(--accent-blue-light)] text-[#0052FF]'}`}>
            {icon}
          </div>
        </div>
        <div className="text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-2 font-mono tabular-nums">
          {formatCurrency(amount, primaryCurrency)}
        </div>
      </Card>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]" style={{ textWrap: 'balance' }}>Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 font-medium">Overview of your financial health.</p>
        </div>
        <Button variant="secondary" onClick={() => exportTransactionsCSV(expenses, incomes)} className="flex items-center justify-center gap-2 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]">
          <ArrowDownRight size={16} />
          <span>Export CSV</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard title="Total Income" amount={totalIncome} type="positive" icon={<ArrowUpRight size={18} />} delay={0} />
        <StatCard title="Total Expenses" amount={totalExpenses} type="negative" icon={<ArrowDownRight size={18} />} delay={80} />
        <StatCard title="Total Balance" amount={balance} type="neutral" icon={<Briefcase size={18} />} delay={160} />
        <Card className="flex flex-col gap-2 bg-[#0052FF] text-white border-[#0052FF] relative overflow-hidden animate-fadeSlideUp" style={{ animationDelay: '240ms' }}>
          <div className="z-10 flex items-center justify-between font-medium text-white/70">
            <span className="text-xs uppercase tracking-wider font-semibold">Health Score</span>
            <div className="p-1.5 rounded-md bg-white/10 text-white">
              <PiggyBank size={16} />
            </div>
          </div>
          <div className="z-10 flex items-baseline gap-2 mt-1">
            <div className="text-3xl font-bold tracking-tight text-white font-mono tabular-nums">{healthScore}</div>
            <div className="text-sm text-white/70 font-medium">/ 100</div>
          </div>
          <div className="z-10 mt-2 text-xs text-white/80 font-medium tracking-wide">
            {healthScore > 70 ? 'Excellent financial condition' : healthScore > 40 ? 'Fair financial condition' : 'Needs improvement'}
          </div>
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none animate-pulseGlow" />
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-1 flex flex-col min-h-[380px] animate-fadeSlideUp" style={{ animationDelay: '320ms' }}>
          <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)] mb-6">Spending Snapshot</h2>
          {pieData.length > 0 ? (
            <div className="flex-1 w-full relative -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value, primaryCurrency)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--card-shadow-hover)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none pb-4">
                <span className="text-[var(--text-tertiary)] text-xs font-semibold uppercase tracking-wider">Total</span>
                <span className="text-xl font-bold text-[var(--text-primary)] mt-1 font-mono tabular-nums">{formatCurrency(totalExpenses, primaryCurrency)}</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-tertiary)]">
              <LayoutTemplate size={48} className="mb-4 opacity-50" />
              <p>No expense data yet.</p>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-2 flex flex-col animate-fadeSlideUp" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--border-primary)]">
            <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">Recent Transactions</h2>
          </div>

          <div className="flex-1 flex flex-col gap-1">
            {allTransactions.length > 0 ? allTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition-colors duration-[var(--duration-fast)] border border-transparent hover:border-[var(--border-primary)]">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'income' ? 'bg-[var(--accent-green-light)] text-[var(--accent-green)]' : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'}`}>
                    {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{tx.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">
                      {format(new Date(tx.date), 'MMM dd, yyyy')} &middot; {tx.category || 'Income'}
                    </p>
                  </div>
                </div>
                <div className={`font-semibold text-sm font-mono tabular-nums ${tx.type === 'income' ? 'text-[var(--accent-green)]' : 'text-[var(--text-primary)]'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(convertAmount(tx.amount, tx.currency), primaryCurrency)}
                </div>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-tertiary)] py-12">
                <Wallet size={48} className="mb-4 opacity-50" />
                <p className="text-sm font-medium">No transactions recorded yet.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
