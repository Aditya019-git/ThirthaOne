const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const ensureDefaultAdmin = require('./config/bootstrapAdmin');
const ensureDefaultStaff = require('./config/bootstrapStaff');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/temple_db', {
      serverSelectionTimeoutMS: 5000
    });
    console.log('Connected to MongoDB');
    await ensureDefaultAdmin();
    await ensureDefaultStaff({ force: true });
    console.log('Staff seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Staff seeding failed:', error);
    process.exit(1);
  }
};

run();
