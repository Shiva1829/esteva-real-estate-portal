import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { leadAPI } from '../../api/endpoints';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import { timeAgo } from '../../utils/format';

const STATUS_OPTIONS = ['new', 'contacted', 'follow_up', 'converted', 'closed'];
const STATUS_LABELS = { new: 'New', contacted: 'Contacted', follow_up: 'Follow Up', converted: 'Converted', closed: 'Closed' };

const Leads = () => {
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = () => {
    setLoading(true);
    leadAPI.myLeads(filter ? { status: filter } : {}).then(({ data }) => setLeads(data.leads)).finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await leadAPI.update(id, { status });
      toast.success('Lead updated.');
      load();
    } catch (err) {
      toast.error('Could not update lead.');
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Leads & Enquiries</h1>
        <select className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      {!leads?.length ? (
        <div className="mt-8"><EmptyState title="No enquiries yet" message="Enquiries from interested buyers/tenants will appear here." /></div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4">
          {leads.map((lead) => (
            <div key={lead._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{lead.name}</p>
                  <p className="text-sm text-charcoal/60">{lead.mobile}{lead.email ? ` • ${lead.email}` : ''}</p>
                  <p className="mt-1 text-xs text-charcoal/40">On: {lead.property?.title} • {timeAgo(lead.createdAt)}</p>
                </div>
                <select
                  value={lead.status}
                  onChange={(e) => updateStatus(lead._id, e.target.value)}
                  className="input !w-auto"
                >
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              {lead.message && <p className="mt-3 rounded-lg bg-ink/[0.03] p-3 text-sm text-charcoal/70">{lead.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leads;
