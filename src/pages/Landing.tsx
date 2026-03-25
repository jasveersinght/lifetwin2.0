import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, Zap, ShieldCheck } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background font-display selection:bg-primary/20 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Glows (LaunchDarkly Orb Style) */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/20 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/15 blur-[120px] rounded-full pointer-events-none" />

      {/* Floating Header Navbar Simulation */}
      <div className="w-full flex justify-center pt-6 px-4 absolute top-0 z-50 pointer-events-none">
        <header className="pointer-events-auto w-full max-w-7xl h-14 bg-[#1e1e24]/80 backdrop-blur-3xl border border-white/10 rounded-full flex items-center justify-between px-6 shadow-2xl">
          <div className="flex items-center gap-3">
             <span className="font-display text-lg font-bold text-white tracking-tight flex items-center gap-2">
              LifeTwin<span className="text-primary"><Zap size={16} className="inline mb-0.5" fill="currentColor" /></span>
            </span>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={() => navigate('/login')} className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Sign In</button>
             <button onClick={() => navigate('/signup')} className="text-sm font-semibold bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded-full transition-colors">Get started</button>
          </div>
        </header>
      </div>

      <main className="max-w-5xl mx-auto px-6 text-center z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-6xl md:text-[5.5rem] font-bold text-white tracking-tighter mb-6 drop-shadow-xl text-balance leading-[1.05]">
            Move at AI speed.<br />
            <span className="text-gradient-primary">
              Stay in control.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 font-mono tracking-wide max-w-3xl mx-auto mb-12 text-balance leading-relaxed">
            The intelligent control platform for your finances, health habits, and 
            future projections in real time, no manual tracking required.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 border border-[#48cae4]/20 rounded-2xl p-2 max-w-xl mx-auto backdrop-blur-md bg-white/5"
        >
          <input type="email" placeholder="Email address" className="bg-transparent border-none text-white focus:outline-none w-full px-6 py-4 font-mono placeholder:text-slate-500" />
          <button 
            onClick={() => navigate('/signup')}
            className="flex items-center whitespace-nowrap gap-2 bg-[#6366f1] text-white px-8 py-4 rounded-xl font-bold text-sm hover:bg-[#4f46e5] transition-colors shadow-lg shadow-primary/20"
          >
            Get started
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-4xl mx-auto border-t border-slate-800 pt-16"
        >
          <div className="flex flex-col gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Activity size={24} />
            </div>
            <h3 className="text-lg font-bold text-white">Track Health</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Log daily habits, monitor your diet, and optimize your overall well-being with precision.</p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-lg font-bold text-white">Optimize Finances</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Track expenses, project investment growth, and manage goals directly integrated with your health data.</p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <Zap size={24} />
            </div>
            <h3 className="text-lg font-bold text-white">AI Predictions</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Simulate future potential and get dynamic reward recommendations powered by intelligent analysis.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
