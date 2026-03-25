import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { getFinancialGoalProgress, getHealthGoalProgress } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';
import { Plus, Trash2, Target, Heart } from 'lucide-react';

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
      <div>
        <h1 className="font-display text-3xl font-bold text-white tracking-tight">Goals</h1>
        <p className="font-display text-sm text-slate-400 mt-1">Track your financial and health targets</p>
      </div>

      <DataCard
        title="Financial Goals"
        glowColor="secondary"
        icon={<Target size={14} />}
        action={
          !showFinForm ? (
            <button onClick={() => setShowFinForm(true)} className="flex items-center gap-1 text-secondary font-mono text-[10px] uppercase tracking-wider hover:text-secondary/80 transition-colors">
              <Plus size={12} /> Add
            </button>
          ) : null
        }
      >
        <div className="space-y-4">
          {finGoals.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-display text-base font-semibold text-white">{g.name}</span>
                  <span className="font-mono text-xs text-slate-400 ml-3">₹{g.targetAmount.toLocaleString('en-IN')} · {g.deadline}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-bold text-secondary tabular-nums bg-secondary/10 px-2 py-0.5 rounded border border-secondary/20">{Math.round(g.progress)}%</span>
                  <button onClick={() => deleteFinancialGoal(g.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
                </div>
              </div>
              <ProgressBar value={g.progress} color="secondary" />
            </motion.div>
          ))}
          {finGoals.length === 0 && !showFinForm && <p className="font-mono text-xs text-muted-foreground py-2">No financial goals yet. Add one to start tracking!</p>}

          {showFinForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              onSubmit={e => { e.preventDefault(); if (finName && finTarget && finDeadline) { addFinancialGoal({ name: finName, targetAmount: Number(finTarget), deadline: finDeadline }); setFinName(''); setFinTarget(''); setFinDeadline(''); setShowFinForm(false); } }}
              className="flex flex-wrap gap-2.5 pt-3 border-t border-border"
            >
              <input value={finName} onChange={e => setFinName(e.target.value)} placeholder="Goal name" className="input-field flex-1 min-w-[120px]" />
              <input value={finTarget} onChange={e => setFinTarget(e.target.value)} type="number" placeholder="Target ₹" className="input-field w-28" />
              <input value={finDeadline} onChange={e => setFinDeadline(e.target.value)} type="date" className="input-field" />
              <button type="submit" className="bg-secondary/10 border border-secondary/30 text-secondary rounded-lg px-4 py-2 font-mono text-xs font-medium hover:bg-secondary/20 transition-all duration-200">Add</button>
              <button type="button" onClick={() => setShowFinForm(false)} className="btn-ghost">Cancel</button>
            </motion.form>
          )}
        </div>
      </DataCard>

      <DataCard
        title="Health Goals"
        glowColor="accent"
        icon={<Heart size={14} />}
        action={
          !showHealthForm ? (
            <button onClick={() => setShowHealthForm(true)} className="flex items-center gap-1 text-accent font-mono text-[10px] uppercase tracking-wider hover:text-accent/80 transition-colors">
              <Plus size={12} /> Add
            </button>
          ) : null
        }
      >
        <div className="space-y-4">
          {healthGoals.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-display text-base font-semibold text-white">{g.name}</span>
                  <span className="font-mono text-xs text-slate-400 ml-3">{g.targetDays} days · {g.month}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-bold text-accent tabular-nums bg-accent/10 px-2 py-0.5 rounded border border-accent/20">{Math.round(g.progress)}%</span>
                  <button onClick={() => deleteHealthGoal(g.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
                </div>
              </div>
              <ProgressBar value={g.progress} color="accent" />
            </motion.div>
          ))}
          {healthGoals.length === 0 && !showHealthForm && <p className="font-mono text-xs text-muted-foreground py-2">No health goals yet. Add one to start tracking!</p>}

          {showHealthForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              onSubmit={e => { e.preventDefault(); if (hName && hTarget) { addHealthGoal({ name: hName, targetDays: Number(hTarget), month: hMonth }); setHName(''); setHTarget(''); setShowHealthForm(false); } }}
              className="flex flex-wrap gap-2.5 pt-3 border-t border-border"
            >
              <input value={hName} onChange={e => setHName(e.target.value)} placeholder="Goal name" className="input-field flex-1 min-w-[120px]" />
              <input value={hTarget} onChange={e => setHTarget(e.target.value)} type="number" placeholder="Target days" className="input-field w-28" />
              <input value={hMonth} onChange={e => setHMonth(e.target.value)} type="month" className="input-field" />
              <button type="submit" className="bg-accent/10 border border-accent/30 text-accent rounded-lg px-4 py-2 font-mono text-xs font-medium hover:bg-accent/20 transition-all duration-200">Add</button>
              <button type="button" onClick={() => setShowHealthForm(false)} className="btn-ghost">Cancel</button>
            </motion.form>
          )}
        </div>
      </DataCard>
    </div>
  );
}

function ProgressBar({ value, color }: { value: number; color: 'primary' | 'secondary' | 'accent' }) {
  const bgClass = color === 'secondary' ? 'bg-gradient-to-r from-secondary/80 to-secondary shadow-[0_0_10px_hsl(var(--secondary)/0.5)]' : color === 'accent' ? 'bg-gradient-to-r from-accent/80 to-accent shadow-[0_0_10px_hsl(var(--accent)/0.5)]' : 'bg-gradient-to-r from-primary/80 to-primary shadow-[0_0_10px_hsl(var(--primary)/0.5)]';
  return (
    <div className="h-2.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className={`h-full ${bgClass} rounded-full`}
      />
    </div>
  );
}
