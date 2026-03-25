import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Target, Trophy, SlidersHorizontal, User, Zap, Bell, Search, Utensils, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import ChatWidget from '@/components/ChatWidget';
import { useApp } from '@/context/AppContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/diet-planner', icon: Utensils, label: 'Diet' },
  { to: '/skincare', icon: Sparkles, label: 'Skincare' },
  { to: '/rewards', icon: Trophy, label: 'Rewards' },
  { to: '/simulator', icon: SlidersHorizontal, label: 'Simulator' },
];

export default function Layout() {
  const { data } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-background font-display text-foreground selection:bg-primary/20 pb-16 md:pb-0 relative overflow-x-hidden">
      {/* Background ambient glow matching LaunchDarkly theme */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[150px] rounded-full pointer-events-none z-0" />
      
      {/* Top Floating Navigation Pill */}
      <div className="sticky top-4 lg:top-6 z-50 w-full px-4 flex justify-center transition-all">
        <header className="w-full max-w-6xl h-14 bg-[#1e1e24]/80 backdrop-blur-3xl border border-white/10 rounded-full flex items-center justify-between px-6 shadow-2xl">
          
          {/* Left: Logo */}
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-white tracking-tight flex items-center gap-2">
              LifeTwin<span className="text-primary"><Zap size={16} className="inline mb-0.5" fill="currentColor" /></span>
            </span>
          </div>
        
        {/* Center: Navigation */}
        <nav className="hidden md:flex items-center gap-2">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 py-1.5 px-3 rounded-full text-sm font-medium transition-all duration-300 relative ` +
                  (isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-white')
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="z-10 relative">{item.label}</span>
                    {isActive && (
                      <motion.div layoutId="nav-pill" className="absolute inset-0 bg-white/10 rounded-full -z-0" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
        </nav>
        
          {/* Right: Actions */}
          <div className="flex items-center gap-3 lg:gap-4">
            <div className="hidden lg:flex items-center gap-2 bg-[#2a2a32] border border-white/5 rounded-full py-1 px-3 shadow-inner">
              <span className="text-xs font-semibold text-slate-300 pr-1">Life Score</span>
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-[#9d4edd] to-[#48cae4] flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
                85
              </div>
            </div>

            <button className="text-slate-400 hover:text-white transition-colors p-1">
              <Bell className="w-4 h-4" />
            </button>

            <NavLink title="Profile" to="/profile" className="w-8 h-8 rounded-full overflow-hidden border border-white/10 hover:border-primary/50 transition-colors hover:scale-105 duration-300 shrink-0">
              <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(data?.profile?.name || 'User')}&background=09090b&color=fff`} alt="User" className="w-full h-full object-cover" />
            </NavLink>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1400px] mx-auto w-full relative z-10 pt-8 lg:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full h-full"
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 z-50 w-full h-16 bg-[#09090b]/90 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-2 pb-safe">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                isActive ? 'text-white' : 'text-slate-500 hover:text-slate-300'
              }`
            }
          >
            <item.icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Global Floating Chatbot */}
      <ChatWidget />
    </div>
  );
}
