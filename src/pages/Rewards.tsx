import { useApp } from '@/context/AppContext';
import { getBadges, getSmartReward } from '@/lib/calculations';
import DataCard from '@/components/DataCard';
import { motion } from 'framer-motion';

export default function Rewards() {
  const { data } = useApp();
  const badges = getBadges(data);
  const smartReward = getSmartReward(data);
  const earned = badges.filter(b => b.earned).length;

  return (
    <div className="space-y-6">
      <h1 className="font-mono text-xl font-semibold text-foreground tracking-tight">Rewards</h1>

      <DataCard title={`Badges (${earned}/${badges.length} earned)`} glowColor="primary">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className={`flex flex-col items-center p-3 rounded-sm border transition-all duration-300 ${
                badge.earned
                  ? 'border-primary/30 bg-primary/5 glow-primary'
                  : 'border-border bg-muted/30 opacity-40'
              }`}
            >
              <span className="text-3xl mb-2">{badge.icon}</span>
              <span className="font-mono text-xs font-semibold text-foreground text-center">{badge.name}</span>
              <span className="font-mono text-[10px] text-muted-foreground text-center mt-1">{badge.description}</span>
              {badge.earned && <span className="font-mono text-[9px] text-primary mt-1">✓ EARNED</span>}
            </motion.div>
          ))}
        </div>
      </DataCard>

      <DataCard title="Smart AI Rewards" glowColor="accent">
        {smartReward ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 border border-success/20 bg-success/5 rounded-sm"
          >
            <p className="font-mono text-sm text-foreground">{smartReward}</p>
          </motion.div>
        ) : (
          <div className="p-4">
            <p className="font-mono text-xs text-muted-foreground">
              Improve both spending control AND healthy days to unlock a smart reward.
            </p>
            <div className="mt-3 space-y-1">
              <p className="font-mono text-[10px] text-muted-foreground">Requirements:</p>
              <p className="font-mono text-[10px] text-muted-foreground">• Balance must be positive</p>
              <p className="font-mono text-[10px] text-muted-foreground">• Healthy days &gt; Junk days</p>
            </div>
          </div>
        )}
      </DataCard>
    </div>
  );
}
