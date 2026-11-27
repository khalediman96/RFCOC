export default function Loading() {
  return (
    <div className="dashboard-shell py-10">
      <div className="dashboard-inner animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-surface" />
        <div className="h-40 rounded bg-surface" />
      </div>
    </div>
  );
}