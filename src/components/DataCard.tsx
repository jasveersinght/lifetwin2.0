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
  const glowClass = glowColor === 'primary' ? 'border-glow-primary hover:glow-primary' :
    glowColor === 'secondary' ? 'border-secondary/15 hover:border-secondary/35 hover:glow-secondary' :
    glowColor === 'accent' ? 'border-accent/15 hover:border-accent/35 hover:glow-accent' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className={`bg-card/80 backdrop-blur-sm border border-border rounded-xl p-5 ${glowClass} transition-[border-color,box-shadow] duration-300 ${className}`}
    >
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
