require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required in .env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  await Hub.deleteMany({});
  await Customer.deleteMany({});
  await Parcel.deleteMany({});

  const hubs = await Hub.insertMany([
    {
      name: 'Ahmedabad Central Hub',
      city: 'Ahmedabad',
      pincode: '380001',
      isOperational: true,
    },
    {
      name: 'Surat Express Hub',
      city: 'Surat',
      pincode: '395003',
      isOperational: true,
    },
    {
      name: 'Vadodara Sorting Hub',
      city: 'Vadodara',
      pincode: '390001',
      isOperational: true,
    },
    {
      name: 'Rajkot Maintenance Hub',
      city: 'Rajkot',
      pincode: '360001',
      isOperational: false,
    },
    {
      name: 'Mumbai Metro Hub',
      city: 'Mumbai',
      pincode: '400001',
      isOperational: true,
    },
    {
      name: 'Pune Tech Park Hub',
      city: 'Pune',
      pincode: '411001',
      isOperational: true,
    },
    {
      name: 'Bengaluru South Hub',
      city: 'Bengaluru',
      pincode: '560001',
      isOperational: true,
    },
    {
      name: 'Delhi North Hub',
      city: 'Delhi',
      pincode: '110001',
      isOperational: true,
    },
  ]);

  const customerPassword = await bcrypt.hash('password123', 10);
  const agentPassword = await bcrypt.hash('agent123', 10);

  const customer = await Customer.create({
    name: 'Aarav Patel',
    email: 'aarav@swiftparcel.in',
    password: customerPassword,
    phone: '9876543210',
    role: 'customer',
  });

  // Agent created directly in MongoDB as required
  const agent = await Customer.create({
    name: 'Vikram Delivery Agent',
    email: 'agent@swiftparcel.in',
    password: agentPassword,
    phone: '9876500001',
    role: 'agent',
  });

  // Seed sample parcels across statuses so MyParcelsPage filter can be tested immediately
  await Parcel.insertMany([
    {
      trackingId: 'SP1733640001001',
      customerId: customer._id,
      originHubId: hubs[0]._id,
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'express',
      charge: 135,
      status: 'booked',
    },
    {
      trackingId: 'SP1733640001002',
      customerId: customer._id,
      originHubId: hubs[1]._id,
      destinationCity: 'Pune',
      weightKg: 5,
      serviceType: 'standard',
      charge: 150,
      status: 'in-transit',
    },
    {
      trackingId: 'SP1733640001003',
      customerId: customer._id,
      originHubId: hubs[2]._id,
      destinationCity: 'Jaipur',
      weightKg: 3.5,
      serviceType: 'express',
      charge: 180,
      status: 'out-for-delivery',
    },
    {
      trackingId: 'SP1733640001004',
      customerId: customer._id,
      originHubId: hubs[0]._id,
      destinationCity: 'Delhi',
      weightKg: 1.5,
      serviceType: 'standard',
      charge: 80,
      status: 'delivered',
    },
  ]);

  console.log(`Seeded ${hubs.length} hubs (1 non-operational), 1 customer (${customer.email}), 1 agent (${agent.email}), and 4 sample parcels.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
