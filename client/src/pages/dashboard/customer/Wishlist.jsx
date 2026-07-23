import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { wishlistAPI } from '../../../api/endpoints';
import PropertyCard from '../../../components/property/PropertyCard';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';

const Wishlist = () => {
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    wishlistAPI.list().then(({ data }) => setItems(data.wishlist)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (propertyId) => {
    try {
      await wishlistAPI.remove(propertyId);
      toast.success('Removed from wishlist.');
      load();
    } catch (err) {
      toast.error('Could not remove item.');
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl">Saved Properties</h1>
      {!items?.length ? (
        <div className="mt-8"><EmptyState title="Your wishlist is empty" message="Save properties you like to compare them later." /></div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.filter((i) => i.property).map((i) => (
            <PropertyCard key={i._id} property={i.property} onToggleWishlist={() => remove(i.property._id)} isSaved />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
