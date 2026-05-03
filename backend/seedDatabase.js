const mongoose = require('mongoose');
require('dotenv').config();

// Models
const User = require('./models/User');
const Paper = require('./models/Paper');
const PaperVersion = require('./models/PaperVersion');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing
    await User.deleteMany({});
    await Paper.deleteMany({});
    await PaperVersion.deleteMany({});

    // Pass plain text password — the User model's pre-save hook will hash it
    const password = 'password123';

    // Create Users
    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@researchhub.com',
      password,
      role: 'Super Admin'
    });

    const editor = await User.create({
      name: 'Dr. Elena Vance',
      email: 'editor@researchhub.com',
      password,
      role: 'Editor',
      researchField: 'Quantum Physics'
    });

    const reviewer = await User.create({
      name: 'Prof. Isaac Kleiner',
      email: 'reviewer@researchhub.com',
      password,
      role: 'Reviewer',
      researchField: 'Quantum Physics'
    });

    const researcher = await User.create({
      name: 'Gordon Freeman',
      email: 'researcher@researchhub.com',
      password,
      role: 'Researcher',
      researchField: 'Theoretical Physics'
    });

    console.log('Users seeded.');

    // Create a Published Paper (to test citations/discussions)
    const publishedPaper = await Paper.create({
      title: 'Neural Link Synchronization in Quantum Fields',
      abstract: 'This paper explores the intersection of neural networks and quantum entanglement, providing a framework for high-latency synchronization across distributed nodes.',
      keywords: ['Quantum', 'Neural', 'Synchronization'],
      researchField: 'Quantum Physics',
      authorId: researcher._id,
      status: 'Published'
    });

    await PaperVersion.create({
      paperId: publishedPaper._id,
      versionNumber: 1,
      content: 'Abstract: This paper explores the intersection of neural networks and quantum entanglement...\n\nIntroduction: The synchronization of neural links requires a non-linear approach to field theory...\n\nConclusion: We have demonstrated that field entanglement is the key to low-latency neural communication.',
      isCurrent: true
    });

    // Create a Submitted Paper (to test Editor match score)
    await Paper.create({
      title: 'Advanced Resonance Cascades in Lambda Complexes',
      abstract: 'An investigation into the stability of resonance cascades within high-energy lambda sectors.',
      keywords: ['Resonance', 'Cascade', 'Physics'],
      researchField: 'Quantum Physics',
      authorId: researcher._id,
      status: 'Submitted'
    });

    console.log('Papers seeded.');
    console.log('\nSeed Complete!');
    console.log('-------------------');
    console.log('Admin: admin@researchhub.com / password123');
    console.log('Editor: editor@researchhub.com / password123');
    console.log('Reviewer: reviewer@researchhub.com / password123');
    console.log('Researcher: researcher@researchhub.com / password123');
    console.log('-------------------');

    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
