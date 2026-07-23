const EmptyState = ({ title, message, action }) => (
  <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-ink/15 bg-white/50 px-6 py-16 text-center">
    <h3 className="font-display text-xl text-ink">{title}</h3>
    {message && <p className="mt-2 max-w-sm text-sm text-charcoal/60">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
