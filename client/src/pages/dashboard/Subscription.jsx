import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck } from 'react-icons/fi';
import { packageAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/format';
import Spinner from '../../components/ui/Spinner';

const Subscription = () => {
  const { user, refetch } = useAuth();
  const [packages, setPackages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);

  useEffect(() => {
    packageAPI.list().then(({ data }) => setPackages(data.packages)).finally(() => setLoading(false));
  }, []);

  const subscribe = async (id) => {
    setSubscribing(id);
    try {
      await packageAPI.subscribe(id);
      toast.success('Subscription activated!');
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not subscribe.');
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) return <Spinner fullScreen />;

  const activePkgId = user?.activeSubscription?.package;

  return (
    <div>
      <h1 className="text-3xl">Subscription Plans</h1>
      <p className="mt-1 text-sm text-charcoal/60">Upgrade to unlock more listings, featured placement and priority ranking.</p>

      {user?.activeSubscription?.endDate && new Date(user.activeSubscription.endDate) > new Date() && (
        <div className="mt-6 rounded-lg bg-success/10 p-4 text-sm text-success">
          Your subscription is active until {new Date(user.activeSubscription.endDate).toLocaleDateString()}.
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {packages?.map((pkg) => (
          <div key={pkg._id} className="card flex flex-col p-6">
            <h3 className="font-display text-xl text-ink">{pkg.name}</h3>
            <p className="mt-1 text-sm text-charcoal/60">{pkg.description}</p>
            <p className="mt-4 font-mono text-3xl font-semibold text-ink">{pkg.price === 0 ? 'Free' : formatINR(pkg.price)}</p>
            <p className="text-xs text-charcoal/50">for {pkg.durationInDays} days</p>

            <ul className="mt-5 flex-1 space-y-2 text-sm text-charcoal/70">
              <li className="flex items-center gap-2"><FiCheck className="text-success" /> {pkg.listingLimit === -1 ? 'Unlimited listings' : `${pkg.listingLimit} listings`}</li>
              <li className="flex items-center gap-2"><FiCheck className="text-success" /> {pkg.featuredListingLimit} featured listings</li>
              <li className="flex items-center gap-2"><FiCheck className="text-success" /> Up to {pkg.photoLimitPerListing} photos/listing</li>
              {pkg.priorityRanking && <li className="flex items-center gap-2"><FiCheck className="text-success" /> Priority search ranking</li>}
            </ul>

            <button
              onClick={() => subscribe(pkg._id)}
              disabled={subscribing === pkg._id}
              className="btn-primary mt-6"
            >
              {subscribing === pkg._id ? 'Activating...' : 'Choose Plan'}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-charcoal/40">
        Note: payment gateway integration (Razorpay/Stripe) is not connected in this build — subscribing here activates the plan directly for demo purposes.
      </p>
    </div>
  );
};

export default Subscription;
