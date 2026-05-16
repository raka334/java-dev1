import { Expense, Income } from './types';

export const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
};

export const exportTransactionsCSV = (expenses: Expense[], incomes: Income[]) => {
  const transactions = [
    ...expenses.map(e => ({
      date: e.date,
      type: 'Expense',
      category: e.category,
      title: e.title,
      amount: -e.amount,
      currency: e.currency || 'USD',
      notes: e.notes || ''
    })),
    ...incomes.map(i => ({
      date: i.date,
      type: 'Income',
      category: i.source,
      title: i.description || 'Income',
      amount: i.amount,
      currency: i.currency || 'USD',
      notes: ''
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const headers = ['Date', 'Type', 'Category/Source', 'Title', 'Amount', 'Currency', 'Notes'];
  
  const csvContent = [
    headers.join(','),
    ...transactions.map(t => 
      [
        t.date,
        t.type,
        `"${t.category}"`,
        `"${t.title.replace(/"/g, '""')}"`,
        t.amount,
        t.currency,
        `"${t.notes.replace(/"/g, '""')}"`
      ].join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `finsight_transactions_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
