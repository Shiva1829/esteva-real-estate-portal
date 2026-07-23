import { AMENITIES } from '../../utils/constants';

const FilterPanel = ({ filters, setFilters, onApply }) => {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const toggleAmenity = (a) => {
    const current = filters.amenities ? filters.amenities.split(',') : [];
    const next = current.includes(a) ? current.filter((x) => x !== a) : [...current, a];
    update('amenities', next.join(','));
  };

  return (
    <div className="card space-y-6 p-5">
      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">Property Type</h4>
        <select className="input" value={filters.propertyType || ''} onChange={(e) => update('propertyType', e.target.value)}>
          <option value="">All Types</option>
          {['Apartment', 'Flat', 'Villa', 'Independent House', 'Plot', 'Farmhouse', 'Shop', 'Office', 'Warehouse', 'Industrial Land'].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">BHK</h4>
        <div className="flex flex-wrap gap-2">
          {['1 BHK', '2 BHK', '3 BHK', '4 BHK', '4+ BHK'].map((b) => (
            <button
              key={b}
              onClick={() => update('bhk', filters.bhk === b ? '' : b)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                filters.bhk === b ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">Budget (₹)</h4>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" className="input" value={filters.minPrice || ''} onChange={(e) => update('minPrice', e.target.value)} />
          <input type="number" placeholder="Max" className="input" value={filters.maxPrice || ''} onChange={(e) => update('maxPrice', e.target.value)} />
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">Furnishing</h4>
        <select className="input" value={filters.furnishing || ''} onChange={(e) => update('furnishing', e.target.value)}>
          <option value="">Any</option>
          <option>Fully Furnished</option>
          <option>Semi Furnished</option>
          <option>Unfurnished</option>
        </select>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">Posted By</h4>
        <select className="input" value={filters.postedByRole || ''} onChange={(e) => update('postedByRole', e.target.value)}>
          <option value="">Anyone</option>
          <option value="owner">Owner</option>
          <option value="agent">Agent</option>
          <option value="builder">Builder</option>
        </select>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-ink">Amenities</h4>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.slice(0, 8).map((a) => (
            <button
              key={a}
              onClick={() => toggleAmenity(a)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                filters.amenities?.includes(a) ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <button onClick={onApply} className="btn-primary w-full">Apply Filters</button>
    </div>
  );
};

export default FilterPanel;
