import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface DataCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  glowColor?: 'primary' | 'secondary' | 'accent';
}

export default function DataCard({ title, children, className = '', glowColor }: DataCardProps) {
  const glowClass = glowColor === 'primary' ? 'border-glow-primary' :
    glowColor === 'secondary' ? 'border-secondary/20 hover:border-secondary/40' :
    glowColor === 'accent' ? 'border-accent/20 hover:border-accent/40' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className={`bg-card border border-border rounded-sm p-4 ${glowClass} transition-all duration-300 ${className}`}
    >
      <h3 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-3">{title}</h3>
      {children}
    </motion.div>
  );
}
