import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Flame, Loader2, Clock, Users, ExternalLink, Leaf, Beef, Droplets, ChevronDown } from 'lucide-react';

type DietType = 'vegetarian' | 'vegan' | 'ketogenic' | 'paleo' | '';
type Goal = 'muscle_gain' | 'weight_loss' | 'toning' | 'maintain';
type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

interface MealNutrient {
  title: string;
  readyInMinutes: number;
  servings: number;
  sourceUrl: string;
  image: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const ACTIVITY_MULTIPLIERS: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  weight_loss: -500,
  toning: -250,
  maintain: 0,
  muscle_gain: 400,
};

function calculateTDEE(age: number, height: number, weight: number, activity: Activity, gender: 'male' | 'female'): number {
  // Mifflin-St Jeor
  const bmr = gender === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activity]);
}

const SPOONACULAR_KEY = import.meta.env.VITE_SPOONACULAR_API_KEY || '4ae8ed958f534ab0af43381da420c806';

export default function DietPlanner() {
  const [form, setForm] = useState({
    age: '',
    height: '',
    weight: '',
    gender: 'male' as 'male' | 'female',
    diet: '' as DietType,
    goal: 'maintain' as Goal,
    activity: 'moderate' as Activity,
    exclusions: '',
  });
  const [meals, setMeals] = useState<MealNutrient[]>([]);
  const [tdee, setTdee] = useState(0);
  const [targetCal, setTargetCal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const age = Number(form.age);
    const height = Number(form.height);
    const weight = Number(form.weight);
    if (!age || !height || !weight) { setError('Please fill in age, height, and weight.'); return; }

    setLoading(true);
    setError('');
    setMeals([]);

    const computedTdee = calculateTDEE(age, height, weight, form.activity, form.gender);
    const target = computedTdee + GOAL_ADJUSTMENTS[form.goal];
    setTdee(computedTdee);
    setTargetCal(target);

    try {
      // 1) generate meal plan
      const planUrl = new URL('https://api.spoonacular.com/mealplanner/generate');
      planUrl.searchParams.set('apiKey', SPOONACULAR_KEY);
      planUrl.searchParams.set('timeFrame', 'day');
      planUrl.searchParams.set('targetCalories', String(target));
      if (form.diet) planUrl.searchParams.set('diet', form.diet);
      if (form.exclusions) planUrl.searchParams.set('exclude', form.exclusions);

      const planRes = await fetch(planUrl.toString());
      if (!planRes.ok) throw new Error(`Spoonacular error ${planRes.status}`);
      const planData = await planRes.json();

      // 2) fetch nutrition for each meal
      const mealResults: MealNutrient[] = [];
      for (const meal of planData.meals ?? []) {
        const nutUrl = `https://api.spoonacular.com/recipes/${meal.id}/nutritionWidget.json?apiKey=${SPOONACULAR_KEY}`;
        const nutRes = await fetch(nutUrl);
        const nut = nutRes.ok ? await nutRes.json() : null;

        mealResults.push({
          title: meal.title,
          readyInMinutes: meal.readyInMinutes || 30,
          servings: meal.servings || 1,
          sourceUrl: meal.sourceUrl || `https://spoonacular.com/recipes/${meal.title.replace(/\s+/g, '-')}-${meal.id}`,
          image: `https://img.spoonacular.com/recipes/${meal.id}-480x360.jpg`,
          calories: Math.round(Number(nut?.calories) || meal.nutrients?.find((n: any) => n.name === 'Calories')?.amount || 0),
          protein: Math.round(Number(String(nut?.protein).replace('g', '')) || 0),
          carbs: Math.round(Number(String(nut?.carbs).replace('g', '')) || 0),
          fat: Math.round(Number(String(nut?.fat).replace('g', '')) || 0),
        });
      }

      setMeals(mealResults);
    } catch (err: any) {
      setError(err.message || 'Failed to generate meal plan.');
    } finally {
      setLoading(false);
    }
  };

  const selectClass = `w-full bg-[#1e1e28] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors appearance-none`;
  const inputClass = `w-full bg-[#1e1e28] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/50 transition-colors`;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Utensils size={20} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">AI Diet Planner</h1>
        </div>
        <p className="text-slate-400 text-sm ml-[52px]">Get a personalized daily meal plan based on your body metrics and goals.</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-[#12121a] border border-white/5 rounded-2xl p-6 space-y-5">
        {/* Row 1: Age, Height, Weight, Gender */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Age</label>
            <input type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="25" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Height (cm)</label>
            <input type="number" value={form.height} onChange={e => set('height', e.target.value)} placeholder="175" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Weight (kg)</label>
            <input type="number" value={form.weight} onChange={e => set('weight', e.target.value)} placeholder="70" className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Gender</label>
            <div className="relative">
              <select value={form.gender} onChange={e => set('gender', e.target.value)} className={selectClass}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 2: Diet, Goal, Activity */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Diet Type</label>
            <div className="relative">
              <select value={form.diet} onChange={e => set('diet', e.target.value)} className={selectClass}>
                <option value="">Anything</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="ketogenic">Keto</option>
                <option value="paleo">Paleo</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Body Goal</label>
            <div className="relative">
              <select value={form.goal} onChange={e => set('goal', e.target.value)} className={selectClass}>
                <option value="muscle_gain">Muscle Gain</option>
                <option value="weight_loss">Weight Loss</option>
                <option value="toning">Toning</option>
                <option value="maintain">Maintain</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Activity Level</label>
            <div className="relative">
              <select value={form.activity} onChange={e => set('activity', e.target.value)} className={selectClass}>
                <option value="sedentary">Sedentary</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="active">Active</option>
                <option value="very_active">Very Active</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 3: Exclusions */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-400 font-medium">Exclusions / Allergies (comma separated, optional)</label>
          <input type="text" value={form.exclusions} onChange={e => set('exclusions', e.target.value)} placeholder="e.g. shellfish, peanuts" className={inputClass} />
        </div>

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#9d4edd] to-[#48cae4] hover:from-[#8b3ecf] hover:to-[#3ab8d4] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary/20"
        >
          {loading ? <><Loader2 size={16} className="animate-spin" /> Generating Plan...</> : <><Utensils size={16} /> Generate My Meal Plan</>}
        </button>
      </form>

      {/* TDEE Summary */}
      <AnimatePresence>
        {tdee > 0 && meals.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-5 text-center">
              <p className="text-slate-400 text-xs mb-1">Your TDEE</p>
              <p className="text-2xl font-bold text-white">{tdee} <span className="text-sm text-slate-400">kcal</span></p>
            </div>
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-5 text-center">
              <p className="text-slate-400 text-xs mb-1">Target Calories</p>
              <p className="text-2xl font-bold text-[#48cae4]">{targetCal} <span className="text-sm text-slate-400">kcal</span></p>
            </div>
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-5 text-center col-span-2 md:col-span-1">
              <p className="text-slate-400 text-xs mb-1">Goal Adjustment</p>
              <p className="text-2xl font-bold text-primary">{GOAL_ADJUSTMENTS[form.goal] >= 0 ? '+' : ''}{GOAL_ADJUSTMENTS[form.goal]} <span className="text-sm text-slate-400">kcal</span></p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Meal Cards */}
      <AnimatePresence>
        {meals.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2"><Flame size={18} className="text-orange-400" /> Your Daily Meal Plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {meals.map((meal, i) => {
                const labels = ['Breakfast', 'Lunch', 'Dinner'];
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-[#12121a] border border-white/5 rounded-2xl overflow-hidden group hover:border-primary/30 transition-colors"
                  >
                    {/* Image */}
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={meal.image}
                        alt={meal.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=480&h=360&fit=crop'; }}
                      />
                      <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-[#48cae4] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                        {labels[i] || `Meal ${i + 1}`}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-4">
                      <h3 className="text-white font-bold text-sm leading-snug line-clamp-2 min-h-[2.5rem]">{meal.title}</h3>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1"><Clock size={12} /> {meal.readyInMinutes} min</span>
                        <span className="flex items-center gap-1"><Users size={12} /> {meal.servings} serving{meal.servings > 1 ? 's' : ''}</span>
                      </div>

                      {/* Macros */}
                      <div className="grid grid-cols-4 gap-2">
                        <div className="bg-primary/10 border border-primary/20 rounded-lg p-2 text-center">
                          <p className="text-[10px] text-primary mb-0.5 flex items-center justify-center gap-0.5"><Flame size={10} />Cal</p>
                          <p className="text-xs font-bold text-white">{meal.calories}</p>
                        </div>
                        <div className="bg-[#48cae4]/10 border border-[#48cae4]/20 rounded-lg p-2 text-center">
                          <p className="text-[10px] text-[#48cae4] mb-0.5 flex items-center justify-center gap-0.5"><Beef size={10} />Pro</p>
                          <p className="text-xs font-bold text-white">{meal.protein}g</p>
                        </div>
                        <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-2 text-center">
                          <p className="text-[10px] text-violet-300 mb-0.5 flex items-center justify-center gap-0.5"><Leaf size={10} />Carb</p>
                          <p className="text-xs font-bold text-white">{meal.carbs}g</p>
                        </div>
                        <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-lg p-2 text-center">
                          <p className="text-[10px] text-fuchsia-300 mb-0.5 flex items-center justify-center gap-0.5"><Droplets size={10} />Fat</p>
                          <p className="text-xs font-bold text-white">{meal.fat}g</p>
                        </div>
                      </div>

                      <a
                        href={meal.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#48cae4] text-xs font-medium hover:underline"
                      >
                        View Full Recipe <ExternalLink size={12} />
                      </a>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
