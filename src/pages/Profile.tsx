import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import DataCard from '@/components/DataCard';
import { Plus, Trash2, Heart, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Profile() {
  const { data, updateProfile, addExpense, deleteExpense, addInvestment, deleteInvestment, addHealthEntry } = useApp();
  const [name, setName] = useState(data.profile.name);
  const [income, setIncome] = useState(String(data.profile.income || ''));

  // Expense form
  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState<'food' | 'travel' | 'shopping' | 'bills' | 'others'>('food');
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));

  // Investment form
  const [invType, setInvType] = useState<'stock' | 'mutual_fund'>('stock');
  const [invName, setInvName] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDate, setInvDate] = useState(new Date().toISOString().slice(0, 10));
  const [invReturn, setInvReturn] = useState('12');

  const todayEntry = data.healthEntries.find(e => e.date === new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <h1 className="font-mono text-xl font-semibold text-foreground tracking-tight">Profile & Data Entry</h1>

      {/* Profile */}
      <DataCard title="Your Profile" glowColor="primary">
        <div className="flex flex-wrap gap-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="bg-muted border border-border rounded-sm px-3 py-1.5 font-mono text-xs text-foreground flex-1 min-w-[150px]" />
          <input value={income} onChange={e => setIncome(e.target.value)} type="number" placeholder="Monthly income ₹" className="bg-muted border border-border rounded-sm px-3 py-1.5 font-mono text-xs text-foreground w-40" />
          <button onClick={() => updateProfile({ name, income: Number(income) || 0 })} className="border border-primary/30 text-primary rounded-sm px-4 py-1.5 font-mono text-xs hover:bg-primary/10 transition-colors">Save</button>
        </div>
      </DataCard>

      {/* Health Tracking */}
      <DataCard title="Today's Health" glowColor="accent">
        {todayEntry ? (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-foreground">Logged: {todayEntry.type === 'healthy' ? '✅ Healthy' : '❌ Junk'}</span>
          </div>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => addHealthEntry({ date: new Date().toISOString().slice(0, 10), type: 'healthy' })} className="flex items-center gap-2 border border-success/30 text-success rounded-sm px-4 py-2 font-mono text-xs hover:bg-success/10 transition-colors">
              <Heart size={14} /> Healthy ✅
            </button>
            <button onClick={() => addHealthEntry({ date: new Date().toISOString().slice(0, 10), type: 'junk' })} className="flex items-center gap-2 border border-destructive/30 text-destructive rounded-sm px-4 py-2 font-mono text-xs hover:bg-destructive/10 transition-colors">
              <X size={14} /> Junk ❌
            </button>
          </div>
        )}
      </DataCard>

      {/* Add Expense */}
      <DataCard title="Add Expense" glowColor="secondary">
        <form onSubmit={e => { e.preventDefault(); if (expAmount) { addExpense({ amount: Number(expAmount), category: expCat, date: expDate }); setExpAmount(''); } }} className="flex flex-wrap gap-2">
          <input value={expAmount} onChange={e => setExpAmount(e.target.value)} type="number" placeholder="Amount ₹" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground w-28" />
          <select value={expCat} onChange={e => setExpCat(e.target.value as typeof expCat)} className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground">
            <option value="food">Food</option>
            <option value="travel">Travel</option>
            <option value="shopping">Shopping</option>
            <option value="bills">Bills</option>
            <option value="others">Others</option>
          </select>
          <input value={expDate} onChange={e => setExpDate(e.target.value)} type="date" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground" />
          <button type="submit" className="border border-secondary/30 text-secondary rounded-sm px-4 py-1.5 font-mono text-xs hover:bg-secondary/10 transition-colors">Add</button>
        </form>

        {data.expenses.length > 0 && (
          <div className="mt-3 max-h-40 overflow-y-auto space-y-1">
            {[...data.expenses].reverse().slice(0, 10).map(e => (
              <div key={e.id} className="flex items-center justify-between p-1.5 border border-border rounded-sm">
                <span className="font-mono text-[10px] text-muted-foreground">{e.date}</span>
                <span className="font-mono text-[10px] uppercase text-muted-foreground">{e.category}</span>
                <span className="font-mono text-xs text-foreground">₹{e.amount.toLocaleString('en-IN')}</span>
                <button onClick={() => deleteExpense(e.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        )}
      </DataCard>

      {/* Add Investment */}
      <DataCard title="Add Investment">
        <form onSubmit={e => { e.preventDefault(); if (invName && invAmount) { addInvestment({ type: invType, name: invName, amount: Number(invAmount), date: invDate, expectedReturn: Number(invReturn) || 12 }); setInvName(''); setInvAmount(''); } }} className="flex flex-wrap gap-2">
          <select value={invType} onChange={e => setInvType(e.target.value as typeof invType)} className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground">
            <option value="stock">Stock</option>
            <option value="mutual_fund">Mutual Fund</option>
          </select>
          <input value={invName} onChange={e => setInvName(e.target.value)} placeholder="Name (e.g. Reliance)" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground flex-1 min-w-[120px]" />
          <input value={invAmount} onChange={e => setInvAmount(e.target.value)} type="number" placeholder="Amount ₹" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground w-28" />
          <input value={invReturn} onChange={e => setInvReturn(e.target.value)} type="number" placeholder="Return %" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground w-20" />
          <input value={invDate} onChange={e => setInvDate(e.target.value)} type="date" className="bg-muted border border-border rounded-sm px-2 py-1.5 font-mono text-xs text-foreground" />
          <button type="submit" className="border border-primary/30 text-primary rounded-sm px-4 py-1.5 font-mono text-xs hover:bg-primary/10 transition-colors">Add</button>
        </form>

        {data.investments.length > 0 && (
          <div className="mt-3 space-y-1">
            {data.investments.map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-1.5 border border-border rounded-sm">
                <span className="font-mono text-[10px] text-muted-foreground">{inv.type === 'stock' ? '📈' : '📊'}</span>
                <span className="font-mono text-xs text-foreground flex-1 ml-2">{inv.name}</span>
                <span className="font-mono text-xs text-foreground">₹{inv.amount.toLocaleString('en-IN')}</span>
                <span className="font-mono text-[10px] text-muted-foreground ml-2">{inv.expectedReturn}%</span>
                <button onClick={() => deleteInvestment(inv.id)} className="text-muted-foreground hover:text-destructive ml-2"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}
