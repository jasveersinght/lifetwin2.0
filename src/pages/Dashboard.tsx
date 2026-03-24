import { useApp } from '@/context/AppContext';
import { getLifeScore, getBalance, getTotalExpenses, getTotalInvestment, getHealthStats, getCategoryBreakdown, getBehaviorInsights, getStreak, getSmartReward } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import ScoreRing from '@/components/ScoreRing';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Heart, DollarSign, AlertTriangle, Info, Flame, Wallet, BarChart3, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  food: 'hsl(185 100% 50%)',
  travel: 'hsl(42 100% 50%)',
  shopping: 'hsl(263 70% 66%)',
  bills: 'hsl(142 71% 45%)',
  others: 'hsl(0 84% 60%)',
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

  const hasSetup = data.profile.income > 0;

  return (
    <div className="space-y-6">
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DataCard title="Life Score" icon={<Activity size={14} />} className="flex flex-col items-center" glowColor="primary">
          <div className="py-2">
            <ScoreRing score={lifeScore} label="Life Score" size={150} color="hsl(185 100% 50%)" />
          </div>
        </DataCard>
        <DataCard title="Finance Score" icon={<Wallet size={14} />} className="flex flex-col items-center" glowColor="secondary">
          <div className="py-2">
            <ScoreRing score={financeScore} label="Finance" size={120} color="hsl(42 100% 50%)" />
          </div>
        </DataCard>
        <DataCard title="Health Score" icon={<Heart size={14} />} className="flex flex-col items-center" glowColor="accent">
          <div className="py-2">
            <ScoreRing score={healthScore} label="Health" size={120} color="hsl(263 70% 66%)" />
          </div>
        </DataCard>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard icon={<DollarSign size={16} />} label="Balance" value={`₹${balance.toLocaleString('en-IN')}`} positive={balance >= 0} />
        <MetricCard icon={<TrendingDown size={16} />} label="Monthly Spend" value={`₹${monthlyExp.toLocaleString('en-IN')}`} />
        <MetricCard icon={<TrendingUp size={16} />} label="Invested" value={`₹${totalInv.toLocaleString('en-IN')}`} positive />
        <MetricCard icon={<BarChart3 size={16} />} label="Today" value={`₹${dailyExp.toLocaleString('en-IN')}`} />
      </div>

      {/* Charts + Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DataCard title="Category Breakdown" icon={<BarChart3 size={14} />}>
          {breakdown.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={130} height={130}>
                <PieChart>
                  <Pie data={breakdown} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={35} outerRadius={55} strokeWidth={0} paddingAngle={3}>
                    {breakdown.map(entry => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'hsl(240 5% 5%)', border: '1px solid hsl(240 4% 16%)', borderRadius: '8px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                    itemStyle={{ color: 'hsl(240 5% 96%)' }}
                    formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                  />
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

        <DataCard title="Health This Month" icon={<Heart size={14} />}>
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
            {(healthy + junk) > 0 && (
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <span className="font-mono text-sm font-bold text-primary tabular-nums">{Math.round((healthy / (healthy + junk)) * 100)}%</span>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-5">Ratio</span>
              </div>
            )}
          </div>
        </DataCard>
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
      className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-4 transition-[border-color,box-shadow] duration-300 hover:border-muted-foreground/15 group"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`${positive ? 'text-success' : positive === false ? 'text-destructive' : 'text-muted-foreground'} transition-colors`}>{icon}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-medium">{label}</span>
      </div>
      <span className={`font-mono text-lg font-bold tabular-nums ${positive === false ? 'text-destructive' : 'text-foreground'}`}>{value}</span>
    </motion.div>
  );
}
