# ChefAI — AI-Powered Smart Cooking Assistant

> Senior Software Engineer (Frontend AI Focused) Assignment Submission

A modern, AI-integrated cooking assistant built with React + Vite, powered by Google Gemini AI. Every feature is deeply woven into the UX rather than bolted on.

---

## Live Demo

[https://chef-ai-pearl.vercel.app/](https://chef-ai-pearl.vercel.app/)

## Figma Design

> _URL to be added_

---

## Features

### Core
| Feature | Details |
|---------|---------|
| AI Smart Search | Natural language search bar with voice input (Web Speech API) and suggestion chips |
| AI Recipe Recommendations | Ingredient chips + dietary filters + cook time selector → Gemini generates 3–4 structured recipes |
| Image Ingredient Detection | Two-button UX: camera icon opens a live `getUserMedia` viewfinder modal (webcam on desktop, rear camera on mobile); gallery icon opens the file picker — Gemini Vision identifies all visible ingredients from either source |
| Recipe Detail View | Hero image, prep/cook/serves/calories/cuisine meta row, interactive step checklist, AI pro tips, nutrition highlights, Ask ChefAI shortcut |
| AI Conversational Assistant | Full-page streaming chat with conversation history, context-aware (can receive recipe from detail page) |
| Floating Chat Widget | Persistent ChefAI button on every page except the full assistant page |
| AI Meal Planner | 7-day meal plan with dietary preferences, calorie target, free-text preferences; auto-saved to localStorage |
| Favorites | Save/unsave any recipe; persisted to localStorage via `useFavorites` hook |
| Loading States | Skeleton cards, button spinners, streaming typing indicator |
| Error Handling | `ErrorBoundary` + `ErrorState` with retry button; auto-retry with 8s backoff on 429 rate-limit errors |
| Empty States | Illustrated empty states on Recipes and Saved pages |

### Bonus
| Feature | Status |
|---------|--------|
| Streaming AI responses | ✅ Real-time token streaming in chat and floating widget |
| Voice search | ✅ Web Speech API mic button on Home page, auto-submits on silence |
| Image ingredient detection | ✅ Live camera modal + separate gallery upload on Home and Recipes pages |
| 7-day meal planner | ✅ Full plan with weekly calorie summary and shopping highlights |
| Per-recipe Unsplash images | ✅ Optional Unsplash API integration for unique photos per recipe |
| Category-based image fallback | ✅ 11 cuisine/food-type categories, deterministic per recipe title |
| Docker support | ✅ Multi-stage Dockerfile + docker-compose |
| Accessibility | ✅ ARIA labels, roles, keyboard navigation, live regions |

---

## Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Search bar, voice/camera input, quick-nav feature cards |
| `/recommend` | Recipes | Filter by ingredients, dietary needs, cook time; generate AI recipes |
| `/recipe/:id` | Recipe Detail | Full recipe with ingredients, instructions, tips, favorites |
| `/assistant` | AI Chef | Full-screen streaming chat assistant |
| `/meal-planner` | Planner | Generate and save a 7-day meal plan |
| `/favorites` | Saved | All favorited recipes from localStorage |

---

## Tech Stack

| Layer | Choice | Version |
|-------|--------|---------|
| Framework | React + Vite | React 19, Vite 8 |
| Routing | React Router | v7 |
| AI | Google Gemini API | `@google/generative-ai` ^0.24.1 |
| Images | Unsplash API | REST (optional) |
| Styling | Tailwind CSS | v3 |
| State | React hooks only | No external state library |
| Persistence | localStorage | Favorites + meal plan |

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Google Gemini API key — [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- (Optional) Unsplash API Access Key — [https://unsplash.com/developers](https://unsplash.com/developers)

### Local Development
```bash
git clone https://github.com/prasadmadu/ChefAI.git
cd ChefAI
npm install
cp .env.example .env
# Edit .env — set at minimum VITE_GEMINI_API_KEY
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

### Environment Variables
```bash
# Required
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Optional — enables unique per-recipe photos via Unsplash
# Without this, recipes use curated category-based fallback images
VITE_UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here
```

### Docker
```bash
VITE_GEMINI_API_KEY=your_key docker-compose up --build
```
Open [http://localhost:3000](http://localhost:3000)

### Production Build
```bash
npm run build
# Serve the dist/ folder with any static host
```

---

## Architecture

```
src/
├── components/
│   ├── layout/        # Header (sticky nav, mobile drawer), Layout wrapper
│   └── ui/            # RecipeCard, ChatBubble, ChatWidget, SkeletonCard,
│                      # EmptyState, ErrorState, ErrorBoundary, Breadcrumb,
│                      # CameraModal (getUserMedia viewfinder + capture)
├── pages/             # One file per route
│   ├── Home.jsx
│   ├── Recommendations.jsx
│   ├── RecipeDetail.jsx
│   ├── CookingAssistant.jsx
│   ├── MealPlanner.jsx
│   └── Favorites.jsx
├── services/
│   └── claudeService.js   # All Gemini API calls, model fallback, streaming,
│                          # Unsplash image fetching, recipe normalisation
├── hooks/
│   ├── useFavorites.js    # localStorage favorites with dedup
│   ├── useVoiceSearch.js  # Web Speech API wrapper
│   ├── useImageUpload.js  # File → base64, triggers ingredient detection; exposes handleFile (input event) and processFile (File object) for camera vs. upload sources
│   └── useStreamingChat.js # Streaming chat state management
└── utils/
    └── prompts.js         # All system prompts and prompt builder functions
```

**Service layer pattern:** All Gemini and Unsplash API calls live in `claudeService.js`. No page or component imports `@google/generative-ai` directly. Swapping AI providers requires changing one file.

**Error boundary:** A React class `ErrorBoundary` wraps all page content so unexpected crashes show a human-readable fallback instead of a blank screen.

---

## AI Integration

### Model Fallback Chain
The service tries models in order of free-tier quota, caching the first working one for the session. Detection happens on the first real API call — no wasted ping requests.

```
gemini-3.1-flash-lite → gemini-3.5-flash → gemini-3-flash → gemini-2.5-flash-lite → gemini-2.5-flash → gemini-2.5-flash-preview-05-20
```

Vision (image detection) uses a separate candidate list prioritising multimodal-capable models:
```
gemini-2.5-flash → gemini-2.5-flash-preview-05-20 → gemini-3.5-flash → gemini-3-flash
```

### AI Role Per Feature
| Feature | AI Role |
|---------|---------|
| Home search | `SEARCH_SYSTEM_PROMPT` — parses natural language → structured recipe results |
| Recipe recommendations | `RECIPE_SYSTEM_PROMPT` — generates full JSON recipes from ingredients/dietary/time constraints |
| Recipe detail | `RECIPE_SYSTEM_PROMPT` — enriches partial card data with full ingredients, instructions, AI tips |
| Image ingredient detection | `IMAGE_DETECTION_PROMPT` — Gemini Vision returns a JSON array of ingredient names |
| Cooking assistant | `ASSISTANT_SYSTEM_PROMPT` — streaming conversational Q&A with full chat history (capped at 10 exchanges) |
| Meal planner | `MEAL_PLAN_PROMPT` — generates a balanced 7-day plan with per-meal macros and weekly summary |

### Recipe Data Normalisation
Every recipe returned from any AI call passes through `normalizeRecipes()` before reaching the UI:

- **Field aliases resolved:** `cookTime` picks from `totalTime / time / cookingTime / prepTime` if the primary field is missing
- **Numeric coercion:** `calories` and `servings` are parsed to numbers; `servings` defaults to 2
- **Title fallback:** `name` → `"Untitled Recipe"`
- **Ingredients:** plain strings converted to `{ item, amount }` objects
- **Instructions:** plain strings converted to `{ step, text }` objects
- **ID:** generated as `recipe-{timestamp}-{index}` if missing or set to the placeholder `"unique-id"`

### Image System
1. **Unsplash API** (if `VITE_UNSPLASH_ACCESS_KEY` is set): each recipe fetches a unique landscape photo using its `imageQuery` field (a 1–2 word food keyword the AI includes) or the full title. Fetches run in parallel via `Promise.all`.
2. **Category fallback** (no API key, or if the fetch fails): a deterministic Unsplash photo is selected from a curated pool of 11 food categories — Italian, Asian, Indian, Mexican, American, Mediterranean, Salad, Soup, Seafood, Breakfast, Dessert. Category is resolved from `cuisine` → `tags` → title keyword matching. The title hash picks consistently within the category, so the same recipe always gets the same image.

---

## Prompt Engineering

**Structured JSON output:** Every recipe prompt specifies the exact JSON schema the AI must return, including `imageQuery` for image search. `parseRecipeJSON` handles markdown code fences, bare arrays, and bare objects as fallbacks across 4 extraction strategies.

**System prompts are role-based:**
- `RECIPE_SYSTEM_PROMPT` — culinary expert; returns `{ recipes: [...] }` with all required fields
- `SEARCH_SYSTEM_PROMPT` — smart search engine; parses user intent then generates matching recipes
- `ASSISTANT_SYSTEM_PROMPT` — conversational cooking helper; markdown-formatted responses
- `IMAGE_DETECTION_PROMPT` — ingredient identifier; returns a JSON array only
- `MEAL_PLAN_PROMPT` — meal planning specialist; returns a structured 7-day plan with weekly summary

**Input sanitisation:** All user-supplied values (ingredients, dietary prefs, cook time, cravings) are stripped of newlines and capped at 200 characters before being inserted into prompts.
