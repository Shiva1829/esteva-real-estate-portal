import { useCallback, useState, useRef } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, CircleF, InfoWindowF } from '@react-google-maps/api';

const LIBRARIES = ['places'];

const CATEGORIES = [
  { label: 'Hospitals', type: 'hospital' },
  { label: 'Schools', type: 'school' },
  { label: 'Markets & Supermarkets', type: 'supermarket' },
  { label: 'Bus Stands', type: 'bus_station' },
  { label: 'Railway Stations', type: 'train_station' },
  { label: 'Police Stations', type: 'police' },
  { label: 'Hotels', type: 'lodging' },
  { label: 'Restaurants', type: 'restaurant' },
  { label: 'Pharmacies', type: 'pharmacy' },
  { label: 'ATMs & Banks', type: 'bank' },
];

const mapContainerStyle = { width: '100%', height: '420px', borderRadius: '10px' };

/**
 * Real Google Maps + Places nearby search — hospitals, schools, markets,
 * bus stands, railway stations, police stations, hotels, restaurants,
 * pharmacies, and banks/ATMs around a property's exact pinned location.
 * Requires VITE_GOOGLE_MAPS_API_KEY in client/.env (see README for setup).
 */
const GoogleMapView = ({ lat, lng, title }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES,
  });

  const [mapRef, setMapRef] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [placesByCategory, setPlacesByCategory] = useState({});
  const [loadingCategory, setLoadingCategory] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const serviceRef = useRef(null);

  const onMapLoad = useCallback((map) => {
    setMapRef(map);
    serviceRef.current = new window.google.maps.places.PlacesService(map);
  }, []);

  const searchCategory = (category) => {
    setActiveCategory(category.label);
    setSelectedPlace(null);
    if (placesByCategory[category.label] || !serviceRef.current) return;

    setLoadingCategory(category.label);
    serviceRef.current.nearbySearch(
      { location: { lat, lng }, radius: 3000, type: category.type },
      (results, status) => {
        setLoadingCategory(null);
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
          setPlacesByCategory((prev) => ({ ...prev, [category.label]: results.slice(0, 12) }));
        } else {
          setPlacesByCategory((prev) => ({ ...prev, [category.label]: [] }));
        }
      }
    );
  };

  if (!apiKey) {
    return (
      <div className="rounded-card border border-dashed border-ink/15 bg-ink/[0.02] p-6 text-sm text-charcoal/60">
        <p className="font-medium text-ink">Google Maps isn't configured yet.</p>
        <p className="mt-1">
          Add <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">VITE_GOOGLE_MAPS_API_KEY</code> to{' '}
          <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">client/.env</code> to enable the interactive map and nearby places search.
        </p>
      </div>
    );
  }

  if (loadError) {
    return <div className="rounded-card border border-danger/20 bg-danger/5 p-6 text-sm text-danger">Could not load Google Maps. Check that your API key is valid and the Maps JavaScript API + Places API are enabled.</div>;
  }

  if (!isLoaded) {
    return <div className="flex h-[420px] items-center justify-center rounded-card border border-ink/8 bg-ink/[0.02] text-sm text-charcoal/50">Loading map...</div>;
  }

  const activePlaces = activeCategory ? placesByCategory[activeCategory] || [] : [];

  return (
    <div>
      <div className="overflow-hidden rounded-card border border-ink/8">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={{ lat, lng }}
          zoom={15}
          onLoad={onMapLoad}
          options={{ streetViewControl: true, mapTypeControl: false, fullscreenControl: true }}
        >
          <MarkerF position={{ lat, lng }} title={title} />
          <CircleF center={{ lat, lng }} radius={3000} options={{ strokeColor: '#B98B4E', fillColor: '#B98B4E', fillOpacity: 0.05, strokeOpacity: 0.4 }} />

          {activePlaces.map((place) => (
            <MarkerF
              key={place.place_id}
              position={{ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() }}
              icon={{ url: 'https://maps.google.com/mapfiles/ms/icons/orange-dot.png' }}
              onClick={() => setSelectedPlace(place)}
            />
          ))}

          {selectedPlace && (
            <InfoWindowF
              position={{ lat: selectedPlace.geometry.location.lat(), lng: selectedPlace.geometry.location.lng() }}
              onCloseClick={() => setSelectedPlace(null)}
            >
              <div className="max-w-[200px] text-sm">
                <p className="font-semibold">{selectedPlace.name}</p>
                <p className="mt-0.5 text-xs text-charcoal/60">{selectedPlace.vicinity}</p>
                {selectedPlace.rating && <p className="mt-0.5 text-xs">★ {selectedPlace.rating} ({selectedPlace.user_ratings_total || 0})</p>}
              </div>
            </InfoWindowF>
          )}
        </GoogleMap>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.type}
            onClick={() => searchCategory(cat)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              activeCategory === cat.label ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-charcoal/70 hover:border-ink/40'
            }`}
          >
            {cat.label} {placesByCategory[cat.label] ? `(${placesByCategory[cat.label].length})` : ''}
          </button>
        ))}
      </div>

      {loadingCategory && <p className="mt-2 text-xs text-charcoal/40">Searching nearby {loadingCategory}...</p>}

      {activeCategory && !loadingCategory && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {activePlaces.length === 0 && <p className="text-xs text-charcoal/40">No {activeCategory.toLowerCase()} found within 3km.</p>}
          {activePlaces.map((place) => (
            <button
              key={place.place_id}
              onClick={() => { setSelectedPlace(place); mapRef?.panTo({ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() }); }}
              className="flex items-center justify-between rounded-lg border border-ink/8 px-3 py-2 text-left text-xs hover:border-brass"
            >
              <span className="line-clamp-1 font-medium text-ink">{place.name}</span>
              {place.rating && <span className="ml-2 shrink-0 text-charcoal/50">★ {place.rating}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default GoogleMapView;