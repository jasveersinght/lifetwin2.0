import { useState, useCallback, useEffect } from 'react';
import { AppData, Expense, IncomeEntry, Investment, HealthEntry, FinancialGoal, HealthGoal, UserProfile } from '@/types';

const STORAGE_KEY = 'lifetwin-data';

const defaultData: AppData = {
  profile: { name: '', income: 0 },
  expenses: [],
  incomeEntries: [],
  investments: [],
  healthEntries: [],
  financialGoals: [],
  healthGoals: [],
};

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultData, ...JSON.parse(raw) };
  } catch {}
  return defaultData;
}

function saveData(data: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useAppStore() {
  const [data, setData] = useState<AppData>(loadData);

  useEffect(() => { saveData(data); }, [data]);

  const updateProfile = useCallback((profile: UserProfile) => {
    setData(d => ({ ...d, profile }));
  }, []);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setData(d => ({ ...d, expenses: [...d.expenses, { ...expense, id: crypto.randomUUID() }] }));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setData(d => ({ ...d, expenses: d.expenses.filter(e => e.id !== id) }));
  }, []);

  const addIncomeEntry = useCallback((entry: Omit<IncomeEntry, 'id'>) => {
    setData(d => ({ ...d, incomeEntries: [...(d.incomeEntries || []), { ...entry, id: crypto.randomUUID() }] }));
  }, []);

  const addInvestment = useCallback((inv: Omit<Investment, 'id'>) => {
    setData(d => ({ ...d, investments: [...d.investments, { ...inv, id: crypto.randomUUID() }] }));
  }, []);

  const deleteInvestment = useCallback((id: string) => {
    setData(d => ({ ...d, investments: d.investments.filter(i => i.id !== id) }));
  }, []);

  const addHealthEntry = useCallback((entry: Omit<HealthEntry, 'id'>) => {
    setData(d => ({ ...d, healthEntries: [...d.healthEntries, { ...entry, id: crypto.randomUUID() }] }));
  }, []);

  const addFinancialGoal = useCallback((goal: Omit<FinancialGoal, 'id'>) => {
    setData(d => ({ ...d, financialGoals: [...d.financialGoals, { ...goal, id: crypto.randomUUID() }] }));
  }, []);

  const deleteFinancialGoal = useCallback((id: string) => {
    setData(d => ({ ...d, financialGoals: d.financialGoals.filter(g => g.id !== id) }));
  }, []);

  const addHealthGoal = useCallback((goal: Omit<HealthGoal, 'id'>) => {
    setData(d => ({ ...d, healthGoals: [...d.healthGoals, { ...goal, id: crypto.randomUUID() }] }));
  }, []);

  const deleteHealthGoal = useCallback((id: string) => {
    setData(d => ({ ...d, healthGoals: d.healthGoals.filter(g => g.id !== id) }));
  }, []);

  return {
    data,
    updateProfile,
    addExpense, deleteExpense,
    addIncomeEntry,
    addInvestment, deleteInvestment,
    addHealthEntry,
    addFinancialGoal, deleteFinancialGoal,
    addHealthGoal, deleteHealthGoal,
  };
}
