export default function DashboardLoading() {
  return (
    <main className="px-4 pt-6 pb-6 space-y-6 flex-1 animate-pulse">
      <div className="space-y-2">
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-3 w-56 bg-slate-100 dark:bg-slate-800/60 rounded-lg" />
      </div>
      <div className="h-36 w-full bg-white dark:bg-card border border-slate-100 dark:border-border rounded-2xl" />
      <div className="flex gap-4 overflow-hidden">
        <div className="h-44 w-72 shrink-0 bg-white dark:bg-card border border-slate-100 dark:border-border rounded-3xl" />
        <div className="h-44 w-72 shrink-0 bg-white dark:bg-card border border-slate-100 dark:border-border rounded-3xl" />
      </div>
      <div className="h-64 w-full bg-white dark:bg-card border border-slate-100 dark:border-border rounded-3xl" />
    </main>
  );
}
