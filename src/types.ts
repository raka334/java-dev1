export type User = {
  id: string;
  name: string;
  email: string;
};

export type Category = 
  | 'Food' 
  | 'Transport' 
  | 'Shopping' 
  | 'Bills' 
  | 'Entertainment' 
  | 'Education'
  | 'Other';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' | 'CAD' | 'INR' | 'CNY';
export const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'INR', 'CNY'];

export type Expense = {
  id: string;
  title: string;
  amount: number;
  currency?: Currency;
  category: Category;
  date: string;
  notes?: string;
  isRecurring?: boolean;
  recurringParentId?: string;
};

export type IncomeSource = 
  | 'Salary'
  | 'Freelancing'
  | 'Business'
  | 'Investment'
  | 'Other';

export type Income = {
  id: string;
  source: IncomeSource;
  amount: number;
  currency?: Currency;
  date: string;
  description?: string;
  isRecurring?: boolean;
  recurringParentId?: string;
};

export type Budget = {
  id: string;
  category: Category;
  amount: number;
  month: string; // YYYY-MM
};

export type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  currency?: Currency;
  deadline?: string;
  color?: string;
};

export type AppState = {
  user: User | null;
  expenses: Expense[];
  incomes: Income[];
  budgets: Budget[];
  goals: Goal[];
};
