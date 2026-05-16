import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Expense, Income, Budget, Goal, AppState, Currency } from './types';
import { v4 as uuidv4 } from 'uuid';
import { Toast, ToastType } from './components/Toast';

interface AppContextProps extends AppState {
  primaryCurrency: Currency;
  setPrimaryCurrency: (c: Currency) => void;
  exchangeRates: Record<string, number>;
  useCustomRates: boolean;
  setUseCustomRates: (use: boolean) => void;
  customRates: Record<string, number>;
  setCustomRate: (currency: string, rate: number) => void;
  convertAmount: (amount: number, fromCurrency?: string) => number;

  login: (user: User) => void;
  logout: () => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  addIncome: (income: Omit<Income, 'id'>) => void;
  updateIncome: (id: string, income: Partial<Income>) => void;
  deleteIncome: (id: string) => void;
  setBudget: (budget: Omit<Budget, 'id'>) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  toasts: Toast[];
  addToast: (message: string, type: ToastType) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

const processRecurring = <T extends { id: string, date: string, isRecurring?: boolean, recurringParentId?: string }>(items: T[]): { items: T[], modified: boolean } => {
  let modified = false;
  const newItems = [...items];
  const now = new Date();

  items.filter(i => i.isRecurring).forEach(rootItem => {
    const related = items.filter(i => i.id === rootItem.id || i.recurringParentId === rootItem.id);
    let latestDate = new Date(rootItem.date);
    related.forEach(r => {
      const d = new Date(r.date);
      if (d > latestDate) latestDate = d;
    });

    while (true) {
      const nextDate = new Date(latestDate);
      nextDate.setMonth(nextDate.getMonth() + 1);
      if (nextDate > now) {
        break;
      }
      latestDate = nextDate;
      modified = true;
      const newItem = { ...rootItem, id: uuidv4(), date: latestDate.toISOString().split('T')[0], recurringParentId: rootItem.id };
      delete newItem.isRecurring;
      newItems.push(newItem);
    }
  });

  return { items: newItems, modified };
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('finsight_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('finsight_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [incomes, setIncomes] = useState<Income[]>(() => {
    const saved = localStorage.getItem('finsight_incomes');
    return saved ? JSON.parse(saved) : [];
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('finsight_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('finsight_goals');
    return saved ? JSON.parse(saved) : [];
  });

  const [primaryCurrency, setPrimaryCurrency] = useState<Currency>(() => {
    return (localStorage.getItem('finsight_currency') as Currency) || 'USD';
  });

  const [useCustomRates, setUseCustomRates] = useState<boolean>(() => {
    return localStorage.getItem('finsight_use_custom_rates') === 'true';
  });

  const [customRates, setCustomRates] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('finsight_custom_rates');
    return saved ? JSON.parse(saved) : {};
  });

  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});

  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: ToastType) => {
    const id = uuidv4();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  }, [removeToast]);

  useEffect(() => {
    const expRes = processRecurring(expenses);
    if (expRes.modified) setExpenses(expRes.items);

    const incRes = processRecurring(incomes);
    if (incRes.modified) setIncomes(incRes.items);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('finsight_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('finsight_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('finsight_incomes', JSON.stringify(incomes));
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem('finsight_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('finsight_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('finsight_currency', primaryCurrency);
  }, [primaryCurrency]);

  useEffect(() => {
    localStorage.setItem('finsight_use_custom_rates', String(useCustomRates));
  }, [useCustomRates]);

  useEffect(() => {
    localStorage.setItem('finsight_custom_rates', JSON.stringify(customRates));
  }, [customRates]);

  useEffect(() => {
    fetch(`https://open.er-api.com/v6/latest/${primaryCurrency}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.rates) {
          setExchangeRates(data.rates);
        }
      })
      .catch(err => console.error("Failed to fetch exchange rates", err));
  }, [primaryCurrency]);

  const convertAmount = (amount: number, fromCurrency?: string) => {
    if (!fromCurrency || fromCurrency === primaryCurrency) return amount;
    const rateList = useCustomRates ? customRates : exchangeRates;
    const rate = rateList[fromCurrency];
    if (!rate) return amount;
    return amount / rate;
  };

  const setCustomRate = (currency: string, rate: number) => {
    setCustomRates(prev => ({ ...prev, [currency]: rate }));
  };

  const login = (newUser: User) => setUser(newUser);
  const logout = () => {
    setUser(null);
    setExpenses([]);
    setIncomes([]);
    setBudgets([]);
    setGoals([]);
    localStorage.clear();
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: uuidv4() }, ...prev]);
    addToast('Expense added', 'success');
  };

  const updateExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updated } : e));
    addToast('Expense updated', 'success');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id && e.recurringParentId !== id));
    addToast('Expense deleted', 'info');
  };

  const addIncome = (income: Omit<Income, 'id'>) => {
    setIncomes(prev => [{ ...income, id: uuidv4() }, ...prev]);
    addToast('Income added', 'success');
  };

  const updateIncome = (id: string, updated: Partial<Income>) => {
    setIncomes(prev => prev.map(i => i.id === id ? { ...i, ...updated } : i));
    addToast('Income updated', 'success');
  };

  const deleteIncome = (id: string) => {
    setIncomes(prev => prev.filter(i => i.id !== id && i.recurringParentId !== id));
    addToast('Income deleted', 'info');
  };

  const setBudget = (budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => {
      const existing = prev.findIndex(b => b.category === budget.category && b.month === budget.month);
      if (existing >= 0) {
        const newBudgets = [...prev];
        newBudgets[existing] = { ...newBudgets[existing], ...budget };
        return newBudgets;
      }
      return [...prev, { ...budget, id: uuidv4() }];
    });
    addToast('Budget set', 'success');
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    setGoals(prev => [{ ...goal, id: uuidv4() }, ...prev]);
    addToast('Goal created', 'success');
  };

  const updateGoal = (id: string, updated: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updated } : g));
    addToast('Goal updated', 'success');
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    addToast('Goal deleted', 'info');
  };

  return (
    <AppContext.Provider value={{
      user, expenses, incomes, budgets, goals,
      primaryCurrency, setPrimaryCurrency,
      exchangeRates, useCustomRates, setUseCustomRates, customRates, setCustomRate, convertAmount,
      login, logout,
      addExpense, updateExpense, deleteExpense,
      addIncome, updateIncome, deleteIncome,
      setBudget, addGoal, updateGoal, deleteGoal,
      toasts, addToast, removeToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
