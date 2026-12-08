require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const doctors = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Desai',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(doctors);
    console.log(`Seeded ${insertedDoctors.length} doctors (1 unavailable)`);

    // Seed a doctor account and a sample patient account if not already present
    const doctorEmail = 'doctor@medislot.com';
    const patientEmail = 'patient@medislot.com';
    const hashedPassword = await bcrypt.hash('password123', 10);

    await User.findOneAndUpdate(
      { email: doctorEmail },
      {
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true }
    );

    await User.findOneAndUpdate(
      { email: patientEmail },
      {
        name: 'Karan Joshi',
        email: patientEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'patient',
      },
      { upsert: true, new: true }
    );

    console.log('Seeded doctor@medislot.com (role: doctor) and patient@medislot.com (role: patient), password: password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
