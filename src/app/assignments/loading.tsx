export default function AssignmentsLoading() {
  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-7 w-36 animate-pulse rounded-md bg-hover" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded-md bg-hover" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-lg bg-hover" />
      </div>

      <div className="mt-4 h-16 animate-pulse rounded-[10px] border border-line bg-surface" />

      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-3 rounded-[10px] border border-line bg-surface p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-md bg-hover" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-[10px] border border-line bg-surface" />
      </div>
    </main>
  );
}
