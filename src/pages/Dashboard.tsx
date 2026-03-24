import { useApp } from '@/context/AppContext';
import { getLifeScore, getBalance, getTotalExpenses, getTotalInvestment, getHealthStats, getCategoryBreakdown, getBehaviorInsights, getStreak, getSmartReward } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import ScoreRing from '@/components/ScoreRing';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Heart, DollarSign, AlertTriangle, Info, Flame } from 'lucide-react';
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono text-xl font-semibold text-foreground tracking-tight">
            {data.profile.name ? `Welcome, ${data.profile.name}` : 'Dashboard'}
          </h1>
          <p className="font-mono text-xs text-muted-foreground mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {!hasSetup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-muted border border-primary/20 rounded-sm p-4 glow-primary"
        >
          <p className="font-mono text-xs text-primary">→ Set up your profile first. Go to Profile to enter your name and monthly income.</p>
        </motion.div>
      )}

      {/* Life Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DataCard title="Life Score" className="flex items-center justify-center" glowColor="primary">
          <div className="relative flex items-center justify-center">
            <ScoreRing score={lifeScore} label="Life Score" size={140} color="hsl(185 100% 50%)" />
          </div>
        </DataCard>
        <DataCard title="Finance Score" className="flex items-center justify-center" glowColor="secondary">
          <div className="relative flex items-center justify-center">
            <ScoreRing score={financeScore} label="Finance" size={120} color="hsl(42 100% 50%)" />
          </div>
        </DataCard>
        <DataCard title="Health Score" className="flex items-center justify-center" glowColor="accent">
          <div className="relative flex items-center justify-center">
            <ScoreRing score={healthScore} label="Health" size={120} color="hsl(263 70% 66%)" />
          </div>
        </DataCard>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard icon={<DollarSign size={16} />} label="Balance" value={`₹${balance.toLocaleString('en-IN')}`} positive={balance >= 0} />
        <MetricCard icon={<TrendingDown size={16} />} label="Monthly Expenses" value={`₹${monthlyExp.toLocaleString('en-IN')}`} />
        <MetricCard icon={<TrendingUp size={16} />} label="Investments" value={`₹${totalInv.toLocaleString('en-IN')}`} positive />
        <MetricCard icon={<Flame size={16} />} label="Health Streak" value={`${streak} days`} positive={streak > 0} />
      </div>

      {/* Charts + Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DataCard title="Category Breakdown">
          {breakdown.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={breakdown} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={30} outerRadius={50} strokeWidth={0}>
                    {breakdown.map(entry => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'hsl(240 5% 5%)', border: '1px solid hsl(240 4% 16%)', borderRadius: '2px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                    itemStyle={{ color: 'hsl(240 5% 96%)' }}
                    formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5">
                {breakdown.map(c => (
                  <div key={c.category} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[c.category] }} />
                    <span className="font-mono text-[10px] uppercase text-muted-foreground">{c.category}</span>
                    <span className="font-mono text-xs text-foreground">₹{c.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground">No expenses this month</p>
          )}
        </DataCard>

        <DataCard title="Health This Month">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center">
              <Heart size={24} className="text-success mb-1" />
              <span className="font-mono text-2xl font-bold text-foreground">{healthy}</span>
              <span className="font-mono text-[10px] text-muted-foreground">Healthy</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">🍔</span>
              <span className="font-mono text-2xl font-bold text-foreground">{junk}</span>
              <span className="font-mono text-[10px] text-muted-foreground">Junk</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">📅</span>
              <span className="font-mono text-lg text-muted-foreground">Today: ₹{dailyExp.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </DataCard>
      </div>

      {/* Insights */}
      {(insights.length > 0 || smartReward) && (
        <DataCard title="Behavior Insights">
          <div className="space-y-2">
            {insights.map((ins, i) => (
              <div key={i} className={`flex items-start gap-2 p-2 rounded-sm border ${ins.type === 'warning' ? 'border-destructive/20 bg-destructive/5' : 'border-primary/20 bg-primary/5'}`}>
                {ins.type === 'warning' ? <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" /> : <Info size={14} className="text-primary mt-0.5 shrink-0" />}
                <span className="font-mono text-xs text-foreground">{ins.message}</span>
              </div>
            ))}
            {smartReward && (
              <div className="flex items-start gap-2 p-2 rounded-sm border border-success/20 bg-success/5">
                <span className="font-mono text-xs text-foreground">{smartReward}</span>
              </div>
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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-sm p-3 transition-all duration-300 hover:border-primary/20"
    >
      <div className="flex items-center gap-1.5 mb-2">
        <span className={positive ? 'text-success' : 'text-muted-foreground'}>{icon}</span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      </div>
      <span className={`font-mono text-lg font-bold tabular-nums ${positive === false ? 'text-destructive' : 'text-foreground'}`}>{value}</span>
    </motion.div>
  );
}
