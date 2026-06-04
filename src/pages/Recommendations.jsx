import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { generateRecipes } from '../services/claudeService';
import { useImageUpload } from '../hooks/useImageUpload';
import { useFavorites } from '../hooks/useFavorites';
import RecipeCard from '../components/ui/RecipeCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Breadcrumb from '../components/ui/Breadcrumb';
import CameraModal from '../components/ui/CameraModal';

const DIETARY = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo'];
const TIMES = ['15 mins', '30 mins', '45 mins', '1 hour', '2+ hours'];

const SparkleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);

const XIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const CameraIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);
const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

export default function Recommendations() {
  const location = useLocation();
  const { toggleFavorite, isFavorite } = useFavorites();
  const imageInputRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const stateRecipes = Array.isArray(location.state?.recipes) ? location.state.recipes : null;
  const stateIngredients = Array.isArray(location.state?.ingredients) ? location.state.ingredients : [];
  const [recipes, setRecipes] = useState(stateRecipes || []);
  const [loading, setLoading] = useState(!stateRecipes);
  const [error, setError] = useState(null);

  const [ingredients, setIngredients] = useState(stateIngredients);
  const [ingredientInput, setIngredientInput] = useState('');
  const [dietary, setDietary] = useState([]);
  const [cookTime, setCookTime] = useState('');
  const [cravings, setCravings] = useState('');
  const onDetected = (detected) => {
    const newIngredients = [...new Set(detected.filter(Boolean))].filter(
      (d) => !ingredients.includes(d)
    );
    if (newIngredients.length > 0) setIngredients((prev) => [...prev, ...newIngredients]);
  };
  const { detecting: detectingCamera, processFile } = useImageUpload(onDetected);
  const { detecting: detectingUpload, handleFile: handleImageFile } = useImageUpload(onDetected);
  const detectingImage = detectingCamera || detectingUpload;

  useEffect(() => {
    if (!stateRecipes) fetchRecipes({ ingredients: stateIngredients });
  }, []);

  const fetchRecipes = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateRecipes({
        ingredients,
        dietary,
        cookTime,
        cravings,
        ...params,
      });
      setRecipes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addIngredient = () => {
    const parts = ingredientInput.split(',').map((s) => s.trim()).filter(Boolean);
    const newOnes = parts.filter((p) => !ingredients.includes(p));
    if (newOnes.length > 0) setIngredients((prev) => [...prev, ...newOnes]);
    setIngredientInput('');
  };


  const toggleDietary = (item) => {
    setDietary((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Recipes' }]} />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">AI Recipe Finder</h1>
        <p className="text-text-secondary text-sm">Tell ChefAI what you have and what you need</p>
      </div>

      {/* Filters Panel */}
      <div className="card p-5 mb-8">
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Ingredients */}
          <div>
            <label htmlFor="ingredient-input" className="block text-sm font-medium text-gray-700 mb-2">
              Ingredients I have
            </label>
            <div className="flex gap-2 mb-2">
              <input
                id="ingredient-input"
                type="text"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addIngredient()}
                placeholder="e.g. chicken, garlic…"
                className="input-base flex-1 py-2 min-w-0"
              />
              <button onClick={addIngredient} className="btn-secondary px-3 py-2 flex-shrink-0 text-sm">Add</button>
              {/* Camera — opens live camera modal */}
              <button
                onClick={() => setCameraOpen(true)}
                disabled={detectingImage}
                title="Take a photo with your camera"
                aria-label="Take photo to detect ingredients"
                className={`btn-secondary px-3 py-2 flex-shrink-0 ${detectingCamera ? 'opacity-60' : ''}`}
              >
                {detectingCamera ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : <CameraIcon />}
              </button>

              {/* Upload — opens gallery/file picker */}
              <button
                onClick={() => imageInputRef.current?.click()}
                disabled={detectingImage}
                title="Upload from gallery"
                aria-label="Upload photo from gallery"
                className={`btn-secondary px-3 py-2 flex-shrink-0 ${detectingUpload ? 'opacity-60' : ''}`}
              >
                {detectingUpload ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : <UploadIcon />}
              </button>
              <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageFile} aria-hidden="true" />
            </div>
            {detectingImage && (
              <p className="text-xs text-primary-500 animate-pulse mb-2">🔍 Scanning ingredients from image…</p>
            )}
            {ingredients.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {ingredients.map((ing) => (
                  <span key={ing} className="chip bg-green-50 text-green-700 pr-1.5">
                    {ing}
                    <button
                      onClick={() => setIngredients((p) => p.filter((i) => i !== ing))}
                      aria-label={`Remove ${ing}`}
                      className="ml-1 hover:text-green-900"
                    >
                      <XIcon />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Cravings */}
          <div>
            <label htmlFor="cravings-input" className="block text-sm font-medium text-gray-700 mb-2">
              What are you craving?
            </label>
            <input
              id="cravings-input"
              type="text"
              value={cravings}
              onChange={(e) => setCravings(e.target.value)}
              placeholder="e.g. something spicy and comforting..."
              className="input-base py-2"
            />
          </div>
        </div>

        {/* Dietary */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Dietary preferences</label>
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

        {/* Cook Time */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Max cooking time</label>
          <div className="flex flex-wrap gap-2">
            {TIMES.map((t) => (
              <button
                key={t}
                onClick={() => setCookTime(cookTime === t ? '' : t)}
                className={`chip px-3 py-1.5 text-xs transition-all ${
                  cookTime === t
                    ? 'bg-primary-400 text-white'
                    : 'bg-muted text-text-secondary hover:bg-primary-50 hover:text-primary-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={() => fetchRecipes()} disabled={loading} className="btn-primary gap-2">
            <SparkleIcon />
            {loading ? 'Generating...' : 'Generate Recipes'}
          </button>
        </div>
      </div>

      {/* Search context */}
      {location.state?.searchQuery && (
        <div className="mb-4 flex items-center gap-2 text-sm text-text-secondary">
          <SparkleIcon /> Results for: <span className="font-medium text-gray-900">"{location.state.searchQuery}"</span>
        </div>
      )}

      {/* Results */}
      {error ? (
        <ErrorState message={error} onRetry={() => fetchRecipes()} />
      ) : loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : recipes.length === 0 ? (
        <EmptyState
          icon="🍳"
          title="No recipes yet"
          description="Adjust your filters and hit Generate to get AI-powered recipe suggestions."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {recipes.map((recipe, i) => (
            <RecipeCard
              key={recipe.id || i}
              recipe={recipe}
              isFavorite={isFavorite(recipe.id)}
              onToggleFavorite={toggleFavorite}
              imageIndex={i}
            />
          ))}
        </div>
      )}

      {cameraOpen && (
        <CameraModal
          onCapture={(file) => { processFile(file); }}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </div>
  );
}
