const bcrypt = require('bcryptjs');
const User = require('../models/User');

const buildAdminList = () => {
  const list = [
    {
      name: 'Temple Admin',
      email: (process.env.ADMIN_EMAIL || 'adityapande019@gmail.com').trim().toLowerCase(),
      mobile: null
    },
    {
      name: 'Sakshi Vaidya',
      email: 'vaidyasakshi599@gmail.com',
      mobile: '8080902056'
    }
  ];

  const extraEmails = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  for (const email of extraEmails) {
    if (!list.some((item) => item.email === email)) {
      list.push({ name: 'Temple Admin', email, mobile: null });
    }
  }
  return list;
};

const ensureDefaultAdmins = async () => {
  try {
    const rawPassword = process.env.ADMIN_PASSWORD || 'Tirtha@6565';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const admins = buildAdminList();

    for (const admin of admins) {
      const email = admin.email;
      const mobile = admin.mobile ? String(admin.mobile).replace(/\D/g, '') : null;

      const lookupClauses = [{ email }];
      if (mobile) lookupClauses.push({ mobile });

      const existing = await User.findOne({ $or: lookupClauses });

      if (existing) {
        let changed = false;
        if (existing.role !== 'admin') {
          existing.role = 'admin';
          changed = true;
        }
        if (!existing.password) {
          existing.password = hashedPassword;
          changed = true;
        }
        if (!existing.email) {
          const emailTaken = await User.exists({ email, _id: { $ne: existing._id } });
          if (!emailTaken) {
            existing.email = email;
            changed = true;
          }
        }
        if (mobile && !existing.mobile) {
          const mobileTaken = await User.exists({ mobile, _id: { $ne: existing._id } });
          if (!mobileTaken) {
            existing.mobile = mobile;
            changed = true;
          }
        }
        if (existing.isBlocked) {
          existing.isBlocked = false;
          changed = true;
        }
        if (changed) {
          await existing.save();
          console.log(`Updated admin account: ${email}`);
        }
        continue;
      }

      const assignedMobile =
        mobile || Math.floor(6000000000 + Math.random() * 3999999999).toString();

      await User.create({
        name: admin.name,
        email,
        mobile: assignedMobile,
        password: hashedPassword,
        role: 'admin',
        isBlocked: false
      });

      console.log(`Default admin account ensured: ${email}`);
    }
  } catch (error) {
    console.error('Failed to ensure default admin users:', error.message);
  }
};

module.exports = ensureDefaultAdmins;
