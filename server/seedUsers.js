const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const User = require('./models/User');

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/temple_db');
    console.log('Connected to MongoDB');

    // Generate a random 10-digit mobile number to avoid duplicate key errors
    const generateRandomMobile = () => Math.floor(6000000000 + Math.random() * 3999999999).toString();

    // 1. Create Admin User
    const adminPassword = await bcrypt.hash('Tirtha@6565', 10);
    const adminData = {
      name: 'Temple Admin',
      email: 'adityapande019@gmail.com',
      mobile: generateRandomMobile(),
      password: adminPassword,
      role: 'admin',
      isBlocked: false
    };

    await User.findOneAndUpdate({ email: 'adityapande019@gmail.com' }, { $set: adminData }, { upsert: true, new: true, setDefaultsOnInsert: true });
    console.log('Admin user seeded: adityapande019@gmail.com / Tirtha@6565');

    // 1b. Create Second Admin User (Sakshi Vaidya)
    const secondAdminData = {
      name: 'Sakshi Vaidya',
      email: 'vaidyasakshi599@gmail.com',
      mobile: '8080902056',
      password: adminPassword,
      role: 'admin',
      isBlocked: false
    };

    await User.findOneAndUpdate(
      { $or: [{ email: 'vaidyasakshi599@gmail.com' }, { mobile: '8080902056' }] },
      { $set: secondAdminData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('Admin user seeded: vaidyasakshi599@gmail.com (8080902056) / Tirtha@6565');

    // 2. Create Devotee User
    const devoteePassword = await bcrypt.hash('Ankita@2004', 10);
    const devoteeData = {
      name: 'Aditya Devotee',
      email: 'adityapande352004@gmail.com',
      mobile: generateRandomMobile(),
      password: devoteePassword,
      role: 'devotee',
      isBlocked: false
    };

    await User.findOneAndUpdate({ email: 'adityapande352004@gmail.com' }, { $set: devoteeData }, { upsert: true, new: true, setDefaultsOnInsert: true });
    console.log('Devotee user seeded: adityapande352004@gmail.com / Ankita@2004');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
