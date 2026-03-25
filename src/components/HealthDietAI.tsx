import { useApp } from '@/context/AppContext';
import DataCard from './DataCard';
import { Sparkles, Utensils, Info } from 'lucide-react';

export default function HealthDietAI() {
  const { data } = useApp();
  
  const weight = data.profile.weight || 70;
  const goal = data.profile.aiGoalText || 'Stay consistent with my daily habits.';
  
  // A simplistic mock logic to generate specialized menus based on weight inputs
  const isHeavy = weight > 85;

  return (
    <DataCard title="AI Diet Advisor" icon={<Sparkles size={14} />} glowColor="accent">
      <div className="flex flex-col h-full justify-between">
        <div>
          <div className="flex items-start gap-2 mb-4 p-3 rounded-lg border border-accent/20 bg-accent/5">
            <Info size={14} className="text-accent mt-0.5 shrink-0" />
            <p className="font-mono text-[11px] text-accent leading-relaxed">
              Based on your weight ({weight}kg) and objective: "{goal}", here is your targeted AI-generated menu.
            </p>
          </div>

          <ul className="space-y-4">
            <li className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                <Utensils size={12} className="text-slate-400" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">Breakfast</p>
                <p className="font-mono text-xs text-slate-400 mt-0.5">
                  {isHeavy ? 'High-protein Greek yogurt with a small handful of berries and chia seeds.' : 'Oatmeal cooked with almond milk, topped with sliced bananas and walnuts.'}
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                <Utensils size={12} className="text-slate-400" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">Lunch</p>
                <p className="font-mono text-xs text-slate-400 mt-0.5">
                  Grilled chicken breast salad with quinoa, mixed greens, and a light vinaigrette.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                <Utensils size={12} className="text-slate-400" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">Dinner</p>
                <p className="font-mono text-xs text-slate-400 mt-0.5">
                  {isHeavy ? 'Baked salmon, steamed broccoli, and half a sweet potato.' : 'Tofu stir-fry with wild rice and heavy mixed vegetables.'}
                </p>
              </div>
            </li>
          </ul>
        </div>
        
        <div className="mt-5 pt-4 border-t border-slate-800/60">
          <p className="font-mono text-[10px] text-slate-500 text-center uppercase tracking-widest">
            AI updates menu automatically weekly
          </p>
        </div>
      </div>
    </DataCard>
  );
}
