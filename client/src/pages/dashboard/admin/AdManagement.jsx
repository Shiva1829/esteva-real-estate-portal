import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { adAPI } from '../../../api/endpoints';
import Spinner from '../../../components/ui/Spinner';

const emptyForm = { title: '', placement: 'homepage_banner', link: '', startDate: '', endDate: '' };

const AdManagement = () => {
  const [ads, setAds] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => adAPI.adminAll().then(({ data }) => setAds(data.ads));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return toast.error('Please select a banner image.');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('image', image);
      await adAPI.create(fd);
      toast.success('Advertisement created.');
      setForm(emptyForm);
      setImage(null);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not create ad.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this advertisement?')) return;
    try {
      await adAPI.remove(id);
      toast.success('Advertisement deleted.');
      load();
    } catch (err) {
      toast.error('Could not delete ad.');
    }
  };

  if (!ads) return <Spinner fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Advertisements</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-accent"><FiPlus /> New Ad</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mt-6 grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          <input required placeholder="Ad title" className="input sm:col-span-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select className="input" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
            <option value="homepage_banner">Homepage Banner</option>
            <option value="city_page">City Page</option>
            <option value="property_page">Property Page</option>
          </select>
          <input placeholder="Click-through link (optional)" className="input" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
          <div><label className="label">Start Date</label><input required type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
          <div><label className="label">End Date</label><input required type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Banner Image</label><input required type="file" accept="image/*" className="input" onChange={(e) => setImage(e.target.files[0])} /></div>
          <button disabled={saving} className="btn-primary sm:col-span-2">{saving ? 'Saving...' : 'Create Advertisement'}</button>
        </form>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ads.map((ad) => (
          <div key={ad._id} className="card overflow-hidden">
            <img src={ad.image} alt={ad.title} className="h-32 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-start justify-between">
                <p className="font-semibold text-ink">{ad.title}</p>
                <button onClick={() => remove(ad._id)} className="text-danger"><FiTrash2 size={15} /></button>
              </div>
              <p className="mt-1 text-xs capitalize text-charcoal/50">{ad.placement.replace('_', ' ')}</p>
              <p className="mt-2 text-xs text-charcoal/40">{ad.impressions} impressions • {ad.clicks} clicks</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdManagement;
