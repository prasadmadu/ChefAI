import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'chefai_favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Debounced localStorage write — only syncs 400ms after last change
  const timerRef = useRef(null);
  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      } catch (e) {
        console.warn('[useFavorites] Could not save to localStorage:', e.message);
      }
    }, 400);
    return () => clearTimeout(timerRef.current);
  }, [favorites]);

  const addFavorite = useCallback((recipe) => {
    setFavorites((prev) => {
      if (prev.find((r) => r.id === recipe.id)) return prev;
      return [{ ...recipe, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((recipeId) => {
    setFavorites((prev) => prev.filter((r) => r.id !== recipeId));
  }, []);

  const toggleFavorite = useCallback((recipe) => {
    setFavorites((prev) => {
      const isFav = prev.some((r) => r.id === recipe.id);
      if (isFav) return prev.filter((r) => r.id !== recipe.id);
      return [{ ...recipe, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []); // stable reference — never recreated

  const isFavorite = useCallback(
    (recipeId) => favorites.some((r) => r.id === recipeId),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite, addFavorite, removeFavorite };
};
