import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface DataCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  glowColor?: 'primary' | 'secondary' | 'accent';
  icon?: ReactNode;
  action?: ReactNode;
}

export default function DataCard({ title, children, className = '', glowColor, icon, action }: DataCardProps) {
  const glowClass = glowColor === 'primary' ? 'border-primary/20 shadow-[0_4px_24px_-8px_hsl(var(--primary)/0.2)] hover:border-primary/40 hover:shadow-[0_8px_32px_-8px_hsl(var(--primary)/0.3)]' :
    glowColor === 'secondary' ? 'border-secondary/20 shadow-[0_4px_24px_-8px_hsl(var(--secondary)/0.2)] hover:border-secondary/40 hover:shadow-[0_8px_32px_-8px_hsl(var(--secondary)/0.3)]' :
    glowColor === 'accent' ? 'border-accent/20 shadow-[0_4px_24px_-8px_hsl(var(--accent)/0.2)] hover:border-accent/40 hover:shadow-[0_8px_32px_-8px_hsl(var(--accent)/0.3)]' : 'border-slate-700/50 hover:border-slate-600/50 hover:shadow-xl hover:shadow-black/20';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className={`glass-card rounded-2xl p-6 ${glowClass} border transition-all duration-300 relative overflow-hidden group ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          <h3 className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-medium">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </motion.div>
  );
}
