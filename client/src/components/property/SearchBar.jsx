import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';

const SearchBar = ({ compact }) => {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('sell');
  const [category, setCategory] = useState('residential');
  const [keyword, setKeyword] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({ listingType, category });
    if (keyword) params.set('keyword', keyword);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className={`card w-full ${compact ? 'p-2' : 'p-3'}`}>
      <div className="flex flex-wrap gap-2 border-b border-ink/8 pb-2 mb-2">
        {['sell', 'rent', 'lease'].map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setListingType(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
              listingType === t ? 'bg-ink text-paper' : 'text-charcoal/60 hover:bg-ink/5'
            }`}
          >
            {t === 'sell' ? 'Buy' : t}
          </button>
        ))}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ml-auto rounded-full border border-ink/10 bg-transparent px-3 py-1.5 text-xs font-medium capitalize text-charcoal/70 outline-none"
        >
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </select>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search by city, locality, or project name"
            className="input !pl-11"
          />
        </div>
        <button type="submit" className="btn-accent px-8">Search</button>
      </div>
    </form>
  );
};

export default SearchBar;
