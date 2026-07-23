import { Link } from 'react-router-dom';
import { FiHeart, FiInbox, FiSearch } from 'react-icons/fi';
import { useAuth } from '../../../context/AuthContext';

const CustomerOverview = () => {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-3xl">Welcome, {user?.name?.split(' ')[0]}</h1>
      <p className="mt-1 text-sm text-charcoal/60">Find your next home or track your enquiries.</p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Link to="/properties" className="card flex flex-col items-start p-6 hover:shadow-cardHover">
          <FiSearch className="text-brass-dark" size={24} />
          <p className="mt-3 font-semibold text-ink">Browse Properties</p>
          <p className="mt-1 text-sm text-charcoal/60">Search verified listings across cities.</p>
        </Link>
        <Link to="/wishlist" className="card flex flex-col items-start p-6 hover:shadow-cardHover">
          <FiHeart className="text-brass-dark" size={24} />
          <p className="mt-3 font-semibold text-ink">Saved Properties</p>
          <p className="mt-1 text-sm text-charcoal/60">Revisit properties you've shortlisted.</p>
        </Link>
        <Link to="/dashboard/enquiries" className="card flex flex-col items-start p-6 hover:shadow-cardHover">
          <FiInbox className="text-brass-dark" size={24} />
          <p className="mt-3 font-semibold text-ink">My Enquiries</p>
          <p className="mt-1 text-sm text-charcoal/60">Track responses from owners and agents.</p>
        </Link>
      </div>
    </div>
  );
};

export default CustomerOverview;
