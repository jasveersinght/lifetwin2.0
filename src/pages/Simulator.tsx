import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { futureSavings, getBalance, getTotalExpenses, getFinancialGoalProgress, getInvestmentGrowth } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { SlidersHorizontal, Target, TrendingUp } from 'lucide-react';

export default function Simulator() {
  const { data } = useApp();
  const [extraSaving, setExtraSaving] = useState(0);

  const projections = Array.from({ length: 13 }, (_, i) => {
    const months = i;
    const base = futureSavings(data, months * 30);
    const boosted = base + extraSaving * months;
    return { month: `M${months}`, base: Math.round(base), boosted: Math.round(boosted) };
  });

  const finGoals = getFinancialGoalProgress(data);
  const investments = getInvestmentGrowth(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Scenario Simulator</h1>
        <p className="font-mono text-[11px] text-muted-foreground mt-1">See how extra savings impact your future</p>
      </div>

      <DataCard title="Extra Monthly Saving" glowColor="primary" icon={<SlidersHorizontal size={14} />}>
        <div className="space-y-4">
          <div className="flex items-center gap-5">
            <input
              type="range"
              min={0}
              max={50000}
              step={500}
              value={extraSaving}
              onChange={e => setExtraSaving(Number(e.target.value))}
              className="flex-1 accent-primary h-1.5 cursor-pointer"
            />
            <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-2 min-w-[120px] text-right">
              <span className="font-mono text-sm font-bold text-primary tabular-nums">
                ₹{extraSaving.toLocaleString('en-IN')}
              </span>
              <span className="font-mono text-[10px] text-primary/60 block">/month</span>
            </div>
          </div>
        </div>
      </DataCard>

      <DataCard title="12-Month Projection" icon={<TrendingUp size={14} />}>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={projections}>
            <defs>
              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(42 100% 50%)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="hsl(42 100% 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBoosted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(185 100% 50%)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="hsl(185 100% 50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fill: 'hsl(240 5% 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 14%)' }} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(240 5% 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 14%)' }} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: 'hsl(240 5% 5%)', border: '1px solid hsl(240 4% 14%)', borderRadius: '8px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
              itemStyle={{ color: 'hsl(240 5% 96%)' }}
              formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
            />
            <Area type="monotone" dataKey="base" stroke="hsl(42 100% 50%)" fill="url(#colorBase)" strokeWidth={2} name="Current Path" />
            {extraSaving > 0 && (
              <Area type="monotone" dataKey="boosted" stroke="hsl(185 100% 50%)" fill="url(#colorBoosted)" strokeWidth={2} name="With Extra Saving" strokeDasharray="6 3" />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DataCard title="Goal Impact" icon={<Target size={14} />}>
          {finGoals.length > 0 ? (
            <div className="space-y-4">
              {finGoals.map(g => {
                const boostedProgress = Math.min(100, g.progress + (extraSaving > 0 ? (extraSaving / g.targetAmount) * 100 * 6 : 0));
                return (
                  <div key={g.id}>
                    <div className="flex justify-between mb-2">
                      <span className="font-mono text-xs font-medium text-foreground">{g.name}</span>
                      <span className="font-mono text-xs font-bold text-secondary tabular-nums">{Math.round(boostedProgress)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${boostedProgress}%` }}
                        className="h-full bg-secondary rounded-full"
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground py-4">No financial goals set</p>
          )}
        </DataCard>

        <DataCard title="Investment Growth" icon={<TrendingUp size={14} />}>
          {investments.length > 0 ? (
            <div className="space-y-2">
              {investments.map((inv, i) => (
                <motion.div
                  key={inv.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex justify-between items-center p-3 border border-border rounded-xl hover:border-muted-foreground/15 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm">{inv.type === 'stock' ? '📈' : '📊'}</span>
                    <span className="font-mono text-xs font-medium text-foreground">{inv.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-success tabular-nums">₹{Math.round(inv.futureValue).toLocaleString('en-IN')}</span>
                    <span className="font-mono text-[10px] text-success/60 block tabular-nums">+₹{Math.round(inv.gain).toLocaleString('en-IN')}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground py-4">No investments tracked</p>
          )}
        </DataCard>
      </div>
    </div>
  );
}
