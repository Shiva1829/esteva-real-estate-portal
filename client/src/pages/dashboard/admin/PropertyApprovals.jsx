import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { propertyAPI } from '../../../api/endpoints';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { formatPrice } from '../../../utils/format';

const PropertyApprovals = () => {
  const [properties, setProperties] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');

  const load = () => {
    setLoading(true);
    propertyAPI.pending().then(({ data }) => setProperties(data.properties)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const approve = async (id) => {
    try {
      await propertyAPI.review(id, 'approve');
      toast.success('Property approved and is now live.');
      load();
    } catch (err) {
      toast.error('Could not approve property.');
    }
  };

  const reject = async (id) => {
    try {
      await propertyAPI.review(id, 'reject', reason);
      toast.success('Property rejected.');
      setRejectingId(null);
      setReason('');
      load();
    } catch (err) {
      toast.error('Could not reject property.');
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div>
      <h1 className="text-3xl">Property Approvals</h1>
      <p className="mt-1 text-sm text-charcoal/60">Review new and edited listings before they go live.</p>

      {!properties?.length ? (
        <div className="mt-8"><EmptyState title="All caught up!" message="There are no listings pending review." /></div>
      ) : (
        <div className="mt-8 space-y-4">
          {properties.map((p) => (
            <div key={p._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{p.title}</p>
                  <p className="text-sm text-charcoal/60">{p.location?.city} • {p.propertyType} • {p.listingType}</p>
                  <p className="text-xs text-charcoal/40">Posted by {p.postedBy?.name} ({p.postedBy?.role})</p>
                </div>
                <p className="font-mono text-lg font-semibold text-ink">{formatPrice(p)}</p>
              </div>

              {rejectingId === p._id ? (
                <div className="mt-4 flex gap-2">
                  <input autoFocus className="input" placeholder="Reason for rejection..." value={reason} onChange={(e) => setReason(e.target.value)} />
                  <button onClick={() => reject(p._id)} className="btn-primary shrink-0 !bg-danger">Confirm Reject</button>
                  <button onClick={() => setRejectingId(null)} className="btn-outline shrink-0">Cancel</button>
                </div>
              ) : (
                <div className="mt-4 flex gap-2">
                  <button onClick={() => approve(p._id)} className="btn-primary">Approve</button>
                  <button onClick={() => setRejectingId(p._id)} className="btn-outline">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyApprovals;
