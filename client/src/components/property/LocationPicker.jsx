import { useCallback, useState } from 'react';
import { GoogleMap, MarkerF, useJsApiLoader } from '@react-google-maps/api';

const mapContainerStyle = { width: '100%', height: '280px', borderRadius: '10px' };
const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 }; // India centroid fallback

/**
 * Lets owners/agents/builders drop a precise pin for their property — this
 * is what powers the "nearby hospitals/schools/market/bus stand" search on
 * the public property page. Falls back to manual latitude/longitude fields
 * when no Google Maps API key is configured.
 */
const LocationPicker = ({ lat, lng, onChange }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: apiKey || '' });
  const [center, setCenter] = useState(lat && lng ? { lat, lng } : DEFAULT_CENTER);

  const handleClick = useCallback(
    (e) => {
      const newLat = e.latLng.lat();
      const newLng = e.latLng.lng();
      setCenter({ lat: newLat, lng: newLng });
      onChange(newLat, newLng);
    },
    [onChange]
  );

  if (!apiKey) {
    return (
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Latitude</label>
          <input type="number" step="any" className="input" value={lat || ''} onChange={(e) => onChange(Number(e.target.value), lng || 0)} placeholder="e.g. 12.9716" />
        </div>
        <div>
          <label className="label">Longitude</label>
          <input type="number" step="any" className="input" value={lng || ''} onChange={(e) => onChange(lat || 0, Number(e.target.value))} placeholder="e.g. 77.5946" />
        </div>
        <p className="col-span-2 text-xs text-charcoal/45">
          Add a Google Maps API key in <code className="rounded bg-ink/5 px-1 py-0.5 font-mono">client/.env</code> to pin the location visually instead of entering coordinates manually.
        </p>
      </div>
    );
  }

  if (!isLoaded) return <div className="flex h-[280px] items-center justify-center rounded-card border border-ink/8 bg-ink/[0.02] text-sm text-charcoal/50">Loading map...</div>;

  return (
    <div>
      <div className="overflow-hidden rounded-card border border-ink/8">
        <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={lat ? 15 : 5} onClick={handleClick}>
          {lat && lng && <MarkerF position={{ lat, lng }} draggable onDragEnd={handleClick} />}
        </GoogleMap>
      </div>
      <p className="mt-2 text-xs text-charcoal/50">Click anywhere on the map to drop a pin at the property's exact location (drag the pin to fine-tune).</p>
    </div>
  );
};

export default LocationPicker;