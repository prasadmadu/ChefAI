import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import RecipeCard from '../components/ui/RecipeCard';
import EmptyState from '../components/ui/EmptyState';
import Breadcrumb from '../components/ui/Breadcrumb';

export default function Favorites() {
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Saved Recipes' }]} />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Saved Recipes</h1>
          <p className="text-text-secondary text-sm">
            {favorites.length} recipe{favorites.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        {favorites.length > 0 && (
          <button
            onClick={() => navigate('/recommend')}
            className="btn-primary text-sm"
          >
            Find More
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          icon="🤍"
          title="No saved recipes yet"
          description="Tap the heart icon on any recipe to save it here for quick access."
          action={
            <button
              onClick={() => navigate('/recommend')}
              className="btn-primary"
            >
              Explore Recipes
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {favorites.map((recipe, i) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={isFavorite(recipe.id)}
              onToggleFavorite={toggleFavorite}
              imageIndex={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
