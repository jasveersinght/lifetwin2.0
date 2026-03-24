import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Target, Trophy, SlidersHorizontal, User } from 'lucide-react';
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
      <aside className="fixed left-0 top-0 h-full w-16 lg:w-56 border-r border-border bg-card flex flex-col z-50">
        <div className="p-3 lg:p-4 border-b border-border">
          <h1 className="font-mono text-sm lg:text-base font-semibold text-gradient-primary hidden lg:block tracking-tight">
            LIFETWIN.AI
          </h1>
          <span className="font-mono text-xs font-semibold text-primary lg:hidden block text-center">LT</span>
        </div>
        <nav className="flex-1 py-2">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 lg:px-4 py-2.5 mx-1 lg:mx-2 rounded-sm text-sm transition-all duration-200
                ${isActive
                  ? 'bg-muted text-primary border border-primary/20 glow-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
                }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              <span className="hidden lg:block font-mono text-xs tracking-wide uppercase">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 lg:p-4 border-t border-border">
          <span className="font-mono text-[10px] text-muted-foreground hidden lg:block">v1.0.0 · LOCAL</span>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-16 lg:ml-56 flex-1 min-h-screen">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="p-4 lg:p-6 max-w-7xl"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
