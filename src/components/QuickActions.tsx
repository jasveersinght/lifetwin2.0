import { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { DollarSign, Activity, X, TrendingUp } from 'lucide-react';

type ModalType = 'none' | 'income' | 'expense' | 'investment' | 'health';

interface QuickActionCtx {
  open: (modal: ModalType) => void;
}

const QuickActionContext = createContext<QuickActionCtx>({ open: () => {} });

export function useQuickAction() {
  return useContext(QuickActionContext);
}

export default function QuickActions({ children }: { children?: React.ReactNode }) {
  const { addExpense, addIncomeEntry, addInvestment, addHealthEntry } = useApp();
  const [activeModal, setActiveModal] = useState<ModalType>('none');

  // Transaction State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'food' | 'travel' | 'shopping' | 'bills' | 'others'>('food');
  const [source, setSource] = useState('salary');
  const [invName, setInvName] = useState('');
  const [invType, setInvType] = useState<'stock' | 'mutual_fund'>('mutual_fund');
  const [invReturn, setInvReturn] = useState('12');

  const close = () => { setActiveModal('none'); setAmount(''); };

  const handleExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    addExpense({ amount: Number(amount), category, date: new Date().toISOString() });
    close();
  };

  const handleIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    addIncomeEntry({ amount: Number(amount), source, date: new Date().toISOString() });
    close();
  };

  const handleInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !invName) return;
    addInvestment({ type: invType, name: invName, amount: Number(amount), date: new Date().toISOString(), expectedReturn: Number(invReturn) });
    close();
  };

  const handleHealth = (type: 'healthy' | 'junk') => {
    addHealthEntry({ type, date: new Date().toISOString() });
    close();
  };

  const inputClass = 'w-full bg-[#1a1a2e] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#9d4edd]/50 transition-colors';
  const selectClass = inputClass;
  const labelClass = 'text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold mb-2 block';

  return (
    <QuickActionContext.Provider value={{ open: setActiveModal }}>
      {children}

      <AnimatePresence>
        {activeModal !== 'none' && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={close}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-[#12121a] border border-white/10 w-full max-w-md p-6 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.5)] relative"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={close} className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors">
                <X size={18} />
              </button>

              {/* ─── INCOME ─── */}
              {activeModal === 'income' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400"><DollarSign size={16} /></div>
                    <h3 className="text-lg font-bold text-white">Add Income</h3>
                  </div>
                  <form onSubmit={handleIncome} className="space-y-4">
                    <div>
                      <label className={labelClass}>Amount (₹)</label>
                      <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} className={inputClass} placeholder="25000" />
                    </div>
                    <div>
                      <label className={labelClass}>Source</label>
                      <select value={source} onChange={e => setSource(e.target.value)} className={selectClass}>
                        <option value="salary">Salary</option>
                        <option value="bonus">Bonus</option>
                        <option value="stipend">Stipend</option>
                        <option value="freelance">Freelance</option>
                        <option value="gift">Gift / Others</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition-colors mt-2">Save Income</button>
                  </form>
                </div>
              )}

              {/* ─── EXPENSE ─── */}
              {activeModal === 'expense' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400"><DollarSign size={16} /></div>
                    <h3 className="text-lg font-bold text-white">Add Expense</h3>
                  </div>
                  <form onSubmit={handleExpense} className="space-y-4">
                    <div>
                      <label className={labelClass}>Amount (₹)</label>
                      <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} className={inputClass} placeholder="500" />
                    </div>
                    <div>
                      <label className={labelClass}>Category</label>
                      <select value={category} onChange={e => setCategory(e.target.value as any)} className={selectClass}>
                        <option value="food">Food</option>
                        <option value="travel">Travel</option>
                        <option value="shopping">Shopping</option>
                        <option value="bills">Bills</option>
                        <option value="others">Others</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition-colors mt-2">Save Expense</button>
                  </form>
                </div>
              )}

              {/* ─── INVESTMENT ─── */}
              {activeModal === 'investment' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400"><TrendingUp size={16} /></div>
                    <h3 className="text-lg font-bold text-white">Add Investment</h3>
                  </div>
                  <form onSubmit={handleInvestment} className="space-y-4">
                    <div>
                      <label className={labelClass}>Investment Name</label>
                      <input type="text" required value={invName} onChange={e => setInvName(e.target.value)} className={inputClass} placeholder="Nifty 50 Index Fund" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Amount (₹)</label>
                        <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} className={inputClass} placeholder="5000" />
                      </div>
                      <div>
                        <label className={labelClass}>Expected Return (%)</label>
                        <input type="number" value={invReturn} onChange={e => setInvReturn(e.target.value)} className={inputClass} placeholder="12" />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Type</label>
                      <select value={invType} onChange={e => setInvType(e.target.value as any)} className={selectClass}>
                        <option value="mutual_fund">Mutual Fund</option>
                        <option value="stock">Stock</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white font-bold py-3 rounded-xl transition-colors mt-2">Save Investment</button>
                  </form>
                </div>
              )}

              {/* ─── HEALTH / MEAL ─── */}
              {activeModal === 'health' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400"><Activity size={16} /></div>
                    <h3 className="text-lg font-bold text-white">Log Meal</h3>
                  </div>
                  <p className="text-xs text-slate-400 mb-5 leading-relaxed">Be honest! Accurate logging helps the AI give you exact dietary recommendations.</p>
                  <div className="flex flex-col gap-3">
                    <button onClick={() => handleHealth('healthy')} className="w-full bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                      🥗 I ate a Healthy Meal
                    </button>
                    <button onClick={() => handleHealth('junk')} className="w-full bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                      🍔 I ate Junk Food
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </QuickActionContext.Provider>
  );
}
