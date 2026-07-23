import { useEffect, useState } from 'react';
import { userAPI } from '../../api/endpoints';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';

const Builders = () => {
  const [builders, setBuilders] = useState(null);

  useEffect(() => {
    userAPI.builders().then(({ data }) => setBuilders(data.builders));
  }, []);

  if (!builders) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl">Builders & Developers</h1>
      <p className="mt-1 text-sm text-charcoal/60">Discover projects from reputed construction companies.</p>

      {!builders.length ? (
        <div className="mt-8"><EmptyState title="No builders listed yet" /></div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {builders.map((b) => (
            <div key={b._id} className="card p-6">
              <p className="font-display text-xl text-ink">{b.builderProfile?.companyName || b.name}</p>
              <p className="mt-1 text-sm text-charcoal/60">{b.builderProfile?.aboutCompany}</p>
              <div className="mt-4 flex gap-4 text-xs text-charcoal/50">
                <span>{b.builderProfile?.completedProjects || 0} Completed</span>
                <span>{b.builderProfile?.ongoingProjects || 0} Ongoing</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Builders;
