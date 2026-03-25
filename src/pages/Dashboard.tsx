import { useApp } from '@/context/AppContext';
import {
  getLifeScore, getBalance, getTotalExpenses, getTotalInvestment, getTotalIncome,
  getHealthStats, getCategoryBreakdown, getBehaviorInsights, getStreak,
  getSmartReward, getDailyExpenseTrend, getHealthTrend,
} from '@/lib/calculations';
import ScoreRing from '@/components/ScoreRing';
import QuickActions, { useQuickAction } from '@/components/QuickActions';
import HealthDietAI from '@/components/HealthDietAI';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Heart, DollarSign, AlertTriangle,
  Flame, Wallet, Activity, Plus, ArrowUpRight, ArrowDownRight,
  Sparkles, Trophy, Zap, Star, Gift, Brain,
  UtensilsCrossed, ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis,
} from 'recharts';

const tooltipStyle = {
  background: 'rgba(15, 23, 42, 0.95)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '12px',
  fontSize: '11px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  color: '#fff',
};

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { data } = useApp();
  const { financeScore, healthScore, lifeScore } = getLifeScore(data);
  const balance = getBalance(data);
  const monthlyExp = getTotalExpenses(data, 'monthly');
  const totalIncome = getTotalIncome(data);
  const totalInv = getTotalInvestment(data);
  const { healthy, junk } = getHealthStats(data);
  const streak = getStreak(data);
  const insights = getBehaviorInsights(data);
  const smartReward = getSmartReward(data);
  const dailyTrend = getDailyExpenseTrend(data);
  const healthTrend = getHealthTrend(data);

  // Build recent activity feed (last 8 items)
  const recentActivity = [
    ...data.expenses.map(e => ({ type: 'expense' as const, label: e.category, amount: -e.amount, date: e.date })),
    ...(data.incomeEntries || []).map(e => ({ type: 'income' as const, label: e.source, amount: e.amount, date: e.date })),
    ...data.healthEntries.map(e => ({ type: 'health' as const, label: e.type === 'healthy' ? 'Healthy Meal' : 'Junk Food', amount: 0, date: e.date })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);

  // Future prediction data (30 days)
  const predictionData = Array.from({ length: 30 }, (_, i) => {
    const dayExp = monthlyExp / 30;
    const finTrend = Math.max(0, Math.min(100, financeScore + (Math.random() - 0.48) * 3 * (i / 30)));
    const hpTrend = Math.max(0, Math.min(100, healthScore + (Math.random() - 0.45) * 2 * (i / 30)));
    return { day: `D${i + 1}`, finance: Math.round(finTrend), health: Math.round(hpTrend) };
  });

  // AI message based on score
  const aiMessage = lifeScore >= 80 ? "You're in excellent balance — keep this momentum!" :
    lifeScore >= 60 ? "Good progress. A few tweaks and you'll be in the top tier." :
    lifeScore >= 40 ? "There's room to grow. Focus on consistency this week." :
    "Let's build some healthy habits together. Start small!";

  return (
    <QuickActions>
    <DashboardContent
      data={data} lifeScore={lifeScore} financeScore={financeScore} healthScore={healthScore}
      balance={balance} monthlyExp={monthlyExp} totalIncome={totalIncome} totalInv={totalInv}
      healthy={healthy} junk={junk} streak={streak} insights={insights} smartReward={smartReward}
      dailyTrend={dailyTrend} healthTrend={healthTrend} predictionData={predictionData}
      aiMessage={aiMessage} recentActivity={recentActivity}
    />
    </QuickActions>
  );
}

function DashboardContent({ data, lifeScore, financeScore, healthScore, balance, monthlyExp, totalIncome, totalInv, healthy, junk, streak, insights, smartReward, dailyTrend, healthTrend, predictionData, aiMessage, recentActivity }: any) {
  const { open } = useQuickAction();

  return (
    <div className="space-y-8 pb-10">
      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} className="relative rounded-3xl overflow-hidden">
        {/* Gradient BG */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1145] via-[#0f172a] to-[#0c1426]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#9d4edd]/15 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-[#48cae4]/10 blur-[100px] rounded-full" />

        <div className="relative z-10 p-8 md:p-10">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
            {/* Left: Score */}
            <div className="text-center md:text-left">
              <p className="text-xs uppercase tracking-[0.3em] text-[#48cae4] font-semibold mb-3 flex items-center gap-2 justify-center md:justify-start">
                <Sparkles size={14} /> Your Life Score
              </p>
              <div className="flex items-end gap-3 justify-center md:justify-start">
                <span className="text-7xl md:text-8xl font-bold text-white tracking-tighter leading-none">{lifeScore}</span>
                <span className="text-2xl text-slate-400 font-medium mb-2">/100</span>
              </div>
              <p className="text-sm text-slate-400 mt-3 max-w-sm leading-relaxed">{aiMessage}</p>

              {streak > 0 && (
                <div className="inline-flex items-center gap-1.5 mt-4 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5">
                  <Flame size={14} className="text-amber-400" />
                  <span className="text-xs font-bold text-amber-300 tabular-nums">{streak} day streak</span>
                </div>
              )}

              {/* Hero CTA Buttons */}
              <div className="flex items-center gap-3 mt-6 flex-wrap justify-center md:justify-start">
                <HeroBtn icon={<ArrowUpRight size={14} />} label="Add Income" color="from-emerald-500 to-teal-500" onClick={() => open('income')} />
                <HeroBtn icon={<ArrowDownRight size={14} />} label="Add Expense" color="from-rose-500 to-pink-500" onClick={() => open('expense')} />
                <HeroBtn icon={<UtensilsCrossed size={14} />} label="Log Meal" color="from-violet-500 to-purple-500" onClick={() => open('health')} />
              </div>
            </div>

            {/* Right: Score Ring */}
            <div className="shrink-0">
              <ScoreRing score={lifeScore} label="Life Score" size={180} color="hsl(280, 85%, 65%)" />
            </div>
          </div>
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 2. QUICK ACTION BAR */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.05 }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickPill icon={<DollarSign size={16} />} label="Income" glow="#10b981" onClick={() => open('income')} />
        <QuickPill icon={<Wallet size={16} />} label="Expense" glow="#f43f5e" onClick={() => open('expense')} />
        <QuickPill icon={<TrendingUp size={16} />} label="Investment" glow="#8b5cf6" onClick={() => open('investment')} />
        <QuickPill icon={<Heart size={16} />} label="Meal" glow="#ec4899" onClick={() => open('health')} />
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 3. STATS CARDS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.1 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassStatCard label="Life Score" value={lifeScore} suffix="/100" ring ringColor="hsl(280, 85%, 65%)" ringScore={lifeScore} />
        <GlassStatCard label="Finance Score" value={financeScore} suffix="/100" ring ringColor="hsl(217, 91%, 60%)" ringScore={financeScore} />
        <GlassStatCard label="Health Score" value={healthScore} suffix="/100" ring ringColor="hsl(300, 80%, 60%)" ringScore={healthScore} />
        <GlassStatCard label="Balance" value={`₹${Math.abs(balance).toLocaleString('en-IN')}`} prefix={balance >= 0 ? '+' : '-'} positive={balance >= 0} />
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 4. FUTURE PREDICTION GRAPH */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.15 }}>
        <div className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#9d4edd] to-[#48cae4] flex items-center justify-center text-white"><Activity size={16} /></div>
              <div>
                <h3 className="text-sm font-bold text-white">Future Prediction</h3>
                <p className="text-[10px] text-slate-500">Next 30 days trend</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[10px]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#9d4edd]" />Finance</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#48cae4]" />Health</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={predictionData}>
              <defs>
                <linearGradient id="finGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9d4edd" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#9d4edd" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="hpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#48cae4" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#48cae4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={{ stroke: '#1e293b' }} tickLine={false} interval={4} />
              <YAxis tick={{ fill: '#64748b', fontSize: 9 }} axisLine={{ stroke: '#1e293b' }} tickLine={false} domain={[0, 100]} width={30} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="finance" stroke="#9d4edd" fill="url(#finGrad)" strokeWidth={2} name="Finance" dot={false} />
              <Area type="monotone" dataKey="health" stroke="#48cae4" fill="url(#hpGrad)" strokeWidth={2} name="Health" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 5. KEY METRICS ROW */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.2 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={<DollarSign size={16} />} label="Total Income" value={`₹${totalIncome.toLocaleString('en-IN')}`} positive />
        <MetricCard icon={<TrendingDown size={16} />} label="Monthly Spend" value={`₹${monthlyExp.toLocaleString('en-IN')}`} />
        <MetricCard icon={<TrendingUp size={16} />} label="Invested" value={`₹${totalInv.toLocaleString('en-IN')}`} positive />
        <MetricCard icon={<Heart size={16} />} label="Healthy Days" value={`${healthy}/${healthy + junk}`} positive={healthy > junk} />
      </motion.section>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 6. RECENT ACTIVITY + HEALTH AI (2 columns) */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Recent Activity */}
        <motion.section {...fadeUp} transition={{ delay: 0.25 }} className="xl:col-span-3">
          <div className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300"><Zap size={14} /></div>
                <h3 className="text-sm font-bold text-white">Recent Activity</h3>
              </div>
              <button onClick={() => open('expense')} className="flex items-center gap-1.5 text-[10px] font-semibold text-[#48cae4] hover:text-white transition-colors uppercase tracking-widest">
                <Plus size={12} /> Add Transaction
              </button>
            </div>

            {recentActivity.length > 0 ? (
              <div className="space-y-2">
                {recentActivity.map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className="flex items-center justify-between py-3 px-4 rounded-xl bg-white/[0.02] border border-white/[0.03] hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        item.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' :
                        item.type === 'expense' ? 'bg-rose-500/10 text-rose-400' :
                        item.label === 'Junk Food' ? 'bg-orange-500/10 text-orange-400' : 'bg-blue-500/10 text-blue-400'
                      }`}>
                        {item.type === 'income' ? <ArrowUpRight size={14} /> : item.type === 'expense' ? <ArrowDownRight size={14} /> : <Heart size={14} />}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-white capitalize">{item.label}</p>
                        <p className="text-[10px] text-slate-500">{new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</p>
                      </div>
                    </div>
                    {item.amount !== 0 && (
                      <span className={`text-sm font-bold tabular-nums ${item.amount > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.amount > 0 ? '+' : ''}₹{Math.abs(item.amount).toLocaleString('en-IN')}
                      </span>
                    )}
                    {item.type === 'health' && (
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        item.label === 'Healthy Meal' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>{item.label === 'Healthy Meal' ? '✓ Healthy' : '✗ Junk'}</span>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-xs text-slate-500">No activity yet. Start logging transactions!</p>
              </div>
            )}
          </div>
        </motion.section>

        {/* Health AI Panel */}
        <motion.section {...fadeUp} transition={{ delay: 0.3 }} className="xl:col-span-2">
          <HealthDietAI />
        </motion.section>
      </div>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 7. AI INSIGHTS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {(insights.length > 0 || true) && (
        <motion.section {...fadeUp} transition={{ delay: 0.35 }}>
          <div className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white"><Brain size={14} /></div>
              <div>
                <h3 className="text-sm font-bold text-white">AI Insights</h3>
                <p className="text-[10px] text-slate-500">Personalized recommendations</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {insights.length > 0 ? insights.map((ins, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className={`flex items-start gap-3 p-4 rounded-xl border ${
                    ins.type === 'warning' ? 'border-rose-500/10 bg-rose-500/[0.03]' : 'border-[#48cae4]/10 bg-[#48cae4]/[0.03]'
                  }`}
                >
                  {ins.type === 'warning' ? <AlertTriangle size={14} className="text-rose-400 mt-0.5 shrink-0" /> : <Sparkles size={14} className="text-[#48cae4] mt-0.5 shrink-0" />}
                  <span className="text-xs text-slate-300 leading-relaxed">{ins.message}</span>
                </motion.div>
              )) : (
                <>
                  <InsightCard icon={<ShieldCheck size={14} />} color="emerald" text={`You have a savings ratio of ${totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0}% this month. ${balance > 0 ? 'Great job!' : 'Try cutting discretionary spending.'}`} />
                  <InsightCard icon={<Heart size={14} />} color="blue" text={`${healthy} healthy meals vs ${junk} junk this month. ${healthy > junk ? 'Excellent balance!' : 'Aim for more greens this week.'}`} />
                  <InsightCard icon={<TrendingUp size={14} />} color="purple" text={`₹${totalInv.toLocaleString('en-IN')} invested. ${totalInv > 0 ? 'Your portfolio is growing.' : 'Start with SIPs for steady growth.'}`} />
                  <InsightCard icon={<Flame size={14} />} color="amber" text={streak > 0 ? `${streak}-day streak! Consistency is your superpower.` : 'Log a healthy meal daily to build a streak.'} />
                </>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 8. REWARDS PANEL */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <motion.section {...fadeUp} transition={{ delay: 0.4 }}>
        <div className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white"><Trophy size={14} /></div>
            <div>
              <h3 className="text-sm font-bold text-white">Rewards & Achievements</h3>
              <p className="text-[10px] text-slate-500">Keep earning badges</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <RewardCard
              icon={<Star size={20} />}
              title={streak >= 7 ? '7-Day Warrior' : streak >= 3 ? '3-Day Starter' : 'First Step'}
              desc={streak >= 7 ? 'Achieved a full week of healthy habits!' : streak >= 3 ? '3 consecutive healthy days!' : 'Log your first healthy meal to earn this.'}
              unlocked={streak > 0}
              color="from-amber-400 to-orange-400"
            />
            <RewardCard
              icon={<DollarSign size={20} />}
              title={balance > 5000 ? 'Super Saver' : 'Budget Builder'}
              desc={balance > 0 ? `Saved ₹${balance.toLocaleString('en-IN')} this month!` : 'Spend less than you earn to unlock.'}
              unlocked={balance > 0}
              color="from-emerald-400 to-teal-400"
            />
            <RewardCard
              icon={<Gift size={20} />}
              title="Bonus Points"
              desc={smartReward || 'Complete more milestones to earn bonus rewards.'}
              unlocked={!!smartReward}
              color="from-violet-400 to-purple-400"
            />
          </div>
        </div>
      </motion.section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/* SUB-COMPONENTS */
/* ═══════════════════════════════════════════════════════════ */

function HeroBtn({ icon, label, color, onClick }: { icon: React.ReactNode; label: string; color: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 bg-gradient-to-r ${color} text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform`}>
      {icon} {label}
    </button>
  );
}

function QuickPill({ icon, label, glow, onClick }: { icon: React.ReactNode; label: string; glow: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex items-center justify-center gap-2.5 py-4 rounded-2xl bg-[#12121a]/80 backdrop-blur-xl border border-white/5 hover:border-white/15 transition-all duration-300 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at center, ${glow}15, transparent 70%)` }} />
      <span className="relative z-10 text-slate-300 group-hover:text-white transition-colors">{icon}</span>
      <span className="relative z-10 text-xs font-semibold text-slate-400 group-hover:text-white transition-colors">{label}</span>
    </button>
  );
}

function GlassStatCard({ label, value, suffix, prefix, positive, ring, ringColor, ringScore }: {
  label: string; value: string | number; suffix?: string; prefix?: string; positive?: boolean;
  ring?: boolean; ringColor?: string; ringScore?: number;
}) {
  return (
    <motion.div {...fadeUp}
      className="relative bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-5 overflow-hidden group hover:border-white/10 transition-all"
    >
      <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity" style={{ background: ringColor || '#9d4edd' }} />
      <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold mb-3">{label}</p>
      {ring && ringScore !== undefined ? (
        <div className="flex items-center gap-3">
          <ScoreRing score={ringScore} label="" size={48} color={ringColor || 'hsl(280,85%,65%)'} />
          <span className="text-2xl font-bold text-white tabular-nums">{value}<span className="text-sm text-slate-500 ml-0.5">{suffix}</span></span>
        </div>
      ) : (
        <span className={`text-2xl font-bold tabular-nums ${positive === false ? 'text-rose-400' : positive ? 'text-emerald-400' : 'text-white'}`}>
          {prefix && <span className="text-sm mr-0.5">{prefix}</span>}{value}
        </span>
      )}
    </motion.div>
  );
}

function MetricCard({ icon, label, value, positive }: { icon: React.ReactNode; label: string; value: string; positive?: boolean }) {
  return (
    <motion.div {...fadeUp}
      className="bg-[#12121a]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-5 group hover:border-white/10 transition-all relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>{icon}</div>
        <span className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-semibold">{label}</span>
      </div>
      <span className={`text-xl font-bold tracking-tight ${positive ? 'text-white' : 'text-white'}`}>{value}</span>
    </motion.div>
  );
}

function InsightCard({ icon, color, text }: { icon: React.ReactNode; color: string; text: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'border-emerald-500/10 bg-emerald-500/[0.03] text-emerald-400',
    blue: 'border-blue-500/10 bg-blue-500/[0.03] text-blue-400',
    purple: 'border-violet-500/10 bg-violet-500/[0.03] text-violet-400',
    amber: 'border-amber-500/10 bg-amber-500/[0.03] text-amber-400',
  };
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${colorMap[color]}`}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="text-xs text-slate-300 leading-relaxed">{text}</span>
    </div>
  );
}

function RewardCard({ icon, title, desc, unlocked, color }: { icon: React.ReactNode; title: string; desc: string; unlocked: boolean; color: string }) {
  return (
    <div className={`relative p-5 rounded-xl border overflow-hidden transition-all ${
      unlocked ? 'border-white/10 bg-white/[0.03]' : 'border-white/5 bg-white/[0.01] opacity-60'
    }`}>
      {unlocked && <div className="absolute -top-6 -right-6 w-16 h-16 rounded-full opacity-20 blur-xl" style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }} />}
      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-3 shadow-lg ${unlocked ? '' : 'grayscale opacity-50'}`}>
        {icon}
      </div>
      <p className="text-sm font-bold text-white mb-1">{title}</p>
      <p className="text-[11px] text-slate-400 leading-relaxed">{desc}</p>
      {unlocked && <span className="absolute top-4 right-4 text-[10px] font-bold text-emerald-400 uppercase tracking-widest">✓ Unlocked</span>}
    </div>
  );
}
