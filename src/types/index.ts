export interface Expense {
  id: string;
  amount: number;
  category: 'food' | 'travel' | 'shopping' | 'bills' | 'others';
  date: string;
}

export interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  date: string;
}

export interface Investment {
  id: string;
  type: 'stock' | 'mutual_fund';
  name: string;
  amount: number;
  date: string;
  expectedReturn: number;
}

export interface HealthEntry {
  id: string;
  date: string;
  type: 'healthy' | 'junk';
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  deadline: string;
}

export interface HealthGoal {
  id: string;
  name: string;
  targetDays: number;
  month: string; // YYYY-MM
}

export interface UserProfile {
  name: string;
  income: number;
  height?: number;
  weight?: number;
  aiGoalText?: string;
  isCompleted?: boolean;
}

export interface AppData {
  profile: UserProfile;
  expenses: Expense[];
  incomeEntries: IncomeEntry[];
  investments: Investment[];
  healthEntries: HealthEntry[];
  financialGoals: FinancialGoal[];
  healthGoals: HealthGoal[];
}
