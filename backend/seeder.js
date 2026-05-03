const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const importData = async () => {
  try {
    await User.deleteMany();

    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@researchhub.com',
      password: 'password123',
      role: 'Super Admin'
    });

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@researchhub.com',
      password: 'password123',
      role: 'Admin'
    });

    console.log('Super Admin and Admin Seeded Successfully.');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding: ${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error with destroying data: ${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
