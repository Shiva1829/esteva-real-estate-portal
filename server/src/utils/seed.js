/**
 * Seeds the database with a super admin account, sample subscription
 * packages, and a handful of demo properties so the app can be explored
 * immediately after setup.
 *
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Package = require('../models/Package');
const Property = require('../models/Property');
const { ROLES, PROPERTY_STATUS } = require('../config/constants');

const run = async () => {
  await connectDB();

  console.log('Seeding database...');

  // Super Admin
  const adminExists = await User.findOne({ email: 'admin@realestateportal.com' });
  if (!adminExists) {
    await User.create({
      name: 'Super Admin',
      email: 'admin@realestateportal.com',
      mobile: '9999999999',
      password: 'Admin@123',
      role: ROLES.SUPER_ADMIN,
      isVerified: true,
      city: 'Bengaluru',
    });
    console.log('✔ Super admin created (admin@realestateportal.com / Admin@123)');
  }

  // Sample owner
  let owner = await User.findOne({ email: 'owner@demo.com' });
  if (!owner) {
    owner = await User.create({
      name: 'Ramesh Kumar',
      email: 'owner@demo.com',
      mobile: '9876543210',
      password: 'Owner@123',
      role: ROLES.OWNER,
      isVerified: true,
      city: 'Bengaluru',
    });
    console.log('✔ Demo owner created (owner@demo.com / Owner@123)');
  }

  // Packages
  const packageCount = await Package.countDocuments();
  if (packageCount === 0) {
    await Package.insertMany([
      {
        name: 'Free',
        description: 'Great for individuals listing a single property.',
        price: 0,
        durationInDays: 30,
        listingLimit: 2,
        featuredListingLimit: 0,
        photoLimitPerListing: 5,
      },
      {
        name: 'Premium',
        description: 'Unlimited listings with featured placement and priority ranking.',
        price: 1999,
        durationInDays: 90,
        listingLimit: -1,
        featuredListingLimit: 5,
        photoLimitPerListing: 20,
        priorityRanking: true,
      },
      {
        name: 'Business',
        description: 'For agencies and builders managing large portfolios.',
        price: 4999,
        durationInDays: 180,
        listingLimit: -1,
        featuredListingLimit: 15,
        photoLimitPerListing: 30,
        priorityRanking: true,
      },
    ]);
    console.log('✔ Subscription packages created');
  }

  // Sample properties
  const propCount = await Property.countDocuments();
  if (propCount === 0) {
    await Property.insertMany([
      {
        title: '3 BHK Luxury Apartment in Whitefield',
        description: 'Spacious 3 BHK apartment with modern amenities in a gated community.',
        category: 'residential',
        propertyType: 'Apartment',
        listingType: 'sell',
        postedBy: owner._id,
        postedByRole: owner.role,
        location: { state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru', area: 'Whitefield', fullAddress: 'ITPL Main Road, Whitefield' },
        specifications: { bhkType: '3 BHK', bedrooms: 3, bathrooms: 2, balconies: 2, floorNumber: 5, totalFloors: 12, furnishing: 'Semi Furnished', builtUpArea: 1450, carpetArea: 1250, areaUnit: 'sqft' },
        pricing: { expectedPrice: 9500000, isNegotiable: true, maintenanceCharges: 3500 },
        amenities: ['Parking', 'Lift', 'Security', 'Swimming Pool', 'Gym', 'Power Backup'],
        status: PROPERTY_STATUS.ACTIVE,
        isFeatured: true,
        isVerified: true,
        approvedAt: new Date(),
      },
      {
        title: '2 BHK Flat for Rent near Koramangala',
        description: 'Well ventilated 2 BHK flat close to tech parks and shopping centers.',
        category: 'residential',
        propertyType: 'Flat',
        listingType: 'rent',
        postedBy: owner._id,
        postedByRole: owner.role,
        location: { state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru', area: 'Koramangala', fullAddress: '5th Block, Koramangala' },
        specifications: { bhkType: '2 BHK', bedrooms: 2, bathrooms: 2, balconies: 1, floorNumber: 2, totalFloors: 4, furnishing: 'Fully Furnished', builtUpArea: 1100, areaUnit: 'sqft' },
        pricing: { monthlyRent: 32000, depositAmount: 100000, maintenanceCharges: 1500 },
        amenities: ['Parking', 'Security', 'Internet', 'Gas Connection'],
        status: PROPERTY_STATUS.ACTIVE,
        isFeatured: true,
        approvedAt: new Date(),
      },
      {
        title: 'Commercial Shop Space in MG Road',
        description: 'Prime commercial shop space ideal for retail business.',
        category: 'commercial',
        propertyType: 'Shop',
        listingType: 'lease',
        postedBy: owner._id,
        postedByRole: owner.role,
        location: { state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru', area: 'MG Road', fullAddress: 'MG Road Main Street' },
        specifications: { builtUpArea: 600, areaUnit: 'sqft' },
        pricing: { monthlyRent: 75000, depositAmount: 300000 },
        amenities: ['Parking', 'Security', 'CCTV'],
        status: PROPERTY_STATUS.ACTIVE,
        approvedAt: new Date(),
      },
      {
        title: 'Residential Plot in Sarjapur Road',
        description: 'DTCP approved residential plot ready for construction.',
        category: 'residential',
        propertyType: 'Plot',
        listingType: 'sell',
        postedBy: owner._id,
        postedByRole: owner.role,
        location: { state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru', area: 'Sarjapur Road', fullAddress: 'Near Wipro Gate, Sarjapur Road' },
        specifications: { plotArea: 2400, areaUnit: 'sqft' },
        pricing: { expectedPrice: 6000000, isNegotiable: true },
        amenities: ['Water Supply'],
        status: PROPERTY_STATUS.PENDING,
      },
    ]);
    console.log('✔ Sample properties created');
  }

  console.log('Seeding complete.');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
