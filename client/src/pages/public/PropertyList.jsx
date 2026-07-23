import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSliders, FiX } from 'react-icons/fi';
import { propertyAPI, wishlistAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import PropertyCard from '../../components/property/PropertyCard';
import FilterPanel from '../../components/property/FilterPanel';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

const PropertyList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [savedIds, setSavedIds] = useState([]);

  const filters = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);

  useEffect(() => {
    setLoading(true);
    propertyAPI
      .list(filters)
      .then(({ data }) => setResult(data))
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    if (user?.role === 'customer') {
      wishlistAPI.list().then(({ data }) => setSavedIds(data.wishlist.map((w) => w.property?._id)));
    }
  }, [user]);

  const setFilters = (updater) => {
    const current = Object.fromEntries(searchParams.entries());
    const next = typeof updater === 'function' ? updater(current) : updater;
    Object.keys(next).forEach((k) => (next[k] === '' || next[k] === undefined) && delete next[k]);
    setSearchParams(next);
  };

  const goToPage = (page) => setFilters((prev) => ({ ...prev, page }));

  const toggleWishlist = async (propertyId) => {
    if (!user) return toast.error('Please sign in to save properties.');
    try {
      if (savedIds.includes(propertyId)) {
        await wishlistAPI.remove(propertyId);
        setSavedIds((prev) => prev.filter((id) => id !== propertyId));
      } else {
        await wishlistAPI.add(propertyId);
        setSavedIds((prev) => [...prev, propertyId]);
      }
    } catch (err) {
      toast.error('Could not update wishlist.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl">Browse Properties</h1>
          <p className="mt-1 text-sm text-charcoal/60">{result?.total ?? '—'} properties found</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input !w-auto"
            value={filters.sort || ''}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
          >
            <option value="">Sort: Relevance</option>
            <option value="latest">Newest First</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="popular">Most Viewed</option>
          </select>
          <button onClick={() => setShowFilters(true)} className="btn-outline lg:hidden">
            <FiSliders size={15} /> Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <FilterPanel filters={filters} setFilters={setFilters} onApply={() => {}} />
        </aside>

        {showFilters && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setShowFilters(false)} />
            <div className="relative ml-auto h-full w-80 overflow-y-auto bg-paper p-4">
              <button onClick={() => setShowFilters(false)} className="mb-3 ml-auto flex"><FiX size={22} /></button>
              <FilterPanel filters={filters} setFilters={setFilters} onApply={() => setShowFilters(false)} />
            </div>
          </div>
        )}

        <div>
          {loading ? (
            <Spinner fullScreen />
          ) : result?.properties?.length ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.properties.map((p) => (
                  <PropertyCard key={p._id} property={p} onToggleWishlist={user?.role === 'customer' ? toggleWishlist : undefined} isSaved={savedIds.includes(p._id)} />
                ))}
              </div>
              <Pagination page={result.page} pages={result.pages} onChange={goToPage} />
            </>
          ) : (
            <EmptyState title="No properties match your search" message="Try adjusting your filters or search a different location." />
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyList;
