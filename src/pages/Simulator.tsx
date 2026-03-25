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
        <h1 className="font-display text-3xl font-bold text-white tracking-tight">Scenario Simulator</h1>
        <p className="font-display text-sm text-slate-400 mt-1">See how extra savings impact your future</p>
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
              className="flex-1 accent-primary h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer border border-slate-700"
            />
            <div className="bg-primary/10 border border-primary/20 rounded-xl px-5 py-3 min-w-[140px] text-right shadow-[0_0_15px_hsl(var(--primary)/0.15)]">
              <span className="font-display text-lg font-bold text-white tabular-nums">
                ₹{extraSaving.toLocaleString('en-IN')}
              </span>
              <span className="font-mono text-[10px] text-primary block uppercase tracking-widest mt-0.5">/ month</span>
            </div>
          </div>
        </div>
      </DataCard>

      <DataCard title="12-Month Projection" icon={<TrendingUp size={14} />}>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={projections}>
            <defs>
              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(217 91% 60%)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="hsl(217 91% 60%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBoosted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(262 83% 58%)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="hsl(262 83% 58%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fill: 'hsl(240 5% 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 14%)' }} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(240 5% 55%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 14%)' }} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', fontFamily: 'Inter', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
            />
            <Area type="monotone" dataKey="base" stroke="hsl(217 91% 60%)" fill="url(#colorBase)" strokeWidth={3} name="Current Path" dot={false} activeDot={{ r: 6, fill: "hsl(217 91% 60%)" }} />
            {extraSaving > 0 && (
              <Area type="monotone" dataKey="boosted" stroke="hsl(262 83% 58%)" fill="url(#colorBoosted)" strokeWidth={3} name="With Extra Saving" strokeDasharray="6 4" dot={false} activeDot={{ r: 6, fill: "hsl(262 83% 58%)" }} />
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
                    <div className="flex justify-between mb-3">
                      <span className="font-display text-sm font-semibold text-white">{g.name}</span>
                      <span className="font-display text-xs font-bold text-secondary tabular-nums bg-secondary/10 px-2 py-0.5 rounded border border-secondary/20">{Math.round(boostedProgress)}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-800/80 border border-slate-700/50 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${boostedProgress}%` }}
                        className="h-full bg-gradient-to-r from-secondary/80 to-secondary rounded-full shadow-[0_0_10px_hsl(var(--secondary)/0.5)]"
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
                  className="flex justify-between items-center p-4 border border-slate-700/50 bg-slate-800/20 rounded-xl hover:border-slate-500/50 hover:bg-slate-800/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-lg border border-slate-700 group-hover:border-primary/30 transition-colors">{inv.type === 'stock' ? '📈' : '📊'}</span>
                    <span className="font-display text-sm font-medium text-white">{inv.name}</span>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="font-mono text-sm font-bold text-success tabular-nums">₹{Math.round(inv.futureValue).toLocaleString('en-IN')}</span>
                    <span className="font-mono text-[10px] font-bold text-success tabular-nums mt-1 bg-success/15 px-1.5 py-0.5 rounded border border-success/20">+₹{Math.round(inv.gain).toLocaleString('en-IN')}</span>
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
