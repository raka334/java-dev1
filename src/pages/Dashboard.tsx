import { useAppContext } from '../store';
import { Card, Button } from '../components/ui';
import { ArrowUpRight, ArrowDownRight, LayoutTemplate, PiggyBank, Briefcase, Wallet, Download } from 'lucide-react';
import { exportTransactionsCSV, formatCurrency } from '../utils';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function Dashboard() {
  const { expenses, incomes, primaryCurrency, convertAmount } = useAppContext();

  const totalIncome = incomes.reduce((sum, item) => sum + convertAmount(item.amount, item.currency), 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + convertAmount(item.amount, item.currency), 0);
  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((balance) / totalIncome) * 100 : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round((savingsRate * 1.5) + 20)));

  // Expense Categories Data
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + convertAmount(curr.amount, curr.currency);
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value })).filter(item => item.value > 0);
  const COLORS = ['#6366f1', '#10b981', '#f43f5e', '#0ea5e9', '#f59e0b', '#14b8a6', '#d946ef'];

  // Recent Transactions (Combined and sorted)
  const allTransactions = [
    ...expenses.map(e => ({ ...e, type: 'expense' })),
    ...incomes.map(i => ({ ...i, type: 'income', title: i.source }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const StatCard = ({ title, amount, icon, type }: { title: string, amount: number, icon: React.ReactNode, type: 'neutral' | 'positive' | 'negative' }) => {
    const isPositive = type === 'positive';
    const isNegative = type === 'negative';
    
    return (
      <Card className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-slate-500 font-medium">
          <span className="text-sm uppercase tracking-wider">{title}</span>
          <div className={`p-2 rounded-lg ${isPositive ? 'bg-emerald-50 text-emerald-600' : isNegative ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
            {icon}
          </div>
        </div>
        <div className="text-3xl font-bold tracking-tight text-slate-900 mt-2">
          {formatCurrency(amount, primaryCurrency)}
        </div>
      </Card>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Here is the overview of your financial health.</p>
        </div>
        <Button variant="secondary" onClick={() => exportTransactionsCSV(expenses, incomes)} className="flex items-center justify-center gap-2">
          <Download size={16} />
          <span>Export CSV</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard title="Total Income" amount={totalIncome} type="positive" icon={<ArrowUpRight size={18} />} />
        <StatCard title="Total Expenses" amount={totalExpenses} type="negative" icon={<ArrowDownRight size={18} />} />
        <StatCard title="Total Balance" amount={balance} type="neutral" icon={<Briefcase size={18} />} />
        <Card className="flex flex-col gap-2 bg-slate-900 text-white border-slate-800 shadow-lg relative overflow-hidden">
          <div className="z-10 flex items-center justify-between font-medium text-slate-400">
            <span className="text-xs uppercase tracking-wider font-semibold">Health Score</span>
            <div className="p-1.5 rounded-md bg-white/10 text-white">
              <PiggyBank size={16} />
            </div>
          </div>
          <div className="z-10 flex items-baseline gap-2 mt-1">
            <div className="text-3xl font-bold tracking-tight text-white">{healthScore}</div>
            <div className="text-sm text-slate-400 font-medium">/ 100</div>
          </div>
          <div className="z-10 mt-2 text-xs text-slate-300 font-medium tracking-wide">
            {healthScore > 70 ? 'Excellent financial condition' : healthScore > 40 ? 'Fair financial condition' : 'Needs improvement immediately'}
          </div>
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none"></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Spending Categories */}
        <Card className="xl:col-span-1 flex flex-col min-h-[380px]">
          <h2 className="text-base font-bold tracking-tight text-slate-900 mb-6">Spending Snapshot</h2>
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
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none pb-4">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total</span>
                <span className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(totalExpenses, primaryCurrency)}</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <LayoutTemplate size={48} className="mb-4 opacity-50" />
              <p>No expense data yet.</p>
            </div>
          )}
        </Card>

        {/* Recent Transactions */}
        <Card className="xl:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold tracking-tight text-slate-900">Recent Transactions</h2>
            <Button variant="ghost" className="text-xs text-indigo-600 hover:text-indigo-700 py-1 px-2 h-auto">View All</Button>
          </div>
          
          <div className="flex-1 flex flex-col gap-1">
            {allTransactions.length > 0 ? allTransactions.map((tx, i) => (
              <div key={i} className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                    {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-tight">{tx.title}</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      {format(new Date(tx.date), 'MMM dd, yyyy')} • {tx.type === 'expense' ? (tx as any).category : 'Income'}
                    </p>
                  </div>
                </div>
                <div className={`font-semibold text-sm ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(convertAmount(tx.amount, (tx as any).currency), primaryCurrency)}
                </div>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-12">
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
