export default function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="h-44 skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-4 skeleton rounded-full w-3/4" />
        <div className="h-3 skeleton rounded-full w-full" />
        <div className="h-3 skeleton rounded-full w-2/3" />
        <div className="flex gap-2 mt-2">
          <div className="h-6 skeleton rounded-full w-16" />
          <div className="h-6 skeleton rounded-full w-20" />
        </div>
        <div className="h-8 skeleton rounded-xl mt-2" />
      </div>
    </div>
  );
}
