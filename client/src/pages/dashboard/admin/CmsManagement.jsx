import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { cmsAPI } from '../../../api/endpoints';
import Spinner from '../../../components/ui/Spinner';

const PAGES = [
  { slug: 'about-us', label: 'About Us' },
  { slug: 'contact-us', label: 'Contact Us' },
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms-conditions', label: 'Terms & Conditions' },
];

const CmsManagement = () => {
  const [activeSlug, setActiveSlug] = useState('about-us');
  const [form, setForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    cmsAPI.getPage(activeSlug)
      .then(({ data }) => setForm({ title: data.page.title, content: data.page.content }))
      .catch(() => setForm({ title: PAGES.find((p) => p.slug === activeSlug)?.label, content: '' }))
      .finally(() => setLoading(false));
  }, [activeSlug]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await cmsAPI.upsertPage(activeSlug, form);
      toast.success('Page updated.');
    } catch (err) {
      toast.error('Could not update page.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl">CMS Pages</h1>
      <div className="mt-6 flex gap-2">
        {PAGES.map((p) => (
          <button key={p.slug} onClick={() => setActiveSlug(p.slug)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${activeSlug === p.slug ? 'bg-ink text-paper' : 'bg-ink/5 text-charcoal/70'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <form onSubmit={save} className="card mt-6 space-y-4 p-6">
          <div>
            <label className="label">Page Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Content (HTML supported)</label>
            <textarea rows={14} className="input font-mono text-xs" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Page'}</button>
        </form>
      )}
    </div>
  );
};

export default CmsManagement;
