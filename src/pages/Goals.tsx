import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { getFinancialGoalProgress, getHealthGoalProgress, getBalance, getHealthStats, getTotalIncome, getTotalExpenses } from '@/lib/calculations';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target, Heart, Plus, Trash2, Sparkles, TrendingUp, Trophy,
  CheckCircle2, AlertTriangle, PartyPopper, Zap, ArrowUpRight,
  Calendar, Star, Gift, Brain, Shield, X, ChevronDown,
} from 'lucide-react';

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function Goals() {
  const { data, addFinancialGoal, deleteFinancialGoal, addHealthGoal, deleteHealthGoal, addHealthEntry } = useApp();
  const finGoals = getFinancialGoalProgress(data);
  const healthGoals = getHealthGoalProgress(data);
  const balance = getBalance(data);
  const { healthy, junk } = getHealthStats(data);
  const totalIncome = getTotalIncome(data);
  const monthlyExp = getTotalExpenses(data, 'monthly');

  // Overall progress
  const allFinProgress = finGoals.length > 0 ? finGoals.reduce((s, g) => s + g.progress, 0) / finGoals.length : 0;
  const allHealthProgress = healthGoals.length > 0 ? healthGoals.reduce((s, g) => s + g.progress, 0) / healthGoals.length : 0;
  const overallProgress = Math.round(
    (finGoals.length + healthGoals.length) > 0
      ? (allFinProgress * finGoals.length + allHealthProgress * healthGoals.length) / (finGoals.length + healthGoals.length)
      : 0
  );

  // AI message
  const aiMsg = overallProgress >= 80 ? "Outstanding progress! You're on track to finish ahead of schedule." :
    overallProgress >= 50 ? `You're ${overallProgress}% on track. Increase savings slightly to finish early.` :
    overallProgress > 0 ? "Keep pushing! Small consistent steps will compound over time." :
    "Set your first goal and start building momentum today.";

  // Daily savings rate
  const dailySavings = Math.max(0, (totalIncome - monthlyExp) / 30);

  // Modal state
  const [showModal, setShowModal] = useState<'none' | 'financial' | 'health'>('none');
  const [finName, setFinName] = useState('');
  const [finTarget, setFinTarget] = useState('');
  const [finDeadline, setFinDeadline] = useState('');
  const [hName, setHName] = useState('');
  const [hTarget, setHTarget] = useState('');
  const [hMonth, setHMonth] = useState(new Date().toISOString().slice(0, 7));

  const submitFin = (e: React.FormEvent) => {
    e.preventDefault();
    if (finName && finTarget && finDeadline) {
      addFinancialGoal({ name: finName, targetAmount: Number(finTarget), deadline: finDeadline });
      setFinName(''); setFinTarget(''); setFinDeadline(''); setShowModal('none');
    }
  };

  const submitHealth = (e: React.FormEvent) => {
    e.preventDefault();
    if (hName && hTarget) {
      addHealthGoal({ name: hName, targetDays: Number(hTarget), month: hMonth });
      setHName(''); setHTarget(''); setShowModal('none');
    }
  };

  const inputClass = 'w-full bg-[#1a1a2e] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#9d4edd]/50 transition-colors';

  return (
    <div className="space-y-8 pb-10">

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} className="relative rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1145] via-[#0f172a] to-[#0c1426]" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#9d4edd]/15 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[200px] bg-[#48cae4]/10 blur-[100px] rounded-full" />

        <div className="relative z-10 p-8 md:p-10">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#48cae4] font-semibold mb-3 flex items-center gap-2">
                <Target size={14} /> Goal Progress
              </p>
              <div className="flex items-end gap-3">
                <span className="text-6xl md:text-7xl font-bold text-white tracking-tighter leading-none">{overallProgress}%</span>
                <span className="text-lg text-slate-400 font-medium mb-2">overall</span>
              </div>
              <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">{aiMsg}</p>

              {/* Mini progress bars */}
              <div className="flex items-center gap-6 mt-5">
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#9d4edd] to-[#c77dff] rounded-full" style={{ width: `${Math.min(100, allFinProgress)}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider">Finance {Math.round(allFinProgress)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#48cae4] to-[#90e0ef] rounded-full" style={{ width: `${Math.min(100, allHealthProgress)}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider">Health {Math.round(allHealthProgress)}%</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex items-center gap-3 mt-6 flex-wrap">
                <button onClick={() => setShowModal('financial')} className="flex items-center gap-2 bg-gradient-to-r from-[#9d4edd] to-[#7b2ff7] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform">
                  <Plus size={14} /> Create Goal
                </button>
                <button onClick={() => addHealthEntry({ type: 'healthy', date: new Date().toISOString() })} className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform">
                  <Heart size={14} /> Log Healthy Day
                </button>
              </div>
            </div>

            {/* Right: Big ring */}
            <div className="shrink-0">
              <div className="relative w-40 h-40">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke="url(#goalGrad)" strokeWidth="8"
                    strokeDasharray={`${(overallProgress / 100) * 326.7} 326.7`} strokeLinecap="round" />
                  <defs>
                    <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#9d4edd" />
                      <stop offset="100%" stopColor="#48cae4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white tabular-nums">{overallProgress}%</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Complete</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 2. FINANCIAL GOALS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.1 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#9d4edd]/10 border border-[#9d4edd]/20 flex items-center justify-center text-[#9d4edd]"><Target size={14} /></div>
            <h2 className="text-base font-bold text-white">Financial Goals</h2>
            <span className="text-[10px] text-slate-500 bg-white/5 rounded-full px-2 py-0.5">{finGoals.length}</span>
          </div>
          <button onClick={() => setShowModal('financial')} className="flex items-center gap-1.5 text-[10px] font-semibold text-[#9d4edd] hover:text-white transition-colors uppercase tracking-widest">
            <Plus size={12} /> Add Goal
          </button>
        </div>

        {finGoals.length > 0 ? (
          <div className="space-y-4">
            {finGoals.map((g, i) => {
              const daysLeft = Math.max(0, Math.ceil((new Date(g.deadline).getTime() - Date.now()) / 86400000));
              const savedSoFar = Math.max(0, balance);
              const remaining = Math.max(0, g.targetAmount - savedSoFar);
              const dailyNeeded = daysLeft > 0 ? Math.ceil(remaining / daysLeft) : 0;
              const status: 'completed' | 'on_track' | 'at_risk' = g.progress >= 100 ? 'completed' : dailySavings >= dailyNeeded ? 'on_track' : 'at_risk';
              // What-if simulation
              const extraPerDay = 200;
              const newDaysToFinish = dailySavings + extraPerDay > 0 ? Math.ceil(remaining / (dailySavings + extraPerDay)) : 999;
              const daysSaved = Math.max(0, daysLeft - newDaysToFinish);
              const badge = g.targetAmount >= 50000 ? 'Wealth Builder' : g.targetAmount >= 10000 ? 'Smart Saver' : 'First Step';

              return (
                <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6 group hover:border-[#9d4edd]/15 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-white">{g.name}</h3>
                        <StatusBadge status={status} />
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500">
                        <span>₹{g.targetAmount.toLocaleString('en-IN')} target</span>
                        <span className="flex items-center gap-1"><Calendar size={10} />{daysLeft} days left</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white tabular-nums">{Math.round(g.progress)}%</span>
                      <button onClick={() => deleteFinancialGoal(g.id)} className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <GlowProgress value={g.progress} gradient="from-[#9d4edd] to-[#c77dff]" glow="shadow-[0_0_12px_rgba(157,78,221,0.3)]" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                    {/* AI Insight */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Brain size={12} className="text-[#48cae4]" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">AI Insight</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {status === 'completed' ? '🎉 Goal completed! Time to set a bigger target.' :
                         status === 'on_track' ? `Save ₹${dailyNeeded.toLocaleString('en-IN')}/day to stay on track.` :
                         `⚠️ You need ₹${dailyNeeded.toLocaleString('en-IN')}/day. Currently saving ₹${Math.round(dailySavings).toLocaleString('en-IN')}/day.`}
                      </p>
                    </div>

                    {/* What-If */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Zap size={12} className="text-amber-400" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">What If</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Save ₹{extraPerDay}/day extra → <span className="text-emerald-400 font-semibold">Finish {daysSaved} days earlier</span>
                      </p>
                    </div>

                    {/* Reward */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Trophy size={12} className="text-amber-400" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Reward</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Complete → <span className="text-amber-300 font-semibold">"{badge}" badge</span>
                      </p>
                      <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full" style={{ width: `${Math.min(100, g.progress)}%` }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <EmptyState type="financial" onAdd={() => setShowModal('financial')} />
        )}
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 3. HEALTH GOALS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#48cae4]/10 border border-[#48cae4]/20 flex items-center justify-center text-[#48cae4]"><Heart size={14} /></div>
            <h2 className="text-base font-bold text-white">Health Goals</h2>
            <span className="text-[10px] text-slate-500 bg-white/5 rounded-full px-2 py-0.5">{healthGoals.length}</span>
          </div>
          <button onClick={() => setShowModal('health')} className="flex items-center gap-1.5 text-[10px] font-semibold text-[#48cae4] hover:text-white transition-colors uppercase tracking-widest">
            <Plus size={12} /> Add Goal
          </button>
        </div>

        {healthGoals.length > 0 ? (
          <div className="space-y-4">
            {healthGoals.map((g, i) => {
              const daysInMonth = new Date(Number(g.month.split('-')[0]), Number(g.month.split('-')[1]), 0).getDate();
              const daysPassed = new Date().getDate();
              const daysLeft = Math.max(0, daysInMonth - daysPassed);
              const neededPerWeek = daysLeft > 0 ? Math.ceil(((g.targetDays - healthy) / daysLeft) * 7) : 0;
              const status: 'completed' | 'on_track' | 'at_risk' = g.progress >= 100 ? 'completed' : healthy >= (g.targetDays * daysPassed / daysInMonth) ? 'on_track' : 'at_risk';
              const badge = g.targetDays >= 25 ? 'Wellness Champion' : g.targetDays >= 15 ? 'Health Warrior' : 'Getting Started';
              const extraDays = 3;
              const newProgress = Math.min(100, ((healthy + extraDays) / g.targetDays) * 100);

              return (
                <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6 group hover:border-[#48cae4]/15 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-white">{g.name}</h3>
                        <StatusBadge status={status} />
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500">
                        <span>{g.targetDays} healthy days target</span>
                        <span>{g.month}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white tabular-nums">{healthy}/{g.targetDays}</span>
                      <button onClick={() => deleteHealthGoal(g.id)} className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
                    </div>
                  </div>

                  {/* Progress */}
                  <GlowProgress value={g.progress} gradient="from-[#48cae4] to-[#90e0ef]" glow="shadow-[0_0_12px_rgba(72,202,228,0.3)]" />

                  {/* Mini tracker */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> <span className="text-slate-400">{healthy} healthy</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-rose-400" /> <span className="text-slate-400">{junk} junk</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                    {/* AI Insight */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Brain size={12} className="text-[#48cae4]" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">AI Insight</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {status === 'completed' ? '🎉 Amazing! You hit your health goal this month!' :
                         `You need ${Math.max(0, neededPerWeek)} healthy days/week to stay on track.`}
                      </p>
                    </div>

                    {/* What-If */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Zap size={12} className="text-amber-400" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">What If</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Eat healthy {extraDays} more days → <span className="text-emerald-400 font-semibold">{Math.round(newProgress)}% progress</span>
                      </p>
                    </div>

                    {/* Reward */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Trophy size={12} className="text-amber-400" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Reward</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Complete → <span className="text-amber-300 font-semibold">"{badge}" badge</span>
                      </p>
                      <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full" style={{ width: `${Math.min(100, g.progress)}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Action */}
                  <div className="flex items-center gap-2 mt-4">
                    <button onClick={() => addHealthEntry({ type: 'healthy', date: new Date().toISOString() })}
                      className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5 hover:bg-emerald-500/20 transition-colors">
                      🥗 Ate Healthy
                    </button>
                    <button onClick={() => addHealthEntry({ type: 'junk', date: new Date().toISOString() })}
                      className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-1.5 hover:bg-rose-500/20 transition-colors">
                      🍔 Ate Junk
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <EmptyState type="health" onAdd={() => setShowModal('health')} />
        )}
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* MODALS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showModal !== 'none' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowModal('none')}
          >
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-[#12121a] border border-white/10 w-full max-w-md p-6 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.5)] relative"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setShowModal('none')} className="absolute top-5 right-5 text-slate-400 hover:text-white"><X size={18} /></button>

              {showModal === 'financial' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-[#9d4edd]/10 border border-[#9d4edd]/20 flex items-center justify-center text-[#9d4edd]"><Target size={16} /></div>
                    <h3 className="text-lg font-bold text-white">New Financial Goal</h3>
                  </div>
                  <form onSubmit={submitFin} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Goal Name</label>
                      <input value={finName} onChange={e => setFinName(e.target.value)} placeholder="e.g. Emergency Fund" className={inputClass} required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Target (₹)</label>
                        <input value={finTarget} onChange={e => setFinTarget(e.target.value)} type="number" placeholder="50000" className={inputClass} required />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Deadline</label>
                        <input value={finDeadline} onChange={e => setFinDeadline(e.target.value)} type="date" className={inputClass} required />
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-[#9d4edd] to-[#7b2ff7] text-white font-bold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-[#9d4edd]/20 mt-2">Create Goal</button>
                  </form>
                </div>
              )}

              {showModal === 'health' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-[#48cae4]/10 border border-[#48cae4]/20 flex items-center justify-center text-[#48cae4]"><Heart size={16} /></div>
                    <h3 className="text-lg font-bold text-white">New Health Goal</h3>
                  </div>
                  <form onSubmit={submitHealth} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Goal Name</label>
                      <input value={hName} onChange={e => setHName(e.target.value)} placeholder="e.g. Eat Clean Challenge" className={inputClass} required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Target Days</label>
                        <input value={hTarget} onChange={e => setHTarget(e.target.value)} type="number" placeholder="20" className={inputClass} required />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block">Month</label>
                        <input value={hMonth} onChange={e => setHMonth(e.target.value)} type="month" className={inputClass} />
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-[#48cae4] to-[#00b4d8] text-white font-bold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-[#48cae4]/20 mt-2">Create Goal</button>
                  </form>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/* SUB-COMPONENTS */
/* ═══════════════════════════════════════════════════════════ */

function GlowProgress({ value, gradient, glow }: { value: number; gradient: string; glow: string }) {
  return (
    <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
        className={`h-full bg-gradient-to-r ${gradient} rounded-full ${glow}`}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: 'completed' | 'on_track' | 'at_risk' }) {
  const config = {
    completed: { icon: <PartyPopper size={10} />, label: 'Completed', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    on_track: { icon: <CheckCircle2 size={10} />, label: 'On Track', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    at_risk: { icon: <AlertTriangle size={10} />, label: 'At Risk', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${c.cls}`}>
      {c.icon} {c.label}
    </span>
  );
}

function EmptyState({ type, onAdd }: { type: 'financial' | 'health'; onAdd: () => void }) {
  return (
    <div className="bg-[#12121a]/80 border border-white/5 rounded-2xl p-10 text-center">
      <div className={`w-14 h-14 rounded-2xl ${type === 'financial' ? 'bg-[#9d4edd]/10 border-[#9d4edd]/20 text-[#9d4edd]' : 'bg-[#48cae4]/10 border-[#48cae4]/20 text-[#48cae4]'} border flex items-center justify-center mx-auto mb-4`}>
        {type === 'financial' ? <Target size={24} /> : <Heart size={24} />}
      </div>
      <p className="text-sm font-medium text-white mb-1">No {type} goals yet</p>
      <p className="text-xs text-slate-500 mb-5">Create your first goal and start tracking progress.</p>
      <button onClick={onAdd} className={`inline-flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-full text-white shadow-lg hover:scale-105 active:scale-95 transition-transform ${type === 'financial' ? 'bg-gradient-to-r from-[#9d4edd] to-[#7b2ff7]' : 'bg-gradient-to-r from-[#48cae4] to-[#00b4d8]'}`}>
        <Plus size={14} /> Create {type === 'financial' ? 'Financial' : 'Health'} Goal
      </button>
    </div>
  );
}
