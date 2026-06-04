import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchRecipes } from '../services/claudeService';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import { useImageUpload } from '../hooks/useImageUpload';
import ErrorState from '../components/ui/ErrorState';
import CameraModal from '../components/ui/CameraModal';

const suggestions = [
  'Healthy high-protein dinner under 500 calories',
  'Quick 20-minute vegetarian meals',
  'Comfort food for cold weather',
  'Low-carb Italian dishes',
  'Budget-friendly meal prep ideas',
];

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const SparkleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L9.09 9.09 2 12l7.09 2.91L12 22l2.91-7.09L22 12l-7.09-2.91L12 2z" />
  </svg>
);
const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);
const MicIcon = ({ active }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
  </svg>
);
const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);
const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const imageInputRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const { listening, transcript, supported, error: voiceError, start, stop } = useVoiceSearch();
  const onDetected = (detected) => {
    if (detected.length > 0) navigate('/recommend', { state: { ingredients: detected } });
    else setError('No ingredients detected. Try a clearer photo.');
  };
  const { detecting: detectingCamera, processFile } = useImageUpload(onDetected);
  const { detecting: detectingUpload, handleFile: handleImageFile } = useImageUpload(onDetected);
  const detectingImage = detectingCamera || detectingUpload;

  // Sync voice transcript into search input
  useEffect(() => {
    if (transcript) setQuery(transcript);
  }, [transcript]);

  const handleSearch = useCallback(async (searchQuery) => {
    const q = searchQuery || query;
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const recipes = await searchRecipes(q);
      navigate('/recommend', { state: { recipes, searchQuery: q } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query, navigate]);

  // Ref always points to latest handleSearch — prevents voice effect re-firing on every keystroke
  const handleSearchRef = useRef(handleSearch);
  useEffect(() => { handleSearchRef.current = handleSearch; });

  // Auto-search when voice stops and there's a transcript
  useEffect(() => {
    if (!listening && transcript.trim()) {
      handleSearchRef.current(transcript.trim());
    }
  }, [listening, transcript]);

  const toggleVoice = () => (listening ? stop() : start());


  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-background to-green-50 py-14 sm:py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 chip bg-primary-100 text-primary-600 mb-5 px-3 py-1.5 text-xs sm:text-sm font-medium">
            <SparkleIcon /> AI-Powered Cooking
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-4 sm:mb-6">
            Your personal{' '}
            <span className="ai-gradient-text">AI Chef</span>
            <br className="hidden sm:block" />{' '}is ready to cook
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-xl mx-auto mb-8 sm:mb-10 px-2">
            Tell us what you have, what you crave, or what you need — ChefAI creates the perfect recipe just for you.
          </p>

          {/* Search box — two rows on mobile */}
          <div className="max-w-2xl mx-auto">
            <div
              className={`flex items-center gap-1.5 p-1.5 rounded-2xl bg-surface border-2 shadow-card-hover transition-all duration-200 ${
                listening ? 'border-red-400' : 'border-border-color focus-within:border-primary-400'
              }`}
            >
              <div className="pl-2 text-text-muted flex-shrink-0 hidden sm:block">
                <SearchIcon />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={listening ? 'Listening…' : detectingImage ? 'Scanning…' : 'Search recipes…'}
                className="flex-1 min-w-0 bg-transparent text-sm text-gray-900 placeholder:text-text-muted focus:outline-none py-2.5 px-2"
                disabled={loading || detectingImage}
                aria-label="Search recipes"
              />

              {/* Icon buttons group */}
              <div className="flex items-center gap-0.5 flex-shrink-0">
                {/* Camera — opens live camera modal */}
                <button
                  onClick={() => setCameraOpen(true)}
                  disabled={loading || detectingImage}
                  aria-label="Take photo to detect ingredients"
                  title="Take a photo with your camera"
                  className={`p-2 rounded-xl transition-all duration-150 ${
                    detectingCamera ? 'text-primary-500 animate-pulse' : 'text-text-muted hover:text-primary-500 hover:bg-primary-50'
                  }`}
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
                  disabled={loading || detectingImage}
                  aria-label="Upload photo to detect ingredients"
                  title="Upload a photo from your gallery"
                  className={`p-2 rounded-xl transition-all duration-150 ${
                    detectingUpload ? 'text-primary-500 animate-pulse' : 'text-text-muted hover:text-primary-500 hover:bg-primary-50'
                  }`}
                >
                  {detectingUpload ? (
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : <UploadIcon />}
                </button>
                <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageFile} aria-hidden="true" />

                {/* Mic */}
                {supported && (
                  <button
                    onClick={toggleVoice}
                    disabled={loading || detectingImage}
                    aria-label={listening ? 'Stop listening' : 'Voice search'}
                    className={`p-2 rounded-xl transition-all duration-150 ${
                      listening ? 'text-red-500 bg-red-50 animate-pulse' : 'text-text-muted hover:text-primary-500 hover:bg-primary-50'
                    }`}
                  >
                    <MicIcon active={listening} />
                  </button>
                )}
              </div>

              {/* Search button — icon only on mobile, text on sm+ */}
              <button
                onClick={() => handleSearch()}
                disabled={loading || !query.trim()}
                className="btn-primary flex-shrink-0 h-10 px-3 sm:px-5 rounded-xl"
                aria-label="Search"
              >
                {loading ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <>
                    <span className="hidden sm:inline mr-1.5">Search</span>
                    <SparkleIcon />
                  </>
                )}
              </button>
            </div>

            {/* Status messages */}
            {(listening || detectingImage) && (
              <p className={`mt-2 text-xs animate-pulse text-center ${listening ? 'text-red-500' : 'text-primary-500'}`}>
                {listening ? '🎙 Listening… speak your recipe idea' : '🔍 Scanning photo for ingredients…'}
              </p>
            )}
            {voiceError && !listening && (
              <p className="mt-2 text-xs text-red-500 text-center">{voiceError}</p>
            )}
          </div>

          {/* Suggestions */}
          <div className="mt-5 flex flex-wrap justify-center gap-2" role="list" aria-label="Search suggestions">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => handleSearch(s)}
                disabled={loading}
                role="listitem"
                className="chip bg-surface border border-border-color text-text-secondary text-xs hover:bg-muted hover:border-primary-200 hover:text-primary-600 transition-all duration-150 px-3 py-1.5"
              >
                {s}
              </button>
            ))}
          </div>

          {error && <div className="mt-6"><ErrorState message={error} onRetry={() => handleSearch()} /></div>}
        </div>
      </section>

      {/* Feature Cards — horizontal scroll on mobile */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {[
            { emoji: '🧠', title: 'Smart Recipes', desc: 'Enter ingredients you have and get AI-curated recipes tailored to your dietary needs.', to: '/recommend', cta: 'Get Recipes' },
            { emoji: '💬', title: 'AI Cooking Assistant', desc: 'Chat with ChefAI for substitutions, cooking tips, nutritional advice, and more.', to: '/assistant', cta: 'Start Chatting' },
            { emoji: '📅', title: 'Meal Planner', desc: 'Generate a balanced 7-day meal plan tailored to your preferences and goals.', to: '/meal-planner', cta: 'Plan My Week' },
          ].map(({ emoji, title, desc, to, cta }) => (
            <div
              key={title}
              className="card p-5 sm:p-6 hover:shadow-card-hover transition-all duration-200 cursor-pointer group flex sm:flex-col gap-4 sm:gap-0 items-start"
              onClick={() => navigate(to)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(to)}
              aria-label={`${title}: ${cta}`}
            >
              <div className="text-2xl sm:text-3xl sm:mb-4 flex-shrink-0">{emoji}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">{title}</h3>
                <p className="text-text-secondary text-xs sm:text-sm leading-relaxed sm:mb-4 line-clamp-2 sm:line-clamp-none">{desc}</p>
                <button className="hidden sm:flex btn-ghost text-primary-500 px-0 group-hover:gap-3 transition-all mt-2">
                  {cta} <ArrowIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {cameraOpen && (
        <CameraModal
          onCapture={(file) => { processFile(file); }}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </div>
  );
}
