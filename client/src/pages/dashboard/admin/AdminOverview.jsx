import { useEffect, useState } from 'react';
import { FiUsers, FiHome, FiClock, FiStar, FiInbox, FiDollarSign } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { dashboardAPI } from '../../../api/endpoints';
import StatCard from '../../../components/dashboard/StatCard';
import Spinner from '../../../components/ui/Spinner';
import { formatINR } from '../../../utils/format';

const AdminOverview = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    dashboardAPI.admin().then(({ data }) => setData(data));
  }, []);

  if (!data) return <Spinner fullScreen />;
  const { summary, analytics } = data;

  return (
    <div>
      <h1 className="text-3xl">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-charcoal/60">Platform-wide performance at a glance.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Users" value={summary.totalUsers} icon={FiUsers} />
        <StatCard label="Active Properties" value={summary.totalActiveProperties} icon={FiHome} accent="bg-success/10 text-success" />
        <StatCard label="Pending Approvals" value={summary.totalPendingProperties} icon={FiClock} accent="bg-warn/10 text-warn" />
        <StatCard label="Featured Listings" value={summary.totalFeaturedProperties} icon={FiStar} />
        <StatCard label="Total Enquiries" value={summary.totalEnquiries} icon={FiInbox} />
        <StatCard label="Owners" value={summary.totalOwners} icon={FiUsers} />
        <StatCard label="Agents / Builders" value={summary.totalAgents + summary.totalBuilders} icon={FiUsers} />
        <StatCard label="Subscription Revenue" value={formatINR(summary.totalRevenue)} icon={FiDollarSign} accent="bg-brass/15 text-brass-dark" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-semibold text-ink">Listings Added (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={analytics.dailyListings}>
              <CartesianGrid strokeDasharray="3 3" stroke="#14291F10" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} hide />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#B98B4E" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink">User Growth (Monthly)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#14291F10" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#14291F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink">Popular Locations</h3>
          <div className="mt-4 space-y-3">
            {analytics.popularLocations.map((loc) => (
              <div key={loc._id} className="flex items-center justify-between text-sm">
                <span className="text-charcoal/70">{loc._id}</span>
                <span className="font-mono font-medium text-ink">{loc.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink">Most Viewed Properties</h3>
          <div className="mt-4 space-y-3">
            {analytics.mostViewed.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-sm">
                <span className="line-clamp-1 text-charcoal/70">{p.title}</span>
                <span className="font-mono font-medium text-ink">{p.views}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
