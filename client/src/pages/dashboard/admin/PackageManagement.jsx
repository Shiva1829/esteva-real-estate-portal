import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { packageAPI } from '../../../api/endpoints';
import Spinner from '../../../components/ui/Spinner';
import { formatINR } from '../../../utils/format';

const emptyForm = { name: '', description: '', price: 0, durationInDays: 30, listingLimit: 2, featuredListingLimit: 0, photoLimitPerListing: 5, priorityRanking: false };

const PackageManagement = () => {
  const [packages, setPackages] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => packageAPI.adminList().then(({ data }) => setPackages(data.packages));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await packageAPI.create(form);
      toast.success('Package created.');
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not create package.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this package?')) return;
    try {
      await packageAPI.remove(id);
      toast.success('Package deleted.');
      load();
    } catch (err) {
      toast.error('Could not delete package.');
    }
  };

  const toggleActive = async (pkg) => {
    try {
      await packageAPI.update(pkg._id, { isActive: !pkg.isActive });
      load();
    } catch (err) {
      toast.error('Could not update package.');
    }
  };

  if (!packages) return <Spinner fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Subscription Packages</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent"><FiPlus /> New Package</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mt-6 grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
          <input required placeholder="Package name" className="input sm:col-span-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Description" className="input sm:col-span-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div><label className="label">Price (₹)</label><input type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
          <div><label className="label">Duration (days)</label><input type="number" className="input" value={form.durationInDays} onChange={(e) => setForm({ ...form, durationInDays: Number(e.target.value) })} /></div>
          <div><label className="label">Listing Limit (-1 = unlimited)</label><input type="number" className="input" value={form.listingLimit} onChange={(e) => setForm({ ...form, listingLimit: Number(e.target.value) })} /></div>
          <div><label className="label">Featured Limit</label><input type="number" className="input" value={form.featuredListingLimit} onChange={(e) => setForm({ ...form, featuredListingLimit: Number(e.target.value) })} /></div>
          <div><label className="label">Photos per Listing</label><input type="number" className="input" value={form.photoLimitPerListing} onChange={(e) => setForm({ ...form, photoLimitPerListing: Number(e.target.value) })} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.priorityRanking} onChange={(e) => setForm({ ...form, priorityRanking: e.target.checked })} /> Priority Ranking</label>
          <button disabled={saving} className="btn-primary sm:col-span-3">{saving ? 'Saving...' : 'Create Package'}</button>
        </form>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {packages.map((pkg) => (
          <div key={pkg._id} className="card p-6">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-xl text-ink">{pkg.name}</h3>
              <button onClick={() => remove(pkg._id)} className="text-danger"><FiTrash2 size={16} /></button>
            </div>
            <p className="mt-1 text-sm text-charcoal/60">{pkg.description}</p>
            <p className="mt-3 font-mono text-2xl font-semibold text-ink">{pkg.price === 0 ? 'Free' : formatINR(pkg.price)}</p>
            <p className="text-xs text-charcoal/50">{pkg.listingLimit === -1 ? 'Unlimited' : pkg.listingLimit} listings • {pkg.durationInDays} days</p>
            <button onClick={() => toggleActive(pkg)} className={`chip mt-4 border-0 ${pkg.isActive ? 'status-active' : 'status-rejected'}`}>
              {pkg.isActive ? 'Active' : 'Inactive'} (click to toggle)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PackageManagement;
