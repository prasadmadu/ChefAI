import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  RECIPE_SYSTEM_PROMPT,
  SEARCH_SYSTEM_PROMPT,
  ASSISTANT_SYSTEM_PROMPT,
  IMAGE_DETECTION_PROMPT,
  MEAL_PLAN_PROMPT,
  buildRecipePrompt,
  buildMealPlanPrompt,
} from '../utils/prompts';

// Models ordered by RPD quota (highest first) based on Google AI Studio free tier.
const MODEL_CANDIDATES = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
  'gemini-3-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-05-20',
];

// Vision-capable models for image ingredient detection
const VISION_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-05-20',
  'gemini-3.5-flash',
  'gemini-3-flash',
];

let resolvedModel = null;
let resolvedVisionModel = null;

const getClient = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is not set in your .env file');
  return new GoogleGenerativeAI(apiKey);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const withModelFallback = async (systemInstruction, fn, candidates = MODEL_CANDIDATES, resolvedRef = null) => {
  const current = resolvedRef ? resolvedRef.value : resolvedModel;
  if (current) {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: current, systemInstruction });
    return fn(model);
  }

  const genAI = getClient();
  for (const name of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: name, systemInstruction });
      const result = await fn(model);
      if (resolvedRef) resolvedRef.value = name;
      else resolvedModel = name;
      console.log(`[ChefAI] Using model: ${name}`);
      return result;
    } catch (err) {
      const is404 = err?.message?.includes('404') || err?.message?.includes('not found');
      if (is404) continue;
      throw err;
    }
  }
  throw new Error('No supported Gemini model found. Check your key at https://aistudio.google.com/app/apikey');
};

const withRetry = async (fn, retries = 1) => {
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      const is429 = err?.message?.includes('429');
      if (is429 && i < retries) { await sleep(8000); continue; }
      throw err;
    }
  }
};

const FOOD_CATEGORY_IMAGES = {
  italian:       ['1555396273-122e2a9e0e41', '1621996346565-e3dbc646d9a9', '1563379091339-03b21ab4a4f8'],
  asian:         ['1569050467447-ce54b3bbc37d', '1617093727343-374698b1b08d', '1547592180-85f173990554'],
  indian:        ['1596797038530-2c107229654b', '1631452180519-a7fc7e1e8960', '1585937421612-70a008356fbe'],
  mexican:       ['1565299585323-38d6b0865b47', '1624300629298-41b40fe7136b', '1551504734-5da7e163874c'],
  american:      ['1550317138-10000687a72b', '1568901346375-23c9450c58cd', '1494972688394-4818b68f5e42'],
  mediterranean: ['1546069901-ba9599a7e63c', '1512621776951-a57141f2eefd', '1504674900247-0877df9cc836'],
  salad:         ['1512621776951-a57141f2eefd', '1546069901-ba9599a7e63c', '1565299624946-b28f40a0ae38'],
  soup:          ['1547592180-85f173990554', '1534422298391-e4f8c172dddb', '1608835291093-394b0c943a75'],
  seafood:       ['1559847580-32e7f8efcadf', '1519708227418-a2f2f49fdf7b', '1563245372-f21724e3856d'],
  breakfast:     ['1533920379810-6bedac961555', '1525351484163-7529414344d8', '1484723091739-30a097e8f929'],
  dessert:       ['1551024506-0bccd828d307', '1488477181228-be0b3539feac', '1563805042-7f8fb8b2b0e5'],
  default:       ['1567620905732-2d1ec7ab7445', '1504674900247-0877df9cc836', '1555939594-58d7cb561ad1',
                  '1565299624946-b28f40a0ae38', '1546069901-ba9599a7e63c', '1512621776951-a57141f2eefd'],
};

const CUISINE_CATEGORY_MAP = {
  italian: 'italian', pasta: 'italian', pizza: 'italian',
  asian: 'asian', chinese: 'asian', japanese: 'asian', thai: 'asian', korean: 'asian', vietnamese: 'asian',
  indian: 'indian',
  mexican: 'mexican',
  american: 'american', bbq: 'american', burger: 'american',
  mediterranean: 'mediterranean', greek: 'mediterranean', 'middle eastern': 'mediterranean',
};

const TAG_CATEGORY_MAP = {
  salad: 'salad', healthy: 'salad', vegan: 'salad', vegetarian: 'salad',
  soup: 'soup', stew: 'soup',
  seafood: 'seafood', fish: 'seafood', shrimp: 'seafood',
  breakfast: 'breakfast', brunch: 'breakfast',
  dessert: 'dessert', cake: 'dessert', sweet: 'dessert',
};

const isSafeUrl = (url) => {
  try { const u = new URL(url); return u.protocol === 'https:' || u.protocol === 'http:'; }
  catch { return false; }
};

const getCategory = (recipe) => {
  const cuisine = (recipe.cuisine || '').toLowerCase();
  if (CUISINE_CATEGORY_MAP[cuisine]) return CUISINE_CATEGORY_MAP[cuisine];

  const tags = (recipe.tags || []).map((t) => t.toLowerCase());
  for (const tag of tags) {
    if (TAG_CATEGORY_MAP[tag]) return TAG_CATEGORY_MAP[tag];
  }

  const title = (recipe.title || '').toLowerCase();
  const allKeywords = { ...CUISINE_CATEGORY_MAP, ...TAG_CATEGORY_MAP };
  for (const [keyword, category] of Object.entries(allKeywords)) {
    if (title.includes(keyword)) return category;
  }

  return 'default';
};

const getRecipeImage = (recipe) => {
  const pool = FOOD_CATEGORY_IMAGES[getCategory(recipe)];
  const hash = (recipe.title || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const id = pool[hash % pool.length];
  return `https://images.unsplash.com/photo-${id}?w=800&h=450&fit=crop`;
};

const normalizeIngredients = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item) =>
    typeof item === 'string' ? { item, amount: '' } : item
  );
};

const normalizeInstructions = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item, i) =>
    typeof item === 'string' ? { step: i + 1, text: item } : item
  );
};

const normalizeRecipes = (raw) => {
  let list;
  if (Array.isArray(raw)) list = raw;
  else if (Array.isArray(raw?.recipes)) list = raw.recipes;
  else if (raw?.title) list = [raw];
  else return [];

  return list.map((r, i) => {
    const cookTime = r.cookTime || r.totalTime || r.time || r.cookingTime || r.prepTime || '';
    const calories = Number(r.calories || r.cal || r.kcal || 0) || null;
    const servings = Number(r.servings || r.serves || r.yield || 0) || 2;
    const title = r.title || r.name || 'Untitled Recipe';
    const image = r.image && isSafeUrl(r.image) ? r.image : getRecipeImage(r);

    return {
      ...r,
      id: r.id && r.id !== 'unique-id' ? r.id : `recipe-${Date.now()}-${i}`,
      title,
      cookTime,
      calories,
      servings,
      image,
      ingredients: normalizeIngredients(r.ingredients),
      instructions: normalizeInstructions(r.instructions),
    };
  });
};

const parseRecipeJSON = (text) => {
  const candidates = [
    text.trim(),
    text.match(/```(?:json)?\n?([\s\S]*?)\n?```/)?.[1]?.trim(),
    text.match(/(\[[\s\S]*\])/)?.[1]?.trim(),
    text.match(/(\{[\s\S]*\})/)?.[1]?.trim(),
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      const recipes = normalizeRecipes(parsed);
      if (recipes.length > 0) return recipes;
    } catch { /* try next */ }
  }
  return [];
};

const parseJSON = (text) => {
  const candidates = [
    text.trim(),
    text.match(/```(?:json)?\n?([\s\S]*?)\n?```/)?.[1]?.trim(),
    text.match(/(\[[\s\S]*\])/)?.[1]?.trim(),
    text.match(/(\{[\s\S]*\})/)?.[1]?.trim(),
  ].filter(Boolean);

  for (const candidate of candidates) {
    try { return JSON.parse(candidate); } catch { /* try next */ }
  }
  return null;
};

// ─── Unsplash image enrichment ───────────────────────────────────────────────

const fetchRecipeImage = async (query) => {
  const key = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
  if (!key || !query) return null;
  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&client_id=${key}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.urls?.regular || null;
  } catch {
    return null;
  }
};

const enrichWithImages = async (recipes) => {
  if (!recipes.length) return recipes;
  const fetched = await Promise.all(
    recipes.map((r) => fetchRecipeImage(r.imageQuery || r.title))
  );
  return recipes.map((r, i) => ({ ...r, image: fetched[i] || r.image }));
};

// ─── Recipe generation ───────────────────────────────────────────────────────

export const generateRecipes = async (params) => {
  const result = await withRetry(() =>
    withModelFallback(RECIPE_SYSTEM_PROMPT, (m) => m.generateContent(buildRecipePrompt(params)))
  );
  return enrichWithImages(parseRecipeJSON(result.response.text()));
};

export const searchRecipes = async (query) => {
  const result = await withRetry(() =>
    withModelFallback(SEARCH_SYSTEM_PROMPT, (m) => m.generateContent(`Search query: "${query}"`))
  );
  return enrichWithImages(parseRecipeJSON(result.response.text()));
};

export const getRecipeDetail = async (recipeTitle, existingRecipe = null) => {
  const prompt = existingRecipe
    ? `Provide additional AI cooking tips and nutritional insights for: ${JSON.stringify(existingRecipe, null, 2)}`
    : `Generate a complete detailed recipe for: ${recipeTitle}`;

  const result = await withRetry(() =>
    withModelFallback(RECIPE_SYSTEM_PROMPT, (m) => m.generateContent(prompt))
  );
  const recipes = parseRecipeJSON(result.response.text());
  const single = Array.isArray(recipes) ? recipes[0] : recipes;
  if (!single) return single;
  const [enriched] = await enrichWithImages([single]);
  return enriched;
};

// ─── Streaming assistant ─────────────────────────────────────────────────────

export const streamCookingAssistant = async (messages, onChunk, onDone) => {
  // Cap history to last 10 exchanges to control token usage and latency
  const MAX_HISTORY = 10;
  const history = messages
    .slice(Math.max(0, messages.length - MAX_HISTORY - 1), -1)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
  const lastMessage = messages[messages.length - 1].content;

  const genAI = getClient();
  const modelName = resolvedModel || MODEL_CANDIDATES[0];
  const model = genAI.getGenerativeModel({ model: modelName, systemInstruction: ASSISTANT_SYSTEM_PROMPT });
  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(lastMessage);

  let fullText = '';
  let done = false;
  // 30s timeout — if stream stalls, resolve with whatever arrived so far
  const timeout = setTimeout(() => {
    if (!done) { done = true; onDone(fullText); }
  }, 30_000);
  try {
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      fullText += chunkText;
      onChunk(chunkText);
    }
  } finally {
    clearTimeout(timeout);
  }
  if (!done) onDone(fullText);
};

// ─── Image ingredient detection ──────────────────────────────────────────────

export const detectIngredientsFromImage = async (base64Image, mimeType = 'image/jpeg') => {
  const visionRef = { value: resolvedVisionModel };

  const result = await withRetry(() =>
    withModelFallback(
      IMAGE_DETECTION_PROMPT,
      (m) =>
        m.generateContent([
          { text: 'Identify all food ingredients visible in this image.' },
          { inlineData: { mimeType, data: base64Image } },
        ]),
      VISION_CANDIDATES,
      visionRef
    )
  );

  resolvedVisionModel = visionRef.value;
  const text = result.response.text();
  const parsed = parseJSON(text);

  if (Array.isArray(parsed)) return parsed;
  // Fallback: extract comma-separated words if JSON fails
  return text
    .replace(/[\[\]"]/g, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

// ─── Meal planner ────────────────────────────────────────────────────────────

export const generateMealPlan = async (preferences = {}) => {
  const result = await withRetry(() =>
    withModelFallback(MEAL_PLAN_PROMPT, (m) => m.generateContent(buildMealPlanPrompt(preferences)))
  );

  const parsed = parseJSON(result.response.text());
  if (parsed?.plan) return parsed;
  return { plan: [], weekSummary: null };
};
