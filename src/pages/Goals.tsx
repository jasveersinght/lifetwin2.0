import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { getFinancialGoalProgress, getHealthGoalProgress } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';

export default function Goals() {
  const { data, addFinancialGoal, deleteFinancialGoal, addHealthGoal, deleteHealthGoal } = useApp();
  const finGoals = getFinancialGoalProgress(data);
  const healthGoals = getHealthGoalProgress(data);

  const [showFinForm, setShowFinForm] = useState(false);
  const [showHealthForm, setShowHealthForm] = useState(false);
  const [finName, setFinName] = useState('');
  const [finTarget, setFinTarget] = useState('');
  const [finDeadline, setFinDeadline] = useState('');
  const [hName, setHName] = useState('');
  const [hTarget, setHTarget] = useState('');
  const [hMonth, setHMonth] = useState(new Date().toISOString().slice(0, 7));

  return (
    <div className="space-y-6">
      <h1 className="font-mono text-xl font-semibold text-foreground tracking-tight">Goals</h1>

      <DataCard title="Financial Goals" glowColor="secondary">
        <div className="space-y-3">
          {finGoals.map(g => (
            <div key={g.id} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-xs text-foreground">{g.name}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">₹{g.targetAmount.toLocaleString('en-IN')} · {g.deadline}</span>
                </div>
                <ProgressBar value={g.progress} color="secondary" />
              </div>
              <button onClick={() => deleteFinancialGoal(g.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={14} /></button>
            </div>
          ))}
          {finGoals.length === 0 && <p className="font-mono text-xs text-muted-foreground">No financial goals yet</p>}

          {showFinForm ? (
            <form onSubmit={e => { e.preventDefault(); if (finName && finTarget && finDeadline) { addFinancialGoal({ name: finName, targetAmount: Number(finTarget), deadline: finDeadline }); setFinName(''); setFinTarget(''); setFinDeadline(''); setShowFinForm(false); } }} className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <input value={finName} onChange={e => setFinName(e.target.value)} placeholder="Goal name" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground flex-1 min-w-[120px]" />
              <input value={finTarget} onChange={e => setFinTarget(e.target.value)} type="number" placeholder="Target ₹" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground w-24" />
              <input value={finDeadline} onChange={e => setFinDeadline(e.target.value)} type="date" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground" />
              <button type="submit" className="border border-primary/30 text-primary rounded-sm px-3 py-1 font-mono text-xs hover:bg-primary/10 transition-colors">Add</button>
            </form>
          ) : (
            <button onClick={() => setShowFinForm(true)} className="flex items-center gap-1 text-primary font-mono text-xs hover:underline"><Plus size={12} /> Add Goal</button>
          )}
        </div>
      </DataCard>

      <DataCard title="Health Goals" glowColor="accent">
        <div className="space-y-3">
          {healthGoals.map(g => (
            <div key={g.id} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-xs text-foreground">{g.name}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{g.targetDays} days · {g.month}</span>
                </div>
                <ProgressBar value={g.progress} color="accent" />
              </div>
              <button onClick={() => deleteHealthGoal(g.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={14} /></button>
            </div>
          ))}
          {healthGoals.length === 0 && <p className="font-mono text-xs text-muted-foreground">No health goals yet</p>}

          {showHealthForm ? (
            <form onSubmit={e => { e.preventDefault(); if (hName && hTarget) { addHealthGoal({ name: hName, targetDays: Number(hTarget), month: hMonth }); setHName(''); setHTarget(''); setShowHealthForm(false); } }} className="flex flex-wrap gap-2 pt-2 border-t border-border">
              <input value={hName} onChange={e => setHName(e.target.value)} placeholder="Goal name" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground flex-1 min-w-[120px]" />
              <input value={hTarget} onChange={e => setHTarget(e.target.value)} type="number" placeholder="Target days" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground w-24" />
              <input value={hMonth} onChange={e => setHMonth(e.target.value)} type="month" className="bg-muted border border-border rounded-sm px-2 py-1 font-mono text-xs text-foreground" />
              <button type="submit" className="border border-accent/30 text-accent rounded-sm px-3 py-1 font-mono text-xs hover:bg-accent/10 transition-colors">Add</button>
            </form>
          ) : (
            <button onClick={() => setShowHealthForm(true)} className="flex items-center gap-1 text-accent font-mono text-xs hover:underline"><Plus size={12} /> Add Goal</button>
          )}
        </div>
      </DataCard>
    </div>
  );
}

function ProgressBar({ value, color }: { value: number; color: 'primary' | 'secondary' | 'accent' }) {
  const bgClass = color === 'secondary' ? 'bg-secondary' : color === 'accent' ? 'bg-accent' : 'bg-primary';
  return (
    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className={`h-full ${bgClass} rounded-full`}
      />
      <span className="font-mono text-[10px] text-muted-foreground mt-0.5 block">{Math.round(value)}%</span>
    </div>
  );
}
