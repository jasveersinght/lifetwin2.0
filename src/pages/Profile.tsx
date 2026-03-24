import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import DataCard from '@/components/DataCard';
import { Plus, Trash2, Heart, X, UserCircle, Receipt, TrendingUp, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Profile() {
  const { data, updateProfile, addExpense, deleteExpense, addInvestment, deleteInvestment, addHealthEntry } = useApp();
  const [name, setName] = useState(data.profile.name);
  const [income, setIncome] = useState(String(data.profile.income || ''));

  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState<'food' | 'travel' | 'shopping' | 'bills' | 'others'>('food');
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));

  const [invType, setInvType] = useState<'stock' | 'mutual_fund'>('stock');
  const [invName, setInvName] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDate, setInvDate] = useState(new Date().toISOString().slice(0, 10));
  const [invReturn, setInvReturn] = useState('12');

  const todayEntry = data.healthEntries.find(e => e.date === new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Profile & Data Entry</h1>
        <p className="font-mono text-[11px] text-muted-foreground mt-1">Manage your profile, expenses, investments and health</p>
      </div>

      {/* Profile */}
      <DataCard title="Your Profile" glowColor="primary" icon={<UserCircle size={14} />}>
        <div className="flex flex-wrap gap-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="input-field flex-1 min-w-[150px]" />
          <input value={income} onChange={e => setIncome(e.target.value)} type="number" placeholder="Monthly income ₹" className="input-field w-44" />
          <button onClick={() => updateProfile({ name, income: Number(income) || 0 })} className="btn-primary">Save Profile</button>
        </div>
      </DataCard>

      {/* Health Tracking */}
      <DataCard title="Today's Health" glowColor="accent" icon={<Activity size={14} />}>
        {todayEntry ? (
          <div className="flex items-center gap-3 py-1">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${todayEntry.type === 'healthy' ? 'bg-success/10 border border-success/20' : 'bg-destructive/10 border border-destructive/20'}`}>
              {todayEntry.type === 'healthy' ? <Heart size={18} className="text-success" /> : <span className="text-lg">🍔</span>}
            </div>
            <div>
              <span className="font-mono text-sm font-medium text-foreground">{todayEntry.type === 'healthy' ? 'Healthy Day' : 'Junk Day'}</span>
              <p className="font-mono text-[10px] text-muted-foreground">Logged for today</p>
            </div>
          </div>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => addHealthEntry({ date: new Date().toISOString().slice(0, 10), type: 'healthy' })} className="flex items-center gap-2 bg-success/5 border border-success/20 text-success rounded-xl px-5 py-3 font-mono text-xs font-medium hover:bg-success/10 hover:border-success/30 transition-all duration-200 active:scale-[0.98]">
              <Heart size={16} /> Healthy ✅
            </button>
            <button onClick={() => addHealthEntry({ date: new Date().toISOString().slice(0, 10), type: 'junk' })} className="flex items-center gap-2 bg-destructive/5 border border-destructive/20 text-destructive rounded-xl px-5 py-3 font-mono text-xs font-medium hover:bg-destructive/10 hover:border-destructive/30 transition-all duration-200 active:scale-[0.98]">
              <X size={16} /> Junk ❌
            </button>
          </div>
        )}
      </DataCard>

      {/* Add Expense */}
      <DataCard title="Add Expense" glowColor="secondary" icon={<Receipt size={14} />}>
        <form onSubmit={e => { e.preventDefault(); if (expAmount) { addExpense({ amount: Number(expAmount), category: expCat, date: expDate }); setExpAmount(''); } }} className="flex flex-wrap gap-2.5">
          <input value={expAmount} onChange={e => setExpAmount(e.target.value)} type="number" placeholder="Amount ₹" className="input-field w-28" />
          <select value={expCat} onChange={e => setExpCat(e.target.value as typeof expCat)} className="input-field">
            <option value="food">Food</option>
            <option value="travel">Travel</option>
            <option value="shopping">Shopping</option>
            <option value="bills">Bills</option>
            <option value="others">Others</option>
          </select>
          <input value={expDate} onChange={e => setExpDate(e.target.value)} type="date" className="input-field" />
          <button type="submit" className="bg-secondary/10 border border-secondary/30 text-secondary rounded-lg px-4 py-2 font-mono text-xs font-medium hover:bg-secondary/20 hover:border-secondary/50 transition-all duration-200 active:scale-[0.98]">Add</button>
        </form>

        {data.expenses.length > 0 && (
          <div className="mt-4 max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {[...data.expenses].reverse().slice(0, 10).map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between p-2.5 border border-border rounded-lg hover:border-muted-foreground/15 transition-colors group"
              >
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{e.date}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-md">{e.category}</span>
                <span className="font-mono text-xs font-medium text-foreground tabular-nums">₹{e.amount.toLocaleString('en-IN')}</span>
                <button onClick={() => deleteExpense(e.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
              </motion.div>
            ))}
          </div>
        )}
      </DataCard>

      {/* Add Investment */}
      <DataCard title="Add Investment" icon={<TrendingUp size={14} />}>
        <form onSubmit={e => { e.preventDefault(); if (invName && invAmount) { addInvestment({ type: invType, name: invName, amount: Number(invAmount), date: invDate, expectedReturn: Number(invReturn) || 12 }); setInvName(''); setInvAmount(''); } }} className="flex flex-wrap gap-2.5">
          <select value={invType} onChange={e => setInvType(e.target.value as typeof invType)} className="input-field">
            <option value="stock">Stock</option>
            <option value="mutual_fund">Mutual Fund</option>
          </select>
          <input value={invName} onChange={e => setInvName(e.target.value)} placeholder="Name (e.g. Reliance)" className="input-field flex-1 min-w-[120px]" />
          <input value={invAmount} onChange={e => setInvAmount(e.target.value)} type="number" placeholder="Amount ₹" className="input-field w-28" />
          <input value={invReturn} onChange={e => setInvReturn(e.target.value)} type="number" placeholder="Return %" className="input-field w-20" />
          <input value={invDate} onChange={e => setInvDate(e.target.value)} type="date" className="input-field" />
          <button type="submit" className="btn-primary">Add</button>
        </form>

        {data.investments.length > 0 && (
          <div className="mt-4 space-y-1.5">
            {data.investments.map((inv, i) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-2.5 border border-border rounded-lg hover:border-muted-foreground/15 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-sm">{inv.type === 'stock' ? '📈' : '📊'}</span>
                  <div>
                    <span className="font-mono text-xs font-medium text-foreground">{inv.name}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-2">{inv.expectedReturn}% p.a.</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-medium text-foreground tabular-nums">₹{inv.amount.toLocaleString('en-IN')}</span>
                  <button onClick={() => deleteInvestment(inv.id)} className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={13} /></button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}
