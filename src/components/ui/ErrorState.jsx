export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-2xl mb-4">
        ⚠️
      </div>
      <h3 className="font-semibold text-gray-900 text-base mb-2">Something went wrong</h3>
      <p className="text-text-secondary text-sm max-w-sm mb-5">
        {message || 'Failed to load. Please check your API key and try again.'}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-sm">
          Try again
        </button>
      )}
    </div>
  );
}
