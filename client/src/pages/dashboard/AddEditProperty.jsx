import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { propertyAPI } from '../../api/endpoints';
import { PROPERTY_TYPES, FURNISHING, AREA_UNITS, AMENITIES, BHK_TYPES } from '../../utils/constants';
import LocationPicker from '../../components/property/LocationPicker';

const emptyForm = {
  title: '', description: '', category: 'residential', propertyType: 'Apartment', listingType: 'sell',
  location: { state: '', district: '', city: '', area: '', landmark: '', fullAddress: '', lat: null, lng: null },
  specifications: { bhkType: '', bedrooms: '', bathrooms: '', balconies: '', floorNumber: '', totalFloors: '', furnishing: '', builtUpArea: '', carpetArea: '', plotArea: '', areaUnit: 'sqft', ageOfProperty: '', facing: '' },
  pricing: { expectedPrice: '', isNegotiable: false, maintenanceCharges: '', bookingAmount: '', monthlyRent: '', depositAmount: '' },
  amenities: [],
  virtualTourUrl: '',
};

const AddEditProperty = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    propertyAPI.getById(id).then(({ data }) => {
      const p = data.property;
      setForm({
        title: p.title, description: p.description || '', category: p.category, propertyType: p.propertyType, listingType: p.listingType,
        location: {
          ...emptyForm.location,
          ...p.location,
          lat: p.location?.geo?.coordinates?.[1] || null,
          lng: p.location?.geo?.coordinates?.[0] || null,
        },
        specifications: { ...emptyForm.specifications, ...p.specifications },
        pricing: { ...emptyForm.pricing, ...p.pricing },
        amenities: p.amenities || [],
        virtualTourUrl: p.media?.virtualTourUrl || '',
      });
    }).finally(() => setLoading(false));
  }, [id]);

  const set = (section, key, value) => setForm((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
  const setTop = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleAmenity = (a) => setForm((prev) => ({
    ...prev,
    amenities: prev.amenities.includes(a) ? prev.amenities.filter((x) => x !== a) : [...prev.amenities, a],
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('propertyType', form.propertyType);
      fd.append('listingType', form.listingType);

      const { lat, lng, ...locationRest } = form.location;
      const locationPayload = {
        ...locationRest,
        ...(lat && lng ? { geo: { type: 'Point', coordinates: [lng, lat] } } : {}),
      };
      fd.append('location', JSON.stringify(locationPayload));
      fd.append('specifications', JSON.stringify(form.specifications));
      fd.append('pricing', JSON.stringify(form.pricing));
      fd.append('amenities', JSON.stringify(form.amenities));
      fd.append('virtualTourUrl', form.virtualTourUrl || '');
      images.forEach((img) => fd.append('images', img));
      videos.forEach((vid) => fd.append('videos', vid));

      if (isEdit) {
        await propertyAPI.update(id, fd);
        toast.success('Property updated and sent for re-approval.');
      } else {
        await propertyAPI.create(fd);
        toast.success('Property submitted for approval!');
      }
      navigate('/dashboard/my-listings');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save property.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl">{isEdit ? 'Edit Listing' : 'Add New Property'}</h1>
      <p className="mt-1 text-sm text-charcoal/60">Provide accurate details — listings are reviewed by our team before going live.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        <FormSection title="Basic Information">
          <Field label="Title" span2>
            <input required className="input" value={form.title} onChange={(e) => setTop('title', e.target.value)} placeholder="e.g. 3 BHK Apartment in Whitefield" />
          </Field>
          <Field label="Category">
            <select className="input" value={form.category} onChange={(e) => { setTop('category', e.target.value); setTop('propertyType', PROPERTY_TYPES[e.target.value][0]); }}>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
            </select>
          </Field>
          <Field label="Property Type">
            <select className="input" value={form.propertyType} onChange={(e) => setTop('propertyType', e.target.value)}>
              {PROPERTY_TYPES[form.category].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Listing Type">
            <select className="input" value={form.listingType} onChange={(e) => setTop('listingType', e.target.value)}>
              <option value="sell">Sell</option>
              <option value="rent">Rent</option>
              <option value="lease">Lease</option>
            </select>
          </Field>
          <Field label="Description" span2>
            <textarea rows={4} className="input" value={form.description} onChange={(e) => setTop('description', e.target.value)} placeholder="Describe the property..." />
          </Field>
        </FormSection>

        <FormSection title="Location">
          <Field label="State"><input required className="input" value={form.location.state} onChange={(e) => set('location', 'state', e.target.value)} /></Field>
          <Field label="District"><input required className="input" value={form.location.district} onChange={(e) => set('location', 'district', e.target.value)} /></Field>
          <Field label="City"><input required className="input" value={form.location.city} onChange={(e) => set('location', 'city', e.target.value)} /></Field>
          <Field label="Area / Locality"><input className="input" value={form.location.area} onChange={(e) => set('location', 'area', e.target.value)} /></Field>
          <Field label="Landmark"><input className="input" value={form.location.landmark} onChange={(e) => set('location', 'landmark', e.target.value)} /></Field>
          <Field label="Full Address" span2><input className="input" value={form.location.fullAddress} onChange={(e) => set('location', 'fullAddress', e.target.value)} /></Field>
          <Field label="Pin Exact Location on Map (enables nearby places search)" span2>
            <LocationPicker
              lat={form.location.lat}
              lng={form.location.lng}
              onChange={(lat, lng) => setForm((prev) => ({ ...prev, location: { ...prev.location, lat, lng } }))}
            />
          </Field>
        </FormSection>

        {form.category === 'residential' && (
          <FormSection title="Specifications">
            <Field label="BHK Type">
              <select className="input" value={form.specifications.bhkType} onChange={(e) => set('specifications', 'bhkType', e.target.value)}>
                <option value="">Select</option>
                {BHK_TYPES.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Bedrooms"><input type="number" className="input" value={form.specifications.bedrooms} onChange={(e) => set('specifications', 'bedrooms', e.target.value)} /></Field>
            <Field label="Bathrooms"><input type="number" className="input" value={form.specifications.bathrooms} onChange={(e) => set('specifications', 'bathrooms', e.target.value)} /></Field>
            <Field label="Balconies"><input type="number" className="input" value={form.specifications.balconies} onChange={(e) => set('specifications', 'balconies', e.target.value)} /></Field>
            <Field label="Floor Number"><input type="number" className="input" value={form.specifications.floorNumber} onChange={(e) => set('specifications', 'floorNumber', e.target.value)} /></Field>
            <Field label="Total Floors"><input type="number" className="input" value={form.specifications.totalFloors} onChange={(e) => set('specifications', 'totalFloors', e.target.value)} /></Field>
            <Field label="Furnishing">
              <select className="input" value={form.specifications.furnishing} onChange={(e) => set('specifications', 'furnishing', e.target.value)}>
                <option value="">Select</option>
                {FURNISHING.map((f) => <option key={f}>{f}</option>)}
              </select>
            </Field>
            <Field label="Facing"><input className="input" value={form.specifications.facing} onChange={(e) => set('specifications', 'facing', e.target.value)} /></Field>
            <Field label="Age of Property"><input className="input" value={form.specifications.ageOfProperty} onChange={(e) => set('specifications', 'ageOfProperty', e.target.value)} placeholder="e.g. 2 years" /></Field>
          </FormSection>
        )}

        <FormSection title="Area">
          <Field label="Built-up Area"><input type="number" className="input" value={form.specifications.builtUpArea} onChange={(e) => set('specifications', 'builtUpArea', e.target.value)} /></Field>
          <Field label="Carpet Area"><input type="number" className="input" value={form.specifications.carpetArea} onChange={(e) => set('specifications', 'carpetArea', e.target.value)} /></Field>
          <Field label="Plot Area"><input type="number" className="input" value={form.specifications.plotArea} onChange={(e) => set('specifications', 'plotArea', e.target.value)} /></Field>
          <Field label="Area Unit">
            <select className="input" value={form.specifications.areaUnit} onChange={(e) => set('specifications', 'areaUnit', e.target.value)}>
              {AREA_UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </Field>
        </FormSection>

        <FormSection title="Pricing">
          {form.listingType === 'sell' ? (
            <>
              <Field label="Expected Price (₹)"><input type="number" className="input" value={form.pricing.expectedPrice} onChange={(e) => set('pricing', 'expectedPrice', e.target.value)} /></Field>
              <Field label="Booking Amount (₹)"><input type="number" className="input" value={form.pricing.bookingAmount} onChange={(e) => set('pricing', 'bookingAmount', e.target.value)} /></Field>
              <Field label="Negotiable?">
                <select className="input" value={form.pricing.isNegotiable} onChange={(e) => set('pricing', 'isNegotiable', e.target.value === 'true')}>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>
            </>
          ) : (
            <>
              <Field label="Monthly Rent (₹)"><input type="number" className="input" value={form.pricing.monthlyRent} onChange={(e) => set('pricing', 'monthlyRent', e.target.value)} /></Field>
              <Field label="Security Deposit (₹)"><input type="number" className="input" value={form.pricing.depositAmount} onChange={(e) => set('pricing', 'depositAmount', e.target.value)} /></Field>
            </>
          )}
          <Field label="Maintenance Charges (₹/mo)"><input type="number" className="input" value={form.pricing.maintenanceCharges} onChange={(e) => set('pricing', 'maintenanceCharges', e.target.value)} /></Field>
        </FormSection>

        <FormSection title="Amenities">
          <div className="col-span-2 flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button type="button" key={a} onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${form.amenities.includes(a) ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'}`}>
                {a}
              </button>
            ))}
          </div>
        </FormSection>

        <FormSection title="Photos, Videos & Virtual Tour">
          <div className="col-span-2">
            <label className="label">Photos</label>
            <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))} className="input" />
            <p className="mt-1 text-xs text-charcoal/50">Upload up to 15 images — works the same for apartments, villas, flats, plots, and commercial spaces. First image becomes the primary photo.</p>
            {images.length > 0 && <p className="mt-1 text-xs text-success">{images.length} image file(s) selected</p>}
          </div>
          <div className="col-span-2">
            <label className="label">Videos</label>
            <input type="file" multiple accept="video/*" onChange={(e) => setVideos(Array.from(e.target.files))} className="input" />
            <p className="mt-1 text-xs text-charcoal/50">Upload up to 3 walkthrough videos (max 50MB each).</p>
            {videos.length > 0 && <p className="mt-1 text-xs text-success">{videos.length} video file(s) selected</p>}
          </div>
          <Field label="Virtual Tour / 360° / Matterport Embed URL (optional)" span2>
            <input className="input" value={form.virtualTourUrl} onChange={(e) => setTop('virtualTourUrl', e.target.value)} placeholder="https://my.matterport.com/show/?m=..." />
          </Field>
        </FormSection>

        <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : isEdit ? 'Update Listing' : 'Submit for Approval'}</button>
      </form>
    </div>
  );
};

const FormSection = ({ title, children }) => (
  <div className="card p-6">
    <h2 className="mb-4 text-lg font-semibold text-ink">{title}</h2>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
  </div>
);

const Field = ({ label, children, span2 }) => (
  <div className={span2 ? 'sm:col-span-2' : ''}>
    <label className="label">{label}</label>
    {children}
  </div>
);

export default AddEditProperty;