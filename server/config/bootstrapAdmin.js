const bcrypt = require('bcryptjs');
const User = require('../models/User');

const ensureDefaultAdmin = async () => {
  try {
    const existingAdmin = await User.exists({ role: 'admin' });
    if (existingAdmin) return;

    const email = (process.env.ADMIN_EMAIL || 'adityapande019@gmail.com').trim().toLowerCase();
    const rawPassword = process.env.ADMIN_PASSWORD || 'Tirtha@6565';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const mobile = Math.floor(6000000000 + Math.random() * 3999999999).toString();

    await User.findOneAndUpdate(
      { email },
      {
        $setOnInsert: {
          name: 'Temple Admin',
          email,
          mobile,
          password: hashedPassword,
          role: 'admin',
          isBlocked: false
        }
      },
      { upsert: true }
    );

    console.log(`Default admin account ensured: ${email}`);
  } catch (error) {
    console.error('Failed to ensure default admin user:', error.message);
  }
};

module.exports = ensureDefaultAdmin;
