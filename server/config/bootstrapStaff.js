const bcrypt = require('bcryptjs');
const User = require('../models/User');
const PriestProfile = require('../models/PriestProfile');
const GuideProfile = require('../models/GuideProfile');

const PRIEST_SEED_DATA = [
  { file: 'media__1777317584550.jpg', name: 'Pandit Narayan Bhat', bio: 'Expert in Vedic Astrology and Mahamrityunjay Jaap.', years: 18, age: 48 },
  { file: 'media__1777317596649.jpg', name: 'Acharya Vishwanath', bio: 'Specialist in Navagraha Shanti and Mangal Dosh Nivaran.', years: 12, age: 41 },
  { file: 'media__1777317604332.jpg', name: 'Shri Ramakant Shastri', bio: 'Head Priest for Jalabhishek and Rudrabhishek ceremonies.', years: 25, age: 56 },
  { file: 'media__1777317611816.jpg', name: 'Pandit Keshav Dutt', bio: 'Vastu Consultant and expert in Griha Pravesh Puja.', years: 10, age: 38 },
  { file: 'media__1777317617869.jpg', name: 'Swami Yogananda', bio: 'Specialist in Upanayana and traditional Vedic Sanskar.', years: 20, age: 51 },
  { file: 'media__1777317639428.jpg', name: 'Pandit Hari Om', bio: 'Maha Aarti Lead and Bhagavad Gita scholar.', years: 15, age: 44 },
  { file: 'media__1777317657671.jpg', name: 'Acharya Devanand', bio: 'Expert in Pitru Dosh Nivaran and Shradh Rituals.', years: 14, age: 43 },
  { file: 'media__1777317664025.jpg', name: 'Pandit Satish Pandey', bio: 'Specialist in Satyanarayan Katha and Vrat rituals.', years: 8, age: 35 },
  { file: 'media__1777317670906.jpg', name: 'Shri Gopinath Joshi', bio: 'Expert in Kaal Sarp Dosh Nivaran and Chandi Path.', years: 22, age: 53 },
  { file: 'media__1777317678783.jpg', name: 'Acharya Madhav Rao', bio: 'Senior Priest for Mahashivratri and Shravan Mahapooja.', years: 30, age: 60 },
  { file: 'media__1777317694142.jpg', name: 'Pandit Dinesh Tiwari', bio: 'Specialist in Laghu Rudra and Navratri Havans.', years: 11, age: 39 },
  { file: 'media__1777317700974.jpg', name: 'Swami Chaitanya', bio: 'Expert in Rudraksha Dharan and Mantra Diksha.', years: 16, age: 46 },
  { file: 'media__1777317707536.jpg', name: 'Pandit Ravi Sharma', bio: 'Specialist in Abhishek and family sankalp rituals.', years: 9, age: 36 },
  { file: 'media__1777317715437.jpg', name: 'Acharya Shivkumar', bio: 'Head Priest for Maha Rudra and Pradosh Vrat Abhishek.', years: 21, age: 52 },
  { file: 'media__1777317715437.jpg', name: 'Pandit Balakrishna', bio: 'Specialist in Panchamrut Pooja and Rudra Avartan.', years: 13, age: 42 }
];

const GUIDE_SEED_DATA = [
  {
    file: 'media__1777315960515.jpg',
    name: 'Rohan Sharma',
    bio: 'Lead Temple Historian with deep knowledge of Bhimashankar Jyotirlinga & Maratha Architecture.',
    years: 8,
    age: 31,
    destinations: ['HANUMAN_TAL', 'GUPT_BHIMASHANKAR', 'BOMBAY_POINT', 'NAGPHANI_POINT', 'BHIMA_RIVER_ORIGIN']
  },
  {
    file: 'media__1777315972558.jpg',
    name: 'Amit Patel',
    bio: 'Cultural Expert specializing in Jyotirlinga legends, temple heritage, and family tours.',
    years: 5,
    age: 29,
    destinations: ['HANUMAN_TAL', 'GUPT_BHIMASHANKAR', 'BHIMA_RIVER_ORIGIN']
  },
  {
    file: 'media__1777315978834.jpg',
    name: 'Vikram Joshi',
    bio: 'Senior Sahyadri heritage guide for sacred trails and mythological walkthroughs.',
    years: 12,
    age: 37,
    destinations: ['HANUMAN_TAL', 'GUPT_BHIMASHANKAR', 'BOMBAY_POINT', 'NAGPHANI_POINT']
  },
  {
    file: 'media__1777315992292.jpg',
    name: 'Karan Desai',
    bio: 'VIP Darshan escort for smooth temple navigation and scenic viewpoint visits.',
    years: 4,
    age: 27,
    destinations: ['BOMBAY_POINT', 'NAGPHANI_POINT', 'BHIMA_RIVER_ORIGIN']
  },
  {
    file: 'media__1777316012740.jpg',
    name: 'Rahul Varma',
    bio: 'Nature & Wildlife Sanctuary guide for Gupt Bhimashankar and sacred forest shrines.',
    years: 6,
    age: 30,
    destinations: ['GUPT_BHIMASHANKAR', 'HANUMAN_TAL', 'NAGPHANI_POINT', 'BHIMA_RIVER_ORIGIN']
  },
  {
    file: 'media__1777316143549.jpg',
    name: 'Anjali Menon',
    bio: 'Spiritual tour leader for peaceful sunrise walks and Bhima River origination visits.',
    years: 7,
    age: 32,
    destinations: ['HANUMAN_TAL', 'BOMBAY_POINT', 'BHIMA_RIVER_ORIGIN']
  },
  {
    file: 'media__1777316227002.jpg',
    name: 'Priya Kulkarni',
    bio: 'Local Marathi/Hindi/English guide for family pilgrimage storytelling and nearby shrines.',
    years: 3,
    age: 26,
    destinations: ['HANUMAN_TAL', 'GUPT_BHIMASHANKAR', 'BOMBAY_POINT']
  },
  {
    file: 'media__1777316258618.jpg',
    name: 'Sanjay Rathod',
    bio: 'Experienced trek and viewpoint specialist covering Nagphani and Bombay Point.',
    years: 9,
    age: 35,
    destinations: ['BOMBAY_POINT', 'NAGPHANI_POINT', 'GUPT_BHIMASHANKAR', 'HANUMAN_TAL']
  },
  {
    file: 'media__1777316284247.jpg',
    name: 'Ritesh Singh',
    bio: 'Festival & Aarti coordinator helping devotees navigate peak darshan days.',
    years: 4,
    age: 28,
    destinations: ['HANUMAN_TAL', 'BHIMA_RIVER_ORIGIN', 'BOMBAY_POINT']
  },
  {
    file: 'media__1777316299686.jpg',
    name: 'Abhishek Tiwari',
    bio: 'Senior Darshan facilitator offering complete 5-point Bhimashankar spiritual circuits.',
    years: 15,
    age: 41,
    destinations: ['HANUMAN_TAL', 'GUPT_BHIMASHANKAR', 'BOMBAY_POINT', 'NAGPHANI_POINT', 'BHIMA_RIVER_ORIGIN']
  }
];

const GATE_OFFICER_SEED_DATA = [
  { name: 'Rajesh Kulkarni', email: 'gate1@tirthone.com', mobile: '9876545501' },
  { name: 'Suresh Jadhav', email: 'gate2@tirthone.com', mobile: '9876545502' },
  { name: 'Prakash Shinde', email: 'gate3@tirthone.com', mobile: '9876545503' },
  { name: 'Ganesh Deshmukh', email: 'gate4@tirthone.com', mobile: '9876545504' },
  { name: 'Vinayak Pawar', email: 'gate5@tirthone.com', mobile: '9876545505' }
];

const ensureDefaultStaff = async ({ force = false } = {}) => {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Seed 15 Priests (runs once unless force=true)
    const shouldSeedPriests = force || !(await User.exists({ email: 'priest1@tirthone.com' }));
    if (shouldSeedPriests) {
      for (let i = 0; i < PRIEST_SEED_DATA.length; i++) {
        const item = PRIEST_SEED_DATA[i];
        const idx = i + 1;
        const email = `priest${idx}@tirthone.com`;
        const mobile = `98765444${String(idx).padStart(2, '0')}`;

        let user = await User.findOne({ $or: [{ email }, { mobile }] });
        if (!user) {
          user = await User.create({
            name: item.name,
            email,
            mobile,
            password: hashedPassword,
            role: 'priest',
            isBlocked: false
          });
        }

        await PriestProfile.findOneAndUpdate(
          { user: user._id },
          {
            $set: {
              age: item.age,
              photoUrl: `/priests/${item.file}`,
              bio: item.bio,
              yearsExperience: item.years,
              upiId: `priest${idx}@upi`,
              upiName: item.name,
              bankDetails: {
                accountName: item.name,
                bankName: 'State Bank of India',
                accountNumber: `3010002000${String(idx).padStart(2, '0')}`,
                ifsc: 'SBIN0000456'
              },
              isVerified: true,
              verifiedAt: new Date(),
              isActive: true,
              displayOrder: i
            }
          },
          { upsert: true }
        );
      }
      console.log(`Seeded ${PRIEST_SEED_DATA.length} priests.`);
    }

    // 2. Seed 10 Guides (runs once unless force=true)
    const shouldSeedGuides = force || !(await User.exists({ email: 'guide1@tirthone.com' }));
    if (shouldSeedGuides) {
      for (let i = 0; i < GUIDE_SEED_DATA.length; i++) {
        const item = GUIDE_SEED_DATA[i];
        const idx = i + 1;
        const email = `guide${idx}@tirthone.com`;
        const mobile = `98765432${String(idx).padStart(2, '0')}`;

        let user = await User.findOne({ $or: [{ email }, { mobile }] });
        if (!user) {
          user = await User.create({
            name: item.name,
            email,
            mobile,
            password: hashedPassword,
            role: 'guide',
            isBlocked: false
          });
        }

        await GuideProfile.findOneAndUpdate(
          { user: user._id },
          {
            $set: {
              age: item.age,
              photoUrl: `/guides/${item.file}`,
              bio: item.bio,
              yearsExperience: item.years,
              destinations: item.destinations,
              upiId: `guide${idx}@upi`,
              upiName: item.name,
              bankDetails: {
                accountName: item.name,
                bankName: 'Bank of Maharashtra',
                accountNumber: `6020003000${String(idx).padStart(2, '0')}`,
                ifsc: 'MAHB0000123'
              },
              isVerified: true,
              verifiedAt: new Date(),
              isActive: true,
              displayOrder: i
            }
          },
          { upsert: true }
        );
      }
      console.log(`Seeded ${GUIDE_SEED_DATA.length} guides.`);
    }

    // 3. Seed 5 Gate Security Officers (runs once unless force=true)
    const shouldSeedGate = force || !(await User.exists({ email: 'gate1@tirthone.com' }));
    if (shouldSeedGate) {
      for (const officer of GATE_OFFICER_SEED_DATA) {
        const existing = await User.findOne({ $or: [{ email: officer.email }, { mobile: officer.mobile }] });
        if (!existing) {
          await User.create({
            name: officer.name,
            email: officer.email,
            mobile: officer.mobile,
            password: hashedPassword,
            role: 'gate_officer',
            isBlocked: false
          });
        }
      }
      console.log(`Seeded ${GATE_OFFICER_SEED_DATA.length} gate security officers.`);
    }
  } catch (error) {
    console.error('Failed to ensure default staff:', error.message);
  }
};

module.exports = ensureDefaultStaff;
