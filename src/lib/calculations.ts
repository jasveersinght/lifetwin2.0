import { AppData } from '@/types';

export function getTotalExpenses(data: AppData, period: 'daily' | 'monthly' = 'monthly') {
  const now = new Date();
  return data.expenses
    .filter(e => {
      const d = new Date(e.date);
      if (period === 'daily') return d.toDateString() === now.toDateString();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getCategoryBreakdown(data: AppData) {
  const categories = ['food', 'travel', 'shopping', 'bills', 'others'] as const;
  const now = new Date();
  const monthly = data.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  return categories.map(cat => ({
    category: cat,
    amount: monthly.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
  }));
}

export function getTotalInvestment(data: AppData) {
  return data.investments.reduce((s, i) => s + i.amount, 0);
}

export function getInvestmentGrowth(data: AppData) {
  return data.investments.map(inv => {
    const years = Math.max(1, (Date.now() - new Date(inv.date).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    const futureValue = inv.amount * Math.pow(1 + inv.expectedReturn / 100, years);
    return { ...inv, futureValue, gain: futureValue - inv.amount };
  });
}

export function getTotalIncome(data: AppData) {
  const baseIncome = data.profile.income || 0;
  const extraIncome = (data.incomeEntries || []).reduce((sum, e) => sum + e.amount, 0);
  return baseIncome + extraIncome;
}

export function getBalance(data: AppData) {
  return getTotalIncome(data) - getTotalExpenses(data, 'monthly');
}

export function getHealthStats(data: AppData) {
  const now = new Date();
  const monthly = data.healthEntries.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const healthy = monthly.filter(e => e.type === 'healthy').length;
  const junk = monthly.filter(e => e.type === 'junk').length;
  return { healthy, junk, total: healthy + junk };
}

export function getStreak(data: AppData) {
  const sorted = [...data.healthEntries]
    .filter(e => e.type === 'healthy')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < sorted.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    const entryDate = new Date(sorted[i].date);
    entryDate.setHours(0, 0, 0, 0);
    if (entryDate.getTime() === expected.getTime()) streak++;
    else break;
  }
  return streak;
}

export function getFinancialGoalProgress(data: AppData) {
  const balance = getBalance(data);
  const totalSavings = Math.max(0, balance);
  return data.financialGoals.map(g => ({
    ...g,
    progress: Math.min(100, (totalSavings / g.targetAmount) * 100),
  }));
}

export function getHealthGoalProgress(data: AppData) {
  const { healthy } = getHealthStats(data);
  return data.healthGoals.map(g => ({
    ...g,
    progress: Math.min(100, (healthy / g.targetDays) * 100),
  }));
}

export function futureSavings(data: AppData, days: number) {
  const avgDaily = getTotalExpenses(data, 'monthly') / 30;
  const dailyIncome = getTotalIncome(data) / 30;
  return getBalance(data) + (dailyIncome - avgDaily) * days;
}

export function getBehaviorInsights(data: AppData) {
  const insights: { type: 'warning' | 'info'; message: string }[] = [];
  const { healthy, junk } = getHealthStats(data);
  const totalExp = getTotalExpenses(data, 'monthly');
  const totalIncome = getTotalIncome(data);

  if (totalExp > totalIncome && totalIncome > 0)
    insights.push({ type: 'warning', message: '⚠️ Financial risk — expenses exceed income' });

  if (junk > healthy && (healthy + junk) > 0)
    insights.push({ type: 'warning', message: '🍔 Unhealthy pattern detected — more junk days than healthy' });

  // Weekend vs weekday
  const now = new Date();
  const monthlyExp = data.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const weekend = monthlyExp.filter(e => { const d = new Date(e.date).getDay(); return d === 0 || d === 6; });
  const weekday = monthlyExp.filter(e => { const d = new Date(e.date).getDay(); return d > 0 && d < 6; });
  const avgWeekend = weekend.length > 0 ? weekend.reduce((s, e) => s + e.amount, 0) / Math.max(1, weekend.length) : 0;
  const avgWeekday = weekday.length > 0 ? weekday.reduce((s, e) => s + e.amount, 0) / Math.max(1, weekday.length) : 0;
  if (avgWeekend > avgWeekday * 1.5 && weekend.length > 0)
    insights.push({ type: 'info', message: '📊 You overspend on weekends' });

  if (getBalance(data) > 5000)
    insights.push({ type: 'info', message: '💰 Great saving habits — balance over ₹5,000!' });

  return insights;
}

export function getBadges(data: AppData) {
  const badges: { name: string; icon: string; earned: boolean; description: string }[] = [];
  const balance = getBalance(data);
  const { healthy } = getHealthStats(data);
  const streak = getStreak(data);

  badges.push({ name: 'Saver', icon: '💰', earned: balance > 5000, description: 'Savings > ₹5,000' });
  badges.push({ name: 'Healthy Starter', icon: '🥗', earned: healthy >= 5, description: '5+ healthy days' });
  badges.push({ name: 'Consistency Champ', icon: '🔥', earned: streak >= 5, description: '5-day healthy streak' });
  badges.push({ name: 'Investor', icon: '📈', earned: data.investments.length >= 3, description: '3+ investments' });
  badges.push({ name: 'Budget Master', icon: '🎯', earned: balance > 0 && getTotalIncome(data) > 0, description: 'Spending under income' });

  return badges;
}

export function getSmartReward(data: AppData) {
  const balance = getBalance(data);
  const { healthy, junk } = getHealthStats(data);
  if (balance > 0 && healthy > junk && getTotalIncome(data) > 0) {
    return '🎉 Great improvement! You earned a bonus reward — spending is controlled AND health is on track!';
  }
  return null;
}

export function getDailyExpenseTrend(data: AppData, days = 14) {
  const result: { date: string; amount: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const amount = data.expenses
      .filter(e => e.date === dateStr)
      .reduce((s, e) => s + e.amount, 0);
    result.push({ date: label, amount });
  }
  return result;
}

export function getWeeklyExpenseData(data: AppData) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const monthly = data.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  return days.map((day, i) => ({
    day,
    amount: monthly
      .filter(e => new Date(e.date).getDay() === i)
      .reduce((s, e) => s + e.amount, 0),
  }));
}

export function getHealthTrend(data: AppData, days = 30) {
  const result: { date: string; healthy: number; junk: number }[] = [];
  const now = new Date();
  // Group by week for last 30 days (4-5 weeks)
  for (let w = 3; w >= 0; w--) {
    let healthy = 0, junk = 0;
    for (let d = 6; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - (w * 7 + d));
      const dateStr = date.toISOString().slice(0, 10);
      const entry = data.healthEntries.find(e => e.date === dateStr);
      if (entry?.type === 'healthy') healthy++;
      if (entry?.type === 'junk') junk++;
    }
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (w * 7 + 6));
    result.push({
      date: `W${4 - w}`,
      healthy,
      junk,
    });
  }
  return result;
}

export function getInvestmentAllocation(data: AppData) {
  return data.investments.map(inv => ({
    name: inv.name,
    value: inv.amount,
    type: inv.type,
  }));
}

export function getLifeScore(data: AppData) {
  const income = getTotalIncome(data) || 1;
  const expenses = getTotalExpenses(data, 'monthly');
  const { healthy, total } = getHealthStats(data);

  const savingsRatio = Math.max(0, (income - expenses) / income);
  const financeScore = Math.round(Math.min(100, savingsRatio * 100));
  const healthScore = total > 0 ? Math.round((healthy / total) * 100) : 50;
  const lifeScore = Math.round(financeScore * 0.5 + healthScore * 0.5);

  return { financeScore, healthScore, lifeScore };
}
