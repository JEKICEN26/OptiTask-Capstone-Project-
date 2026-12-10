export default function MasterLoading() {
  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <div className="h-7 w-44 animate-pulse rounded-md bg-hover" />
      <div className="mt-2 h-4 w-80 animate-pulse rounded-md bg-hover" />
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-[10px] border border-line bg-surface" />
        <div className="h-56 animate-pulse rounded-[10px] border border-line bg-surface" />
        <div className="h-64 animate-pulse rounded-[10px] border border-line bg-surface lg:col-span-2" />
      </div>
    </main>
  );
}
