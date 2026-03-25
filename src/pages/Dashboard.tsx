import { useApp } from '@/context/AppContext';
import {
  getLifeScore, getBalance, getTotalExpenses, getTotalInvestment,
  getHealthStats, getCategoryBreakdown, getBehaviorInsights, getStreak,
  getSmartReward, getDailyExpenseTrend, getWeeklyExpenseData, getHealthTrend,
  getInvestmentAllocation,
} from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import ScoreRing from '@/components/ScoreRing';
import QuickActions from '@/components/QuickActions';
import HealthDietAI from '@/components/HealthDietAI';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Heart, DollarSign, AlertTriangle,
  Info, Flame, Wallet, BarChart3, Activity, PieChart as PieChartIcon,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, BarChart, Bar,
} from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  food: 'hsl(217, 91%, 60%)', // blue
  travel: 'hsl(300, 80%, 60%)', // pink
  shopping: 'hsl(262, 83%, 58%)', // purple
  bills: 'hsl(142, 71%, 45%)', // green
  others: 'hsl(0, 84%, 60%)', // red
};

const INV_COLORS = ['hsl(217, 91%, 60%)', 'hsl(262, 83%, 58%)', 'hsl(300, 80%, 60%)', 'hsl(190, 90%, 50%)', 'hsl(280, 70%, 50%)'];

const tooltipStyle = {
  background: 'rgba(15, 23, 42, 0.95)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '12px',
  fontFamily: 'Inter',
  fontSize: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  backdropFilter: 'blur(8px)',
  color: '#fff'
};

export default function Dashboard() {
  const { data } = useApp();
  const { financeScore, healthScore, lifeScore } = getLifeScore(data);
  const balance = getBalance(data);
  const monthlyExp = getTotalExpenses(data, 'monthly');
  const dailyExp = getTotalExpenses(data, 'daily');
  const totalInv = getTotalInvestment(data);
  const { healthy, junk } = getHealthStats(data);
  const streak = getStreak(data);
  const breakdown = getCategoryBreakdown(data).filter(c => c.amount > 0);
  const insights = getBehaviorInsights(data);
  const smartReward = getSmartReward(data);
  const dailyTrend = getDailyExpenseTrend(data);
  const weeklyData = getWeeklyExpenseData(data);
  const healthTrend = getHealthTrend(data);
  const investAlloc = getInvestmentAllocation(data);

  const hasSetup = data.profile.income > 0;

  return (
    <div className="space-y-6">
      {/* Quick Actions (Floating or Modal trigger inside) */}
      <QuickActions />

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight text-balance">
            {data.profile.name ? `Welcome back, ${data.profile.name}` : 'Dashboard'}
          </h1>
          <p className="font-mono text-[11px] text-muted-foreground mt-1 tracking-wide">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {streak > 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-1.5 bg-success/10 border border-success/20 rounded-full px-3 py-1"
          >
            <Flame size={14} className="text-success" />
            <span className="font-mono text-[11px] font-semibold text-success tabular-nums">{streak} day streak</span>
          </motion.div>
        )}
      </div>

      {!hasSetup && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/15 rounded-xl p-4 flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Info size={16} className="text-primary" />
          </div>
          <p className="font-mono text-xs text-primary/80">Set up your profile first — go to <span className="text-primary font-semibold">Profile</span> to enter your name and monthly income.</p>
        </motion.div>
      )}

      {/* Life Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DataCard title="Life Score" icon={<Activity size={16} />} className="flex flex-col items-center" glowColor="primary">
          <div className="py-2 flex flex-col items-center">
            <ScoreRing score={lifeScore} label="Life Score" size={150} color="hsl(217, 91%, 60%)" />
            <p className="text-[10px] font-mono text-slate-400 text-center mt-3 max-w-[200px] leading-relaxed">
              Based on a perfect balance: 50% Financial Health (Savings Ratio) + 50% Physical Consistency (Healthy Habit Days).
            </p>
          </div>
        </DataCard>
        <DataCard title="Finance Score" icon={<Wallet size={16} />} className="flex flex-col items-center" glowColor="secondary">
          <div className="py-2 mt-4">
            <ScoreRing score={financeScore} label="Finance" size={120} color="hsl(262, 83%, 58%)" />
          </div>
        </DataCard>
        <DataCard title="Health Score" icon={<Heart size={16} />} className="flex flex-col items-center" glowColor="accent">
          <div className="py-2 mt-4">
            <ScoreRing score={healthScore} label="Health" size={120} color="hsl(300, 80%, 60%)" />
          </div>
        </DataCard>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <MetricCard icon={<DollarSign size={18} />} label="Balance" value={`₹${balance.toLocaleString('en-IN')}`} positive={balance >= 0} />
        <MetricCard icon={<TrendingDown size={16} />} label="Monthly Spend" value={`₹${monthlyExp.toLocaleString('en-IN')}`} />
        <MetricCard icon={<TrendingUp size={16} />} label="Invested" value={`₹${totalInv.toLocaleString('en-IN')}`} positive />
        <MetricCard icon={<BarChart3 size={16} />} label="Today" value={`₹${dailyExp.toLocaleString('en-IN')}`} />
      </div>

      {/* Spending Trend (14 days) */}
      <DataCard title="Spending Trend (14 Days)" icon={<TrendingDown size={14} />}>
        {dailyTrend.some(d => d.amount > 0) ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyTrend}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} tickFormatter={v => `₹${v}`} width={50} />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'hsl(240, 5%, 96%)' }} formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
              <Area type="monotone" dataKey="amount" stroke="hsl(185, 100%, 50%)" fill="url(#spendGrad)" strokeWidth={2} name="Spent" dot={{ r: 2, fill: 'hsl(185, 100%, 50%)' }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="font-mono text-xs text-muted-foreground py-4">No expense data yet</p>
        )}
      </DataCard>

      {/* Charts Row: Category + Weekly */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DataCard title="Category Breakdown" icon={<PieChartIcon size={14} />}>
          {breakdown.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={130} height={130}>
                <PieChart>
                  <Pie data={breakdown} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={35} outerRadius={55} strokeWidth={0} paddingAngle={3}>
                    {breakdown.map(entry => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'hsl(240, 5%, 96%)' }} formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2">
                {breakdown.map(c => (
                  <div key={c.category} className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[c.category] }} />
                    <span className="font-mono text-[10px] uppercase text-muted-foreground w-16">{c.category}</span>
                    <span className="font-mono text-xs text-foreground tabular-nums">₹{c.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground py-4">No expenses this month</p>
          )}
        </DataCard>

        <DataCard title="Spending by Day of Week" icon={<BarChart3 size={14} />}>
          {weeklyData.some(d => d.amount > 0) ? (
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} />
                <YAxis tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} tickFormatter={v => `₹${v}`} width={45} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'hsl(240, 5%, 96%)' }} formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
                <Bar dataKey="amount" name="Spent" radius={[4, 4, 0, 0]} fill="hsl(42, 100%, 50%)" fillOpacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="font-mono text-xs text-muted-foreground py-4">No expenses this month</p>
          )}
        </DataCard>
      </div>

      {/* Health + Investments Row */}
      {/* Health + Investments Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <DataCard title="Health Trend (Weekly)" icon={<Heart size={14} />}>
            {healthTrend.some(d => d.healthy > 0 || d.junk > 0) ? (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={healthTrend}>
                  <XAxis dataKey="date" tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(240, 5%, 55%)', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240, 4%, 14%)' }} tickLine={false} width={25} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'hsl(240, 5%, 96%)' }} />
                  <Bar dataKey="healthy" name="Healthy" fill="hsl(142, 71%, 45%)" radius={[3, 3, 0, 0]} stackId="health" />
                  <Bar dataKey="junk" name="Junk" fill="hsl(0, 84%, 60%)" radius={[3, 3, 0, 0]} stackId="health" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center gap-8 py-2">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-12 h-12 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center">
                    <Heart size={20} className="text-success" />
                  </div>
                  <span className="font-mono text-xl font-bold text-foreground tabular-nums">{healthy}</span>
                  <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Healthy</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-12 h-12 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                    <span className="text-lg">🍔</span>
                  </div>
                  <span className="font-mono text-xl font-bold text-foreground tabular-nums">{junk}</span>
                  <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Junk</span>
                </div>
              </div>
            )}
          </DataCard>

          <DataCard title="Investment Portfolio" icon={<PieChartIcon size={14} />}>
            {investAlloc.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={130} height={130}>
                  <PieChart>
                    <Pie data={investAlloc} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={30} outerRadius={55} strokeWidth={0} paddingAngle={2}>
                      {investAlloc.map((_, i) => (
                        <Cell key={i} fill={INV_COLORS[i % INV_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'hsl(240, 5%, 96%)' }} formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-1.5">
                  {investAlloc.map((inv, i) => (
                    <div key={inv.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: INV_COLORS[i % INV_COLORS.length] }} />
                      <span className="font-mono text-[10px] text-muted-foreground truncate max-w-[80px]">{inv.name}</span>
                      <span className="font-mono text-[11px] text-foreground tabular-nums">₹{inv.value.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="font-mono text-xs text-muted-foreground py-4">No investments tracked</p>
            )}
          </DataCard>
        </div>

        <div className="xl:col-span-1">
          {/* AI Diet Menu section attached to grid */}
          <HealthDietAI />
        </div>
      </div>

      {/* Insights */}
      {(insights.length > 0 || smartReward) && (
        <DataCard title="Behavior Insights" icon={<AlertTriangle size={14} />}>
          <div className="space-y-2">
            {insights.map((ins, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${ins.type === 'warning' ? 'border-destructive/15 bg-destructive/5' : 'border-primary/15 bg-primary/5'}`}
              >
                {ins.type === 'warning' ? <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" /> : <Info size={14} className="text-primary mt-0.5 shrink-0" />}
                <span className="font-mono text-xs text-foreground/80">{ins.message}</span>
              </motion.div>
            ))}
            {smartReward && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 p-3 rounded-lg border border-success/15 bg-success/5"
              >
                <span className="text-sm shrink-0">🎉</span>
                <span className="font-mono text-xs text-foreground/80">{smartReward}</span>
              </motion.div>
            )}
          </div>
        </DataCard>
      )}
    </div>
  );
}

function MetricCard({ icon, label, value, positive }: { icon: React.ReactNode; label: string; value: string; positive?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5 border border-slate-700/50 transition-all duration-300 hover:border-slate-500/50 hover:shadow-lg hover:-translate-y-1 group relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent pointer-events-none" />
      <div className="flex items-center gap-2.5 mb-4 opacity-80 group-hover:opacity-100 transition-opacity">
        <div className={`p-2 rounded-lg ${positive ? 'bg-success/10 text-success' : positive === false ? 'bg-destructive/10 text-destructive' : 'bg-slate-800 text-slate-400'} transition-colors`}>
          {icon}
        </div>
        <span className="font-display text-xs uppercase tracking-widest text-slate-400 font-semibold">{label}</span>
      </div>
      <span className={`font-display text-2xl font-bold tracking-tight ${positive === false ? 'text-destructive' : 'text-white'}`}>{value}</span>
    </motion.div>
  );
}
