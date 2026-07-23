import GoogleMapView from './GoogleMapView';
import PropertyMap from './PropertyMap';

/**
 * Uses real Google Maps + Places when VITE_GOOGLE_MAPS_API_KEY is set in
 * client/.env, and transparently falls back to the free Leaflet +
 * OpenStreetMap map otherwise — so the property page works either way.
 */
const LocationMap = ({ lat, lng, title }) => {
  const hasGoogleKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  if (!lat || !lng || (lat === 0 && lng === 0)) {
    return (
      <div className="flex h-64 items-center justify-center rounded-card border border-dashed border-ink/15 bg-ink/[0.02] text-sm text-charcoal/50">
        Precise map coordinates aren't available for this listing yet.
      </div>
    );
  }

  return hasGoogleKey ? <GoogleMapView lat={lat} lng={lng} title={title} /> : <PropertyMap lat={lat} lng={lng} title={title} />;
};

export default LocationMap;