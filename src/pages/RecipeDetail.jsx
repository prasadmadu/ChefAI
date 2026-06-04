import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getRecipeDetail } from '../services/claudeService';
import { useFavorites } from '../hooks/useFavorites';
import ErrorState from '../components/ui/ErrorState';
import Breadcrumb from '../components/ui/Breadcrumb';


const HeartIcon = ({ filled }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 12H5m7-7-7 7 7 7" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function RecipeDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleFavorite, isFavorite } = useFavorites();

  const initialRecipe = location.state?.recipe || null;
  const hasFullDetail = !!(initialRecipe?.ingredients?.length && initialRecipe?.instructions?.length);
  const [recipe, setRecipe] = useState(initialRecipe);
  const [loading, setLoading] = useState(!hasFullDetail);
  const [error, setError] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState(new Set());

  useEffect(() => {
    if (!hasFullDetail) fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRecipeDetail(id, initialRecipe);
      if (data) setRecipe((prev) => ({ ...prev, ...data }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = (i) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const isFav = recipe ? isFavorite(recipe.id) : false;

  if (loading && !recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8" aria-busy="true" aria-label="Loading recipe">
        <div className="animate-pulse">
          <div className="h-72 skeleton rounded-2xl mb-6" />
          <div className="h-8 skeleton rounded-full w-2/3 mb-4" />
          <div className="h-4 skeleton rounded-full w-full mb-2" />
          <div className="h-4 skeleton rounded-full w-3/4" />
        </div>
      </div>
    );
  }

  if (error) return <div className="max-w-4xl mx-auto px-4 py-8"><ErrorState message={error} onRetry={fetchDetail} /></div>;
  if (!recipe) return null;

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Recipes', to: '/recommend' },
    { label: recipe.title },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Breadcrumb items={breadcrumbItems} />
      {/* Back */}
      <button onClick={() => navigate(-1)} className="btn-ghost text-sm mb-4 pl-0">
        <BackIcon /> Back
      </button>

      {/* Hero Image */}
      <div className="relative rounded-2xl overflow-hidden h-64 sm:h-80 mb-8">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
          <div>
            {recipe.difficulty && (
              <span className="chip bg-white/20 text-white backdrop-blur-sm text-xs mb-2 inline-block">
                {recipe.difficulty}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">{recipe.title}</h1>
          </div>
          <button
            onClick={() => toggleFavorite(recipe)}
            className={`p-3 rounded-full backdrop-blur-sm transition-all ${
              isFav ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            <HeartIcon filled={isFav} />
          </button>
        </div>
      </div>

      {/* Meta Row — 3-col grid on mobile, flex wrap on sm+ */}
      <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2 sm:gap-3 mb-6">
        {[
          { label: 'Prep', value: recipe.prepTime },
          { label: 'Cook', value: recipe.cookTime },
          { label: 'Serves', value: recipe.servings },
          { label: 'Calories', value: recipe.calories && `${recipe.calories} cal` },
          { label: 'Cuisine', value: recipe.cuisine },
        ].filter((m) => m.value).map(({ label, value }) => (
          <div key={label} className="card px-2 sm:px-4 py-2.5 sm:py-3 text-center sm:flex-1 sm:min-w-[80px]">
            <div className="text-xs text-text-muted mb-0.5">{label}</div>
            <div className="font-semibold text-gray-900 text-xs sm:text-sm truncate">{value}</div>
          </div>
        ))}
      </div>

      {recipe.description && (
        <p className="text-text-secondary leading-relaxed mb-8">{recipe.description}</p>
      )}

      {/* AI Tips Banner */}
      {recipe.aiTips?.length > 0 && (
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-5 mb-8">
          <div className="flex items-center gap-2 font-semibold text-primary-600 mb-3">
            <SparkleIcon /> ChefAI Pro Tips
          </div>
          <ul className="space-y-2">
            {recipe.aiTips.map((tip, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-primary-400 mt-0.5 flex-shrink-0">→</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-8">
        {/* Ingredients */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients?.map((ing, i) => (
              <li key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors">
                <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-sm text-gray-900">{ing.amount} </span>
                  <span className="text-sm text-gray-700">{ing.item}</span>
                  {ing.notes && <div className="text-xs text-text-muted mt-0.5">{ing.notes}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Nutrition Highlights */}
        {recipe.nutritionHighlights?.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Nutrition Highlights</h2>
            <ul className="space-y-2">
              {recipe.nutritionHighlights.map((n, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 p-2 rounded-lg bg-green-50">
                  <span className="text-green-600"><CheckIcon /></span>
                  {n}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Instructions */}
      {recipe.instructions?.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Instructions</h2>
          <ol className="space-y-4">
            {recipe.instructions.map((step, i) => (
              <li
                key={i}
                onClick={() => toggleStep(i)}
                className={`flex gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                  checkedSteps.has(i) ? 'bg-green-50 opacity-70' : 'hover:bg-muted'
                }`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  checkedSteps.has(i)
                    ? 'bg-green-500 text-white'
                    : 'bg-primary-100 text-primary-600'
                }`}>
                  {checkedSteps.has(i) ? <CheckIcon /> : step.step || i + 1}
                </div>
                <div className="flex-1">
                  <p className={`text-sm leading-relaxed ${checkedSteps.has(i) ? 'line-through text-text-muted' : 'text-gray-800'}`}>
                    {step.text}
                  </p>
                  {step.duration && (
                    <span className="text-xs text-text-muted mt-1 block">⏱ {step.duration}</span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Ask AI CTA */}
      <div className="mt-10 p-6 rounded-2xl bg-gradient-to-br from-primary-50 to-orange-50 border border-primary-100 text-center">
        <h3 className="font-semibold text-gray-900 mb-2">Have questions about this recipe?</h3>
        <p className="text-text-secondary text-sm mb-4">Ask ChefAI about substitutions, techniques, or modifications.</p>
        <button
          onClick={() => navigate('/assistant', { state: { recipeContext: recipe.title } })}
          className="btn-primary gap-2"
        >
          <SparkleIcon /> Ask ChefAI
        </button>
      </div>
    </div>
  );
}
