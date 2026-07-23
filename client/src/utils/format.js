export const formatINR = (value) => {
  if (value === undefined || value === null) return '—';
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
};

export const formatPrice = (property) => {
  const { pricing, listingType } = property;
  if (listingType === 'rent') return pricing?.monthlyRent ? `${formatINR(pricing.monthlyRent)}/mo` : 'Price on request';
  if (listingType === 'lease') return pricing?.monthlyRent ? `${formatINR(pricing.monthlyRent)}/mo (lease)` : 'Price on request';
  return pricing?.expectedPrice ? formatINR(pricing.expectedPrice) : 'Price on request';
};

export const formatArea = (spec) => {
  if (!spec) return '';
  const area = spec.builtUpArea || spec.carpetArea || spec.plotArea;
  if (!area) return '';
  return `${area} ${spec.areaUnit || 'sqft'}`;
};

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'y', secs: 31536000 },
    { label: 'mo', secs: 2592000 },
    { label: 'd', secs: 86400 },
    { label: 'h', secs: 3600 },
    { label: 'm', secs: 60 },
  ];
  for (const i of intervals) {
    const count = Math.floor(seconds / i.secs);
    if (count >= 1) return `${count}${i.label} ago`;
  }
  return 'just now';
};
