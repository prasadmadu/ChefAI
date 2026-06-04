import { useState } from 'react';
import { generateMealPlan } from '../services/claudeService';
import Breadcrumb from '../components/ui/Breadcrumb';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['breakfast', 'lunch', 'dinner'];
const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' };
const DIETARY = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'High-Protein'];
const STORAGE_KEY = 'chefai_meal_plan';

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);

const mealColors = {
  breakfast: 'bg-amber-50 border-amber-100',
  lunch: 'bg-sky-50 border-sky-100',
  dinner: 'bg-violet-50 border-violet-100',
};

const mealTitleColors = {
  breakfast: 'text-amber-700',
  lunch: 'text-sky-700',
  dinner: 'text-violet-700',
};

const getInitialPlan = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data?.plan || !Array.isArray(data.plan)) return null;
    return data;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export default function MealPlanner() {
  const initialPlan = getInitialPlan();
  const [plan, setPlan] = useState(initialPlan);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dietary, setDietary] = useState([]);
  const [calories, setCalories] = useState('');
  const [preferences, setPreferences] = useState('');
  const [saved, setSaved] = useState(initialPlan !== null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateMealPlan({ dietary, calories, preferences });
      setPlan(data);
      setSaved(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const savePlan = () => {
    if (!plan) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
      setSaved(true);
    } catch (e) {
      console.warn('[MealPlanner] Could not save plan:', e.message);
    }
  };

  const toggleDietary = (d) =>
    setDietary((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);

  const getDayPlan = (dayName) => plan?.plan?.find((d) => d.day === dayName);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Meal Planner' }]} />
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">AI Meal Planner</h1>
        <p className="text-text-secondary text-sm">Generate a personalised 7-day meal plan with ChefAI</p>
      </div>

      {/* Preferences card */}
      <div className="card p-5 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Dietary requirements</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY.map((d) => (
                <button
                  key={d}
                  onClick={() => toggleDietary(d)}
                  className={`chip px-3 py-1.5 text-xs transition-all ${
                    dietary.includes(d)
                      ? 'bg-primary-400 text-white'
                      : 'bg-muted text-text-secondary hover:bg-primary-50 hover:text-primary-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Daily calorie target</label>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="e.g. 2000"
              className="input-base py-2"
            />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional preferences</label>
          <input
            type="text"
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            placeholder="e.g. Mediterranean cuisine, budget-friendly, meal prep friendly..."
            className="input-base py-2"
          />
        </div>
        <div className="flex items-center gap-3 justify-end">
          {plan && (
            <button
              onClick={savePlan}
              disabled={saved}
              className={`btn-secondary text-sm ${saved ? 'opacity-60' : ''}`}
            >
              {saved ? '✓ Saved' : 'Save Plan'}
            </button>
          )}
          <button onClick={generate} disabled={loading} className="btn-primary gap-2">
            <SparkleIcon />
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating plan...
              </span>
            ) : plan ? 'Regenerate' : 'Generate My Week'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          {DAYS.slice(0, 3).map((d) => (
            <div key={d} className="card p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-24 mb-3" />
              <div className="grid grid-cols-3 gap-3">
                {MEALS.map((m) => (
                  <div key={m} className="h-20 bg-muted rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Plan grid */}
      {!loading && plan?.plan?.length > 0 && (
        <>
          <div className="space-y-4 animate-fade-in">
            {DAYS.map((day) => {
              const dayPlan = getDayPlan(day);
              return (
                <div key={day} className="card overflow-hidden">
                  <div className="px-5 py-3 bg-muted border-b border-border-color">
                    <h2 className="font-semibold text-gray-900 text-sm">{day}</h2>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border-color">
                    {MEALS.map((meal) => {
                      const item = dayPlan?.meals?.[meal];
                      return (
                        <div key={meal} className={`p-4 ${mealColors[meal]}`}>
                          <div className={`flex items-center gap-1.5 text-xs font-semibold mb-2 uppercase tracking-wide ${mealTitleColors[meal]}`}>
                            <span>{MEAL_ICONS[meal]}</span>
                            {meal}
                          </div>
                          {item ? (
                            <>
                              <p className="font-medium text-gray-900 text-sm leading-snug mb-1">{item.title}</p>
                              <p className="text-text-secondary text-xs leading-relaxed mb-2 line-clamp-2">{item.description}</p>
                              <div className="flex items-center gap-2 flex-wrap">
                                {item.calories && (
                                  <span className="text-xs text-text-muted">{item.calories} cal</span>
                                )}
                                {item.prepTime && (
                                  <span className="text-xs text-text-muted">· {item.prepTime}</span>
                                )}
                                {item.tags?.slice(0, 1).map((t) => (
                                  <span key={t} className="chip bg-white/60 text-text-secondary text-xs py-0.5 px-2">{t}</span>
                                ))}
                              </div>
                            </>
                          ) : (
                            <p className="text-text-muted text-xs italic">No meal planned</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Week summary */}
          {plan.weekSummary && (
            <div className="mt-6 card p-5 bg-gradient-to-br from-orange-50 to-amber-50 border-orange-100 animate-fade-in">
              <div className="flex items-center gap-2 font-semibold text-primary-600 mb-3 text-sm">
                <SparkleIcon /> Week Summary
              </div>
              <div className="grid sm:grid-cols-3 gap-4 text-sm">
                {plan.weekSummary.avgDailyCalories && (
                  <div>
                    <p className="text-text-muted text-xs mb-1">Avg daily calories</p>
                    <p className="font-semibold text-gray-900">{plan.weekSummary.avgDailyCalories} kcal</p>
                  </div>
                )}
                {plan.weekSummary.nutritionTips?.length > 0 && (
                  <div>
                    <p className="text-text-muted text-xs mb-1">Nutrition tips</p>
                    <ul className="space-y-0.5">
                      {plan.weekSummary.nutritionTips.map((t, i) => (
                        <li key={i} className="text-gray-700 text-xs">→ {t}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {plan.weekSummary.shoppingHighlights?.length > 0 && (
                  <div>
                    <p className="text-text-muted text-xs mb-1">Shopping highlights</p>
                    <ul className="space-y-0.5">
                      {plan.weekSummary.shoppingHighlights.map((s, i) => (
                        <li key={i} className="text-gray-700 text-xs">· {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Empty state */}
      {!loading && !plan && (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="font-semibold text-gray-900 text-lg mb-2">No meal plan yet</h3>
          <p className="text-text-secondary text-sm max-w-sm">Set your preferences above and hit Generate to get a personalised 7-day plan from ChefAI.</p>
        </div>
      )}
    </div>
  );
}
