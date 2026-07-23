module.exports = {
  ROLES: {
    SUPER_ADMIN: 'superadmin',
    OWNER: 'owner',
    AGENT: 'agent',
    BUILDER: 'builder',
    CUSTOMER: 'customer',
  },

  PROPERTY_STATUS: {
    PENDING: 'pending',
    ACTIVE: 'active',
    REJECTED: 'rejected',
    SOLD: 'sold',
    RENTED: 'rented',
    EXPIRED: 'expired',
  },

  LISTING_TYPE: {
    SELL: 'sell',
    RENT: 'rent',
    LEASE: 'lease',
  },

  PROPERTY_CATEGORY: {
    RESIDENTIAL: 'residential',
    COMMERCIAL: 'commercial',
  },

  PROPERTY_TYPES: {
    residential: ['Apartment', 'Flat', 'Villa', 'Independent House', 'Plot', 'Farmhouse'],
    commercial: ['Shop', 'Office', 'Warehouse', 'Industrial Land'],
  },

  FURNISHING: ['Fully Furnished', 'Semi Furnished', 'Unfurnished'],

  AREA_UNITS: ['sqft', 'sqm', 'acre', 'guntha'],

  AMENITIES: [
    'Parking', 'Lift', 'Security', 'CCTV', 'Garden', 'Swimming Pool', 'Gym',
    'Power Backup', 'Water Supply', 'Club House', 'Children Play Area',
    'Internet', 'Gas Connection',
  ],

  LEAD_STATUS: {
    NEW: 'new',
    CONTACTED: 'contacted',
    FOLLOW_UP: 'follow_up',
    CONVERTED: 'converted',
    CLOSED: 'closed',
  },

  NOTIFICATION_EVENTS: {
    NEW_ENQUIRY: 'new_enquiry',
    PROPERTY_APPROVED: 'property_approved',
    PROPERTY_REJECTED: 'property_rejected',
    PACKAGE_EXPIRY: 'package_expiry',
    NEW_MATCHING_PROPERTY: 'new_matching_property',
  },
};
