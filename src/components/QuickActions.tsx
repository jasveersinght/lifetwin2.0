import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Plus, DollarSign, Activity, X } from 'lucide-react';

export default function QuickActions() {
  const { addExpense, addIncomeEntry, addHealthEntry } = useApp();
  const [activeModal, setActiveModal] = useState<'none' | 'transaction' | 'health'>('none');
  
  // Transaction State
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'food' | 'travel' | 'shopping' | 'bills' | 'others'>('food');
  const [source, setSource] = useState('bonus');

  const handleTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    if (txType === 'expense') {
      addExpense({ amount: Number(amount), category, date: new Date().toISOString() });
    } else {
      addIncomeEntry({ amount: Number(amount), source, date: new Date().toISOString() });
    }
    setAmount('');
    setActiveModal('none');
  };

  const handleHealth = (type: 'healthy' | 'junk') => {
    addHealthEntry({ type, date: new Date().toISOString() });
    setActiveModal('none');
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-6">
        <button 
          onClick={() => setActiveModal('transaction')}
          className="flex items-center gap-2 bg-slate-800 border border-slate-700 hover:border-primary/50 text-white px-4 py-2 rounded-full font-mono text-xs transition-all hover:bg-slate-800/80 shadow-md"
        >
          <Plus size={14} className="text-primary" /> Log Transaction
        </button>
        <button 
          onClick={() => setActiveModal('health')}
          className="flex items-center gap-2 bg-slate-800 border border-slate-700 hover:border-accent/50 text-white px-4 py-2 rounded-full font-mono text-xs transition-all hover:bg-slate-800/80 shadow-md"
        >
          <Activity size={14} className="text-accent" /> Log Meal / Health
        </button>
      </div>

      <AnimatePresence>
        {activeModal !== 'none' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-md p-6 rounded-3xl border border-slate-700/80 shadow-[0_0_40px_rgba(0,0,0,0.5)] relative"
            >
              <button onClick={() => setActiveModal('none')} className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>

              {activeModal === 'transaction' && (
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-6">Add Transaction</h3>
                  
                  <div className="flex p-1 bg-slate-900 rounded-lg mb-6">
                    <button type="button" onClick={() => setTxType('expense')} className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-colors ${txType === 'expense' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500'}`}>Expense</button>
                    <button type="button" onClick={() => setTxType('income')} className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-colors ${txType === 'income' ? 'bg-success/20 text-success shadow-sm' : 'text-slate-500'}`}>Extra Income</button>
                  </div>

                  <form onSubmit={handleTransaction} className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Amount (₹)</label>
                      <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors font-mono" placeholder="500" />
                    </div>

                    {txType === 'expense' ? (
                      <div>
                        <label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value as any)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors">
                          <option value="food">Food</option>
                          <option value="travel">Travel</option>
                          <option value="shopping">Shopping</option>
                          <option value="bills">Bills</option>
                          <option value="others">Others</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Source</label>
                        <select value={source} onChange={e => setSource(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-success transition-colors">
                          <option value="bonus">Bonus</option>
                          <option value="stipend">Stipend</option>
                          <option value="freelance">Freelance</option>
                          <option value="gift">Gift / Others</option>
                        </select>
                      </div>
                    )}

                    <button type="submit" className={`w-full py-3.5 rounded-xl font-bold mt-4 transition-transform hover:scale-[1.02] ${txType === 'expense' ? 'bg-primary text-white' : 'bg-success text-success-foreground'}`}>
                      Save {txType === 'expense' ? 'Expense' : 'Income'}
                    </button>
                  </form>
                </div>
              )}

              {activeModal === 'health' && (
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-6">Log Meal / Habit</h3>
                  <p className="text-sm text-slate-400 mb-6 font-mono leading-relaxed">
                    Be honest! Logging your meals accurately allows the AI to provide exact dietary recommendations and reward you for consistency.
                  </p>
                  <div className="flex flex-col gap-3">
                    <button onClick={() => handleHealth('healthy')} className="w-full bg-success/10 border border-success/30 hover:bg-success/20 text-success py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors">
                      <Activity size={18} /> I ate a Healthy Meal
                    </button>
                    <button onClick={() => handleHealth('junk')} className="w-full bg-destructive/10 border border-destructive/30 hover:bg-destructive/20 text-destructive py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors">
                      🍔 I ate Junk Food
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
