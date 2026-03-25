import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Activity, Wallet, Target, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateProfile } = useApp();
  const [step, setStep] = useState(1);
  
  const [profileData, setProfileData] = useState({
    name: '',
    age: '',
    height: '',
    weight: '',
    income: '',
    aiGoalText: '',
  });

  const handleNext = () => {
    if (step < 3) {
      setStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    try {
      updateProfile({
        name: profileData.name || 'User',
        income: Number(profileData.income) || 0,
        height: Number(profileData.height) || 0,
        weight: Number(profileData.weight) || 0,
        aiGoalText: profileData.aiGoalText,
        isCompleted: true,
      });
      navigate('/dashboard');
    } catch (e) {
      console.error("Failed to complete onboarding", e);
      // Fallback navigation
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-background font-display flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-[20%] w-[30%] h-[30%] bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="w-full max-w-lg z-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Setup Your Profile</h1>
          <p className="text-slate-400 text-sm">Step {step} of 3</p>
          
          <div className="flex gap-2 justify-center mt-6">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-primary' : i < step ? 'w-4 bg-primary/50' : 'w-4 bg-slate-800'}`} />
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-8 border border-slate-700/50 relative shadow-2xl">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Activity size={20} /></div>
                <h2 className="text-xl font-bold text-white">Body Insights</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Your Name</label>
                  <input type="text" placeholder="e.g. Alex" value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Age</label>
                    <input type="text" inputMode="numeric" placeholder="25" value={profileData.age} onChange={e => setProfileData({...profileData, age: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Height (cm)</label>
                    <input type="text" inputMode="numeric" placeholder="175" value={profileData.height} onChange={e => setProfileData({...profileData, height: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Weight (kg)</label>
                    <input type="text" inputMode="numeric" placeholder="70" value={profileData.weight} onChange={e => setProfileData({...profileData, weight: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center"><Wallet size={20} /></div>
                <h2 className="text-xl font-bold text-white">Financial Baseline</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Monthly Income (₹)</label>
                  <input type="text" inputMode="numeric" placeholder="50000" value={profileData.income} onChange={e => setProfileData({...profileData, income: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-secondary transition-colors" />
                  <p className="text-xs text-slate-500 mt-2">Used to calculate safe spending limits and investment ratios.</p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center"><Target size={20} /></div>
                <h2 className="text-xl font-bold text-white">Your Prime Goal</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">What should AI help you achieve?</label>
                  <textarea 
                    placeholder="e.g. I want to save for a house while staying under 80kg..." 
                    rows={4} 
                    value={profileData.aiGoalText} 
                    onChange={e => setProfileData({...profileData, aiGoalText: e.target.value})} 
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent transition-colors resize-none" 
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} className="text-slate-400 hover:text-white transition-colors text-sm font-semibold">
                Go Back
              </button>
            ) : <div />}
            <button onClick={handleNext} className="flex items-center justify-center w-full sm:w-auto gap-2 bg-white text-slate-900 px-8 py-3 rounded-xl font-bold hover:scale-105 transition-transform">
              {step === 3 ? 'Finish Setup' : 'Continue'} {step === 3 ? <CheckCircle2 size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
