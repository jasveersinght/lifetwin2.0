import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const { data } = useApp();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate successful sign up process by safely navigating to onboarding
    navigate('/onboarding');
  };

  return (
    <div className="min-h-screen bg-background font-display flex items-center justify-center relative overflow-hidden p-6">
      <div className="absolute top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/20 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[10%] -right-[15%] w-[40%] h-[40%] bg-accent/20 blur-[130px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10 glass-card p-10 rounded-3xl border border-slate-700/50 shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Create Account</h1>
          <p className="text-sm text-slate-400">Join LifeTwin AI and optimize your life.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="email" 
                required
                placeholder="you@example.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Create Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-accent text-white px-6 py-3.5 rounded-xl font-bold hover:scale-[1.02] transition-transform mt-6 shadow-lg shadow-primary/25"
          >
            Sign Up <ArrowRight size={18} />
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account? <span className="text-primary font-semibold cursor-pointer hover:underline" onClick={() => navigate('/login')}>Log in</span>
        </p>
      </motion.div>
    </div>
  );
}
