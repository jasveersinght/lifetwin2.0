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
        <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Rewards</h1>
        <p className="font-mono text-[11px] text-muted-foreground mt-1">Earn badges and unlock smart AI rewards</p>
      </div>

      <DataCard title={`Badges · ${earned} of ${badges.length} earned`} glowColor="primary" icon={<Trophy size={14} />}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className={`relative flex flex-col items-center p-4 rounded-xl border transition-all duration-300 ${
                badge.earned
                  ? 'border-primary/20 bg-primary/5 glow-primary'
                  : 'border-border bg-muted/20 opacity-35 grayscale'
              }`}
            >
              {badge.earned && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground text-[10px] font-bold">✓</span>
                </div>
              )}
              <span className="text-3xl mb-2.5">{badge.icon}</span>
              <span className="font-mono text-xs font-semibold text-foreground text-center leading-tight">{badge.name}</span>
              <span className="font-mono text-[10px] text-muted-foreground text-center mt-1.5 leading-relaxed">{badge.description}</span>
            </motion.div>
          ))}
        </div>
      </DataCard>

      <DataCard title="Smart AI Rewards" glowColor="accent" icon={<Sparkles size={14} />}>
        {smartReward ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 border border-success/15 bg-success/5 rounded-xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center shrink-0">
                <span className="text-lg">🎉</span>
              </div>
              <div>
                <p className="font-mono text-sm font-medium text-foreground">{smartReward}</p>
                <p className="font-mono text-[10px] text-success mt-1">AI-generated reward</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="p-5 rounded-xl border border-border bg-muted/20">
            <p className="font-mono text-xs text-muted-foreground mb-3">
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
