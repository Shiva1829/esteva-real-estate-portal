const StatCard = ({ label, value, icon: Icon, accent }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${accent || 'bg-brass/15 text-brass-dark'}`}>
      <Icon size={19} />
    </div>
    <div>
      <p className="text-2xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-charcoal/50">{label}</p>
    </div>
  </div>
);

export default StatCard;
