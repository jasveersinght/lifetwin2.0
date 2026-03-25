import { useApp } from '@/context/AppContext';
import { getBadges, getSmartReward } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';
import { Trophy, Sparkles } from 'lucide-react';

export default function Rewards() {
  const { data } = useApp();
  const badges = getBadges(data);
  const smartReward = getSmartReward(data);
  const earned = badges.filter(b => b.earned).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white tracking-tight">Rewards</h1>
        <p className="font-display text-sm text-slate-400 mt-1">Earn badges and unlock smart AI rewards</p>
      </div>

      <DataCard title={`Badges · ${earned} of ${badges.length} earned`} glowColor="primary" icon={<Trophy size={14} />}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className={`relative flex flex-col items-center p-5 rounded-2xl border transition-all duration-300 ${
                badge.earned
                  ? 'border-primary/50 bg-primary/10 shadow-[0_0_25px_hsl(var(--primary)/0.15)] hover:scale-105 hover:shadow-[0_0_35px_hsl(var(--primary)/0.3)]'
                  : 'border-slate-700/50 bg-slate-800/50 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 hover:border-slate-600/50 transition-all'
              }`}
            >
              {badge.earned && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground text-[10px] font-bold">✓</span>
                </div>
              )}
              <span className="text-3xl mb-2.5">{badge.icon}</span>
              <span className="font-display text-sm font-semibold text-white text-center leading-tight">{badge.name}</span>
              <span className="font-mono text-[10.5px] text-slate-400 text-center mt-2 leading-relaxed">{badge.description}</span>
            </motion.div>
          ))}
        </div>
      </DataCard>

      <DataCard title="Smart AI Rewards" glowColor="accent" icon={<Sparkles size={14} />}>
        {smartReward ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 border border-success/30 bg-success/10 rounded-2xl shadow-[0_0_30px_hsl(var(--success)/0.1)] relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-success/20 border border-success/30 flex items-center justify-center shrink-0 shadow-inner">
                <span className="text-xl">🎉</span>
              </div>
              <div>
                <p className="font-display text-base font-medium text-white">{smartReward}</p>
                <p className="font-mono text-xs text-success mt-1.5 uppercase tracking-widest font-semibold">AI-generated reward</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="p-6 rounded-2xl border border-slate-700/50 bg-slate-800/50">
            <p className="font-display text-sm text-slate-400 mb-4">
              Improve both spending control AND healthy habits to unlock a smart reward.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                <p className="font-mono text-[11px] text-muted-foreground">Balance must be positive</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                <p className="font-mono text-[11px] text-muted-foreground">Healthy days must exceed junk days</p>
              </div>
            </div>
          </div>
        )}
      </DataCard>
    </div>
  );
}
