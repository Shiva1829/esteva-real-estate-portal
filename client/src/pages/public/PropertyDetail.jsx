import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin, FiPhone, FiMail, FiHeart, FiCheckCircle, FiShare2 } from 'react-icons/fi';
import { propertyAPI, leadAPI, wishlistAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatINR } from '../../utils/format';
import PropertyCard from '../../components/property/PropertyCard';
import LocationMap from '../../components/property/LocationMap';
import Spinner from '../../components/ui/Spinner';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1200&auto=format&fit=crop';

const PropertyDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [form, setForm] = useState({ name: user?.name || '', mobile: user?.mobile || '', email: user?.email || '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLoading(true);
    propertyAPI.getBySlug(slug).then(({ data }) => setData(data)).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  const submitEnquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await leadAPI.create({ propertyId: data.property._id, ...form });
      toast.success('Enquiry sent! The lister will contact you shortly.');
      setForm({ ...form, message: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSave = async () => {
    if (!user) return toast.error('Please sign in to save properties.');
    try {
      if (saved) {
        await wishlistAPI.remove(data.property._id);
      } else {
        await wishlistAPI.add(data.property._id);
      }
      setSaved(!saved);
    } catch (err) {
      toast.error('Could not update wishlist.');
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!data) return null;

  const { property, similarProperties } = data;
  const images = property.media?.images?.length ? property.media.images : [{ url: PLACEHOLDER }];
  const specs = property.specifications || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Gallery */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-card bg-ink/5">
          <img src={images[activeImg]?.url} alt={property.title} className="h-[420px] w-full object-cover" />
        </div>
        <div className="flex gap-3 overflow-x-auto lg:grid lg:grid-cols-2 lg:overflow-visible">
          {images.slice(0, 4).map((img, idx) => (
            <button key={idx} onClick={() => setActiveImg(idx)} className="h-[200px] w-32 shrink-0 overflow-hidden rounded-card lg:w-full">
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        {/* Main content */}
        <div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {property.isVerified && <span className="chip status-active border-0"><FiCheckCircle className="mr-1" />Verified</span>}
                {property.isFeatured && <span className="chip border-0 bg-brass/15 text-brass-dark">Featured</span>}
                <span className="chip capitalize">{property.listingType}</span>
              </div>
              <h1 className="mt-3 text-3xl">{property.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-charcoal/60">
                <FiMapPin size={15} />
                {[property.location?.area, property.location?.city, property.location?.state].filter(Boolean).join(', ')}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-3xl font-semibold text-ink">{formatPrice(property)}</p>
              {property.pricing?.isNegotiable && <p className="text-xs text-charcoal/50">Negotiable</p>}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button onClick={toggleSave} className="btn-outline">
              <FiHeart className={saved ? 'fill-danger text-danger' : ''} /> {saved ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
              className="btn-outline"
            >
              <FiShare2 /> Share
            </button>
          </div>

          {/* Specs grid */}
          <div className="mt-8 grid grid-cols-2 gap-4 rounded-card border border-ink/8 p-6 sm:grid-cols-4">
            {specs.bhkType && <Spec label="Configuration" value={specs.bhkType} />}
            {specs.builtUpArea && <Spec label="Built-up Area" value={`${specs.builtUpArea} ${specs.areaUnit}`} />}
            {specs.carpetArea && <Spec label="Carpet Area" value={`${specs.carpetArea} ${specs.areaUnit}`} />}
            {specs.plotArea && <Spec label="Plot Area" value={`${specs.plotArea} ${specs.areaUnit}`} />}
            {specs.bathrooms && <Spec label="Bathrooms" value={specs.bathrooms} />}
            {specs.balconies !== undefined && <Spec label="Balconies" value={specs.balconies} />}
            {specs.floorNumber !== undefined && <Spec label="Floor" value={`${specs.floorNumber} of ${specs.totalFloors || '-'}`} />}
            {specs.furnishing && <Spec label="Furnishing" value={specs.furnishing} />}
            {specs.facing && <Spec label="Facing" value={specs.facing} />}
            {specs.ageOfProperty && <Spec label="Age" value={specs.ageOfProperty} />}
            <Spec label="Property Type" value={property.propertyType} />
            <Spec label="Category" value={property.category} />
          </div>

          {/* Description */}
          <div className="mt-8">
            <h2 className="text-xl">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-charcoal/70">{property.description}</p>
          </div>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl">Amenities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="chip">{a}</span>
                ))}
              </div>
            </div>
          )}

          {/* Pricing detail */}
          <div className="mt-8">
            <h2 className="text-xl">Pricing Details</h2>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {property.pricing?.expectedPrice && <Spec label="Expected Price" value={formatINR(property.pricing.expectedPrice)} />}
              {property.pricing?.monthlyRent && <Spec label="Monthly Rent" value={formatINR(property.pricing.monthlyRent)} />}
              {property.pricing?.depositAmount && <Spec label="Security Deposit" value={formatINR(property.pricing.depositAmount)} />}
              {property.pricing?.maintenanceCharges && <Spec label="Maintenance" value={formatINR(property.pricing.maintenanceCharges)} />}
              {property.pricing?.bookingAmount && <Spec label="Booking Amount" value={formatINR(property.pricing.bookingAmount)} />}
            </div>
          </div>

          {/* Property Videos */}
          {property.media?.videos?.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl">Property Videos</h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {property.media.videos.map((videoUrl, idx) => (
                  <video key={idx} src={videoUrl} controls className="w-full rounded-card border border-ink/8" />
                ))}
              </div>
            </div>
          )}

          {/* Virtual Tour */}
          {property.media?.virtualTourUrl && (
            <div className="mt-8">
              <h2 className="text-xl">Virtual Tour</h2>
              <div className="mt-3 overflow-hidden rounded-card border border-ink/8">
                <iframe
                  src={property.media.virtualTourUrl}
                  title="Virtual Tour"
                  className="h-[420px] w-full"
                  allow="xr-spatial-tracking; gyroscope; accelerometer"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Location & Nearby */}
          <div className="mt-8">
            <h2 className="text-xl">Location & Nearby</h2>
            <div className="mt-3">
              <LocationMap lat={property.location?.geo?.coordinates?.[1]} lng={property.location?.geo?.coordinates?.[0]} title={property.title} />
            </div>
          </div>
        </div>

        {/* Sidebar: contact + enquiry */}
        <aside className="space-y-6">
          <div className="card sticky top-24 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brass/15 font-display text-lg text-ink">
                {property.postedBy?.name?.[0]}
              </div>
              <div>
                <p className="font-semibold text-ink">{property.postedBy?.name}</p>
                <p className="text-xs capitalize text-charcoal/50">{property.postedBy?.role}{property.postedBy?.isVerified ? ' • Verified' : ''}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <a href={`tel:${property.postedBy?.mobile}`} className="flex items-center gap-2 text-charcoal/70 hover:text-ink">
                <FiPhone size={14} /> {property.postedBy?.mobile}
              </a>
              {property.postedBy?.email && (
                <a href={`mailto:${property.postedBy?.email}`} className="flex items-center gap-2 text-charcoal/70 hover:text-ink">
                  <FiMail size={14} /> {property.postedBy?.email}
                </a>
              )}
            </div>

            <hr className="my-5 border-ink/8" />

            <h3 className="font-semibold text-ink">Interested in this property?</h3>
            <form onSubmit={submitEnquiry} className="mt-3 space-y-3">
              <input required placeholder="Your name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required placeholder="Mobile number" className="input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
              <input placeholder="Email (optional)" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <textarea placeholder="I'm interested in this property..." rows={3} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <button disabled={submitting} className="btn-accent w-full">{submitting ? 'Sending...' : 'Send Enquiry'}</button>
            </form>
          </div>
        </aside>
      </div>

      {/* Similar properties */}
      {similarProperties?.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl">Similar Properties Nearby</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarProperties.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
        </div>
      )}
    </div>
  );
};

const Spec = ({ label, value }) => (
  <div>
    <p className="text-xs uppercase tracking-wide text-charcoal/45">{label}</p>
    <p className="mt-1 font-medium text-ink">{value}</p>
  </div>
);

export default PropertyDetail;