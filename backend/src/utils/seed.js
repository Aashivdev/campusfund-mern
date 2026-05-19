require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');

const MONGODB_URI = process.env.MONGODB_URI;

const categories = ['social_cause', 'startup', 'event', 'medical_support', 'academic_project', 'cultural', 'sports'];

const sampleCampaigns = [
  { title: 'Green Campus Initiative', category: 'social_cause', fundingGoal: 50000, description: 'Plant 1000 trees on campus and create a sustainable green environment for all students. This project aims to reduce carbon footprint and create a healthier campus ecosystem.', shortDescription: 'Planting 1000 trees to create a greener campus.', tags: ['environment', 'sustainability', 'trees'] },
  { title: 'TechBridge Startup Incubator', category: 'startup', fundingGoal: 150000, description: 'Launching a student-led startup incubator to support innovative ideas and entrepreneurship on campus. We will provide mentorship, workspace, and seed funding for 10 startups.', shortDescription: 'Supporting student entrepreneurs with workspace and mentorship.', tags: ['startup', 'innovation', 'entrepreneurship'] },
  { title: 'Annual Cultural Fest 2025', category: 'cultural', fundingGoal: 80000, description: 'Our annual cultural festival celebrates diversity and talent through music, dance, art, and theatre performances. Join us for a 3-day extravaganza!', shortDescription: '3-day cultural extravaganza showcasing student talent.', tags: ['culture', 'festival', 'music', 'dance'] },
  { title: 'Medical Aid for Ravi Kumar', category: 'medical_support', fundingGoal: 200000, description: 'Ravi Kumar, a 3rd year engineering student, needs urgent medical treatment for a spinal injury. He comes from a financially struggling family and needs our support.', shortDescription: 'Emergency medical fund for injured student Ravi Kumar.', tags: ['medical', 'emergency', 'student-welfare'] },
  { title: 'AI Research Lab Setup', category: 'academic_project', fundingGoal: 300000, description: 'Setting up a state-of-the-art AI research laboratory equipped with GPU servers, datasets, and collaborative tools for student researchers.', shortDescription: 'Building a modern AI research lab for student innovation.', tags: ['AI', 'research', 'technology', 'lab'] },
  { title: 'Inter-College Sports Meet', category: 'sports', fundingGoal: 60000, description: 'Organizing the annual inter-college sports tournament with 20 colleges participating in 10 different sports events. Prizes worth ₹1 lakh!', shortDescription: 'Annual inter-college sports tournament for 20 colleges.', tags: ['sports', 'tournament', 'competition'] },
];

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin
    let admin = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@campusfund.edu' });
    if (!admin) {
      admin = await User.create({
        name: process.env.ADMIN_NAME || 'CampusFund Admin',
        email: process.env.ADMIN_EMAIL || 'admin@campusfund.edu',
        password: process.env.ADMIN_PASSWORD || 'Admin@123456',
        role: 'admin',
        college: 'CampusFund University',
      });
      console.log(`✅ Admin created: ${admin.email}`);
    } else {
      console.log(`ℹ️  Admin already exists: ${admin.email}`);
    }

    // Create sample student
    let student = await User.findOne({ email: 'student@campusfund.edu' });
    if (!student) {
      student = await User.create({
        name: 'Alex Johnson',
        email: 'student@campusfund.edu',
        password: 'Student@123',
        role: 'student',
        college: 'CampusFund University',
        bio: 'Passionate about technology and social impact.',
      });
      console.log(`✅ Student created: ${student.email}`);
    }

    // Create sample contributor
    let contributor = await User.findOne({ email: 'donor@campusfund.edu' });
    if (!contributor) {
      contributor = await User.create({
        name: 'Sarah Williams',
        email: 'donor@campusfund.edu',
        password: 'Donor@123',
        role: 'contributor',
        college: 'CampusFund University',
      });
      console.log(`✅ Contributor created: ${contributor.email}`);
    }

    // Create campaigns
    const existingCampaigns = await Campaign.countDocuments({ creator: student._id });
    if (existingCampaigns === 0) {
      for (const camp of sampleCampaigns) {
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + Math.floor(Math.random() * 60) + 10);

        const amountRaised = Math.floor(Math.random() * camp.fundingGoal * 0.7);
        await Campaign.create({
          ...camp,
          creator: student._id,
          deadline,
          status: 'active',
          amountRaised,
          contributorsCount: Math.floor(amountRaised / 1000),
          approvedBy: admin._id,
          approvedAt: new Date(),
        });
      }
      console.log(`✅ ${sampleCampaigns.length} sample campaigns created`);
    } else {
      console.log(`ℹ️  Campaigns already exist`);
    }

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Admin:       admin@campusfund.edu  /  Admin@123456');
    console.log('📧 Student:     student@campusfund.edu  /  Student@123');
    console.log('📧 Contributor: donor@campusfund.edu  /  Donor@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seed();
