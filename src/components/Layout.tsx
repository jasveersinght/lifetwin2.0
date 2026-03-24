import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Target, Trophy, SlidersHorizontal, User, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/rewards', icon: Trophy, label: 'Rewards' },
  { to: '/simulator', icon: SlidersHorizontal, label: 'Simulator' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-16 lg:w-60 border-r border-border bg-card/50 backdrop-blur-xl flex flex-col z-50">
        <div className="p-3 lg:px-5 lg:py-4 border-b border-border">
          <div className="hidden lg:flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Zap size={14} className="text-primary" />
            </div>
            <span className="font-display text-sm font-semibold text-gradient-primary tracking-tight">
              LifeTwin AI
            </span>
          </div>
          <div className="lg:hidden flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Zap size={14} className="text-primary" />
            </div>
          </div>
        </div>
        <nav className="flex-1 py-3 px-2 lg:px-3 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200
                ${isActive
                  ? 'bg-primary/10 text-primary border border-primary/15 shadow-[0_0_12px_hsl(185_100%_50%/0.06)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent'
                }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              <span className="hidden lg:block font-mono text-[11px] tracking-wide uppercase font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 lg:px-5 lg:py-4 border-t border-border">
          <span className="font-mono text-[10px] text-muted-foreground/50 hidden lg:block">v1.0 · local mode</span>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-16 lg:ml-60 flex-1 min-h-screen">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="p-5 lg:p-8 max-w-6xl"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
