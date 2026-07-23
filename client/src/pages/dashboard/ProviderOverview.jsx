import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiCheckCircle, FiClock, FiInbox, FiEye, FiPlusCircle } from 'react-icons/fi';
import { dashboardAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/dashboard/StatCard';
import Spinner from '../../components/ui/Spinner';

const ProviderOverview = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    dashboardAPI.me().then(({ data }) => setSummary(data.summary));
  }, []);

  if (!summary) return <Spinner fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-charcoal/60 capitalize">{user?.role} Dashboard</p>
        </div>
        <Link to="/dashboard/add-property" className="btn-accent"><FiPlusCircle /> Add Property</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Listings" value={summary.totalListings} icon={FiHome} />
        <StatCard label="Active" value={summary.activeListings} icon={FiCheckCircle} accent="bg-success/10 text-success" />
        <StatCard label="Pending Approval" value={summary.pendingListings} icon={FiClock} accent="bg-warn/10 text-warn" />
        <StatCard label="Total Leads" value={summary.totalLeads} icon={FiInbox} />
        <StatCard label="New Leads" value={summary.newLeads} icon={FiInbox} accent="bg-danger/10 text-danger" />
        <StatCard label="Total Views" value={summary.totalViews} icon={FiEye} />
        <StatCard label="Sold" value={summary.soldListings} icon={FiCheckCircle} />
        <StatCard label="Rented" value={summary.rentedListings} icon={FiCheckCircle} />
      </div>

      {!summary.subscription?.package && (
        <div className="mt-8 rounded-card border border-brass/30 bg-brass/10 p-5">
          <p className="font-semibold text-ink">You're on the Free plan</p>
          <p className="mt-1 text-sm text-charcoal/60">Upgrade for unlimited listings, featured placement and priority ranking.</p>
          <Link to="/dashboard/subscription" className="btn-accent mt-3 inline-flex">View Plans</Link>
        </div>
      )}
    </div>
  );
};

export default ProviderOverview;
