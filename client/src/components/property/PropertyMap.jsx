import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const AMENITY_QUERIES = {
  School: 'amenity=school',
  Hospital: 'amenity=hospital',
  'Metro Station': 'station=subway',
  'Bus Stop': 'highway=bus_stop',
  Restaurant: 'amenity=restaurant',
};

/**
 * Free fallback map (OpenStreetMap + Overpass API, no API key) used when no
 * Google Maps key is configured. See GoogleMapView.jsx for the full-featured
 * version used when a key is present.
 */
const PropertyMap = ({ lat, lng, title }) => {
  const [amenities, setAmenities] = useState({});
  const [loadingAmenities, setLoadingAmenities] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  const hasCoords = lat && lng && (lat !== 0 || lng !== 0);

  const loadAmenities = async (category) => {
    if (!hasCoords) return;
    setActiveCategory(category);
    if (amenities[category]) return;

    setLoadingAmenities(true);
    try {
      const query = `[out:json][timeout:15];node[${AMENITY_QUERIES[category]}](around:2000,${lat},${lng});out body 15;`;
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query,
      });
      const data = await res.json();
      setAmenities((prev) => ({ ...prev, [category]: data.elements || [] }));
    } catch (err) {
      setAmenities((prev) => ({ ...prev, [category]: [] }));
    } finally {
      setLoadingAmenities(false);
    }
  };

  if (!hasCoords) {
    return (
      <div className="flex h-64 items-center justify-center rounded-card border border-dashed border-ink/15 bg-ink/[0.02] text-sm text-charcoal/50">
        Precise map coordinates aren't available for this listing yet.
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-card border border-ink/8">
        <MapContainer center={[lat, lng]} zoom={15} style={{ height: '320px', width: '100%' }} scrollWheelZoom={false}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[lat, lng]}><Popup>{title}</Popup></Marker>
          <Circle center={[lat, lng]} radius={2000} pathOptions={{ color: '#B98B4E', fillOpacity: 0.05 }} />
          {activeCategory && amenities[activeCategory]?.map((el) => (
            <Marker key={el.id} position={[el.lat, el.lon]}>
              <Popup>{el.tags?.name || activeCategory}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {Object.keys(AMENITY_QUERIES).map((cat) => (
          <button
            key={cat}
            onClick={() => loadAmenities(cat)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${activeCategory === cat ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'}`}
          >
            {cat} {amenities[cat] ? `(${amenities[cat].length})` : ''}
          </button>
        ))}
      </div>
      {loadingAmenities && <p className="mt-2 text-xs text-charcoal/40">Searching nearby {activeCategory}...</p>}
    </div>
  );
};

export default PropertyMap;