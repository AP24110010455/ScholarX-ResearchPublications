const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config({ path: __dirname + '/../.env' });

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email: 'admin@researchhub.com' }).select('+password');
    console.log('User found:', !!user);
    console.log('Email:', user?.email);
    console.log('Role:', user?.role);
    console.log('Password hash length:', user?.password?.length);

    const match = await user.matchPassword('password123');
    console.log('Password match for "password123":', match);

    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
