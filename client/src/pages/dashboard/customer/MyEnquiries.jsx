import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadAPI } from '../../../api/endpoints';
import EmptyState from '../../../components/ui/EmptyState';
import Spinner from '../../../components/ui/Spinner';
import { timeAgo } from '../../../utils/format';

const STATUS_LABELS = { new: 'Submitted', contacted: 'Contacted', follow_up: 'In Follow Up', converted: 'Converted', closed: 'Closed' };

const MyEnquiries = () => {
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadAPI.myLeads().then(({ data }) => setLeads(data.leads)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;

  return (
    <div>
      <h1 className="text-3xl">My Enquiries</h1>
      {!leads?.length ? (
        <div className="mt-8"><EmptyState title="No enquiries sent yet" message="Enquiries you send from property pages will show up here." /></div>
      ) : (
        <div className="mt-8 space-y-4">
          {leads.map((lead) => (
            <div key={lead._id} className="card p-5">
              <div className="flex items-center justify-between">
                <Link to={`/property/${lead.property?.slug}`} className="font-semibold text-ink hover:underline">{lead.property?.title}</Link>
                <span className="chip">{STATUS_LABELS[lead.status]}</span>
              </div>
              <p className="mt-1 text-xs text-charcoal/40">Sent {timeAgo(lead.createdAt)}</p>
              {lead.message && <p className="mt-2 text-sm text-charcoal/70">{lead.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyEnquiries;
