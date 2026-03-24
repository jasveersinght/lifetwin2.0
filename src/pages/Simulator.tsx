import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { futureSavings, getBalance, getTotalExpenses, getFinancialGoalProgress, getInvestmentGrowth } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Simulator() {
  const { data } = useApp();
  const [extraSaving, setExtraSaving] = useState(0);
  const balance = getBalance(data);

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
      <h1 className="font-mono text-xl font-semibold text-foreground tracking-tight">Scenario Simulator</h1>

      <DataCard title="Extra Monthly Saving" glowColor="accent">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={0}
              max={50000}
              step={500}
              value={extraSaving}
              onChange={e => setExtraSaving(Number(e.target.value))}
              className="flex-1 accent-primary h-1"
            />
            <span className="font-mono text-sm font-bold text-primary tabular-nums min-w-[100px] text-right">
              ₹{extraSaving.toLocaleString('en-IN')}/mo
            </span>
          </div>
        </div>
      </DataCard>

      <DataCard title="12-Month Projection">
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={projections}>
            <defs>
              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(42 100% 50%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(42 100% 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBoosted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(185 100% 50%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(185 100% 50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fill: 'hsl(240 5% 65%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 16%)' }} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(240 5% 65%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={{ stroke: 'hsl(240 4% 16%)' }} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: 'hsl(240 5% 5%)', border: '1px solid hsl(240 4% 16%)', borderRadius: '2px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
              itemStyle={{ color: 'hsl(240 5% 96%)' }}
              formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
            />
            <Area type="monotone" dataKey="base" stroke="hsl(42 100% 50%)" fill="url(#colorBase)" strokeWidth={1.5} name="Current Path" />
            {extraSaving > 0 && (
              <Area type="monotone" dataKey="boosted" stroke="hsl(185 100% 50%)" fill="url(#colorBoosted)" strokeWidth={1.5} name="With Extra Saving" strokeDasharray="4 4" />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DataCard title="Goal Impact">
          {finGoals.length > 0 ? (
            <div className="space-y-2">
              {finGoals.map(g => {
                const boostedProgress = Math.min(100, g.progress + (extraSaving > 0 ? (extraSaving / g.targetAmount) * 100 * 6 : 0));
                return (
                  <div key={g.id}>
                    <div className="flex justify-between">
                      <span className="font-mono text-xs text-foreground">{g.name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{Math.round(boostedProgress)}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-1">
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
            <p className="font-mono text-xs text-muted-foreground">No financial goals set</p>
          )}
        </DataCard>

        <DataCard title="Investment Growth Estimates">
          {investments.length > 0 ? (
            <div className="space-y-2">
              {investments.map(inv => (
                <div key={inv.id} className="flex justify-between items-center p-2 border border-border rounded-sm">
                  <div>
                    <span className="font-mono text-xs text-foreground">{inv.name}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-2">{inv.type === 'stock' ? '📈' : '📊'}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs text-success">₹{Math.round(inv.futureValue).toLocaleString('en-IN')}</span>
                    <span className="font-mono text-[10px] text-muted-foreground block">+₹{Math.round(inv.gain).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground">No investments tracked</p>
          )}
        </DataCard>
      </div>
    </div>
  );
}
