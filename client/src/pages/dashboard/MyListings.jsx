import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiEye, FiPlusCircle } from 'react-icons/fi';
import { propertyAPI } from '../../api/endpoints';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import { formatPrice } from '../../utils/format';

const MyListings = () => {
  const [listings, setListings] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    propertyAPI.myListings().then(({ data }) => setListings(data.properties)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing permanently?')) return;
    try {
      await propertyAPI.remove(id);
      toast.success('Listing deleted.');
      load();
    } catch (err) {
      toast.error('Could not delete listing.');
    }
  };

  const handleMarkStatus = async (id, status) => {
    try {
      await propertyAPI.markStatus(id, status);
      toast.success(`Marked as ${status}.`);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update status.');
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">My Listings</h1>
        <Link to="/dashboard/add-property" className="btn-accent"><FiPlusCircle /> Add Property</Link>
      </div>

      {!listings?.length ? (
        <div className="mt-8">
          <EmptyState title="No listings yet" message="Create your first property listing to start receiving enquiries." action={<Link to="/dashboard/add-property" className="btn-primary">Add Property</Link>} />
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-card border border-ink/8 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wide text-charcoal/50">
                <th className="px-5 py-3">Property</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Views</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((p) => (
                <tr key={p._id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4">
                    <p className="font-medium text-ink">{p.title}</p>
                    <p className="text-xs text-charcoal/50">{p.location?.city} • {p.propertyType}</p>
                    {p.status === 'rejected' && p.rejectionReason && <p className="mt-1 text-xs text-danger">Reason: {p.rejectionReason}</p>}
                  </td>
                  <td className="px-5 py-4 font-mono">{formatPrice(p)}</td>
                  <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-4">{p.views}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {p.status === 'active' && (
                        <>
                          <Link to={`/property/${p.slug}`} className="rounded p-1.5 hover:bg-ink/5" title="View"><FiEye size={15} /></Link>
                          <select
                            className="rounded border border-ink/10 bg-transparent px-2 py-1 text-xs"
                            defaultValue=""
                            onChange={(e) => e.target.value && handleMarkStatus(p._id, e.target.value)}
                          >
                            <option value="">Mark as...</option>
                            <option value="sold">Sold</option>
                            <option value="rented">Rented</option>
                            <option value="expired">Expired</option>
                          </select>
                        </>
                      )}
                      <Link to={`/dashboard/edit-property/${p._id}`} className="rounded p-1.5 hover:bg-ink/5" title="Edit"><FiEdit2 size={15} /></Link>
                      <button onClick={() => handleDelete(p._id)} className="rounded p-1.5 text-danger hover:bg-danger/5" title="Delete"><FiTrash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyListings;
