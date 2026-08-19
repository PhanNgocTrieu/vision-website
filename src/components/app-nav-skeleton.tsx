export const AppNavSkeleton = () => (
  <div className="space-y-5 px-2 py-3" aria-hidden>
    {["a", "b", "c"].map((group) => (
      <div key={group} className="space-y-2">
        <div className="mx-2 h-2 w-16 rounded bg-sidebar-accent/80" />
        <div className="h-9 rounded-md bg-sidebar-accent/50" />
        <div className="h-9 rounded-md bg-sidebar-accent/40" />
      </div>
    ))}
  </div>
);
