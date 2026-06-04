import { Link } from 'react-router-dom';

const difficultyColors = {
  Easy: 'bg-green-50 text-green-700',
  Medium: 'bg-yellow-50 text-yellow-700',
  Hard: 'bg-red-50 text-red-700',
};

const HeartIcon = ({ filled }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);

export default function RecipeCard({ recipe, isFavorite, onToggleFavorite }) {

  return (
    <article
      className="card overflow-hidden group hover:shadow-card-hover transition-all duration-200 animate-fade-in"
      aria-label={recipe.title}
    >
      <div className="relative overflow-hidden h-44">
        <img
          src={recipe.image}
          alt={`${recipe.title} dish`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        <button
          onClick={() => onToggleFavorite?.(recipe)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all duration-150 ${
            isFavorite
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
          }`}
        >
          <HeartIcon filled={isFavorite} />
        </button>

        <span className={`absolute top-3 left-3 chip text-xs ${difficultyColors[recipe.difficulty] || 'bg-gray-100 text-gray-600'}`}>
          {recipe.difficulty}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-base leading-snug mb-1 line-clamp-2">
          {recipe.title}
        </h3>
        <p className="text-text-secondary text-xs line-clamp-2 mb-3">{recipe.description}</p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {(recipe.cookTime || recipe.prepTime || recipe.totalTime) && (
            <span className="flex items-center gap-1 text-text-muted text-xs">
              <ClockIcon />
              {recipe.cookTime || recipe.prepTime || recipe.totalTime}
            </span>
          )}
          {recipe.calories && (
            <span className="text-text-muted text-xs">· {recipe.calories} cal</span>
          )}
          {recipe.servings && (
            <span className="text-text-muted text-xs">· {recipe.servings} serves</span>
          )}
          {recipe.cuisine && (
            <span className="chip bg-muted text-text-secondary text-xs ml-auto">{recipe.cuisine}</span>
          )}
        </div>

        {recipe.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {recipe.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip bg-primary-50 text-primary-600 text-xs capitalize">
                {tag}
              </span>
            ))}
          </div>
        )}

        <Link
          to={`/recipe/${recipe.id}`}
          state={{ recipe }}
          className="mt-3 block w-full text-center btn-primary text-xs py-2"
        >
          View Recipe
        </Link>
      </div>
    </article>
  );
}
