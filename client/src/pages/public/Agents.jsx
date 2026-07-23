import { useEffect, useState } from 'react';
import { FiPhone, FiMapPin } from 'react-icons/fi';
import { userAPI } from '../../api/endpoints';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';

const Agents = () => {
  const [agents, setAgents] = useState(null);

  useEffect(() => {
    userAPI.agents().then(({ data }) => setAgents(data.agents));
  }, []);

  if (!agents) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl">Verified Agents</h1>
      <p className="mt-1 text-sm text-charcoal/60">Connect directly with trusted real estate professionals.</p>

      {!agents.length ? (
        <div className="mt-8"><EmptyState title="No agents listed yet" /></div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((a) => (
            <div key={a._id} className="card p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brass/15 font-display text-2xl text-ink">
                {a.name?.[0]}
              </div>
              <p className="mt-3 font-semibold text-ink">{a.name}</p>
              <p className="text-xs text-charcoal/50">{a.agentProfile?.agencyName}</p>
              <p className="mt-2 flex items-center justify-center gap-1 text-xs text-charcoal/60"><FiMapPin size={12} /> {a.city}</p>
              <a href={`tel:${a.mobile}`} className="btn-outline mt-4 w-full !py-2 text-xs"><FiPhone size={13} /> {a.mobile}</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Agents;
