import { Link } from 'react-router-dom';
import { FiHeart, FiMapPin } from 'react-icons/fi';
import { formatPrice, formatArea } from '../../utils/format';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=800&auto=format&fit=crop';

const PropertyCard = ({ property, onToggleWishlist, isSaved }) => {
  const primaryImage = property.media?.images?.find((i) => i.isPrimary)?.url || property.media?.images?.[0]?.url || PLACEHOLDER;

  return (
    <Link
      to={`/property/${property.slug}`}
      className="group card relative flex flex-col overflow-hidden transition-shadow hover:shadow-cardHover"
    >
      <div className="relative h-52 overflow-hidden bg-ink/5">
        <img
          src={primaryImage}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-0 top-3 flex gap-1.5 px-3">
          {property.isFeatured && <span className="rounded-full bg-brass px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink">Featured</span>}
          {property.isVerified && <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-paper">Verified</span>}
        </div>
        {onToggleWishlist && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(property._id);
            }}
            aria-label="Save property"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition hover:scale-105"
          >
            <FiHeart className={isSaved ? 'fill-danger text-danger' : ''} size={16} />
          </button>
        )}
        {/* price ledger tag */}
        <div className="absolute -bottom-px left-4 rounded-t-md bg-ink px-3 py-1.5 font-mono text-sm font-semibold text-paper shadow-md">
          {formatPrice(property)}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-4">
        <h3 className="line-clamp-1 font-display text-lg font-medium text-ink">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/60">
          <FiMapPin size={13} />
          <span className="line-clamp-1">{property.location?.area ? `${property.location.area}, ` : ''}{property.location?.city}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/8 pt-3 text-xs text-charcoal/70">
          {property.specifications?.bhkType && <span>{property.specifications.bhkType}</span>}
          {formatArea(property.specifications) && (
            <>
              <span className="text-ink/20">•</span>
              <span>{formatArea(property.specifications)}</span>
            </>
          )}
          <span className="text-ink/20">•</span>
          <span className="capitalize">{property.propertyType}</span>
          <span className="ml-auto rounded-full bg-sage/15 px-2 py-0.5 font-medium capitalize text-sage-700">{property.listingType}</span>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
