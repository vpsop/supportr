/**
 * Admin Seed Script
 * Run: npm run seed:admin
 *
 * Creates the first admin user if one doesn't already exist.
 * Set the ADMIN_EMAIL and ADMIN_PASSWORD env vars before running,
 * or they default to the values below.
 */

import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as bcrypt from 'bcrypt';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const BCRYPT_ROUNDS = 12;

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
        type: String,
        enum: ['admin', 'creator', 'supporter'],
        default: 'supporter',
    },
    isEmailVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

async function seedAdmin() {
    const mongoUri =
        process.env.MONGODB_URI ?? 'mongodb://localhost:27017/supportr';
    const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@supportr.app';
    const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin@123456';

    console.log(`\n🌱 Connecting to MongoDB at ${mongoUri}...`);

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    const User = mongoose.model('User', UserSchema);

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
        console.log(`⚠️  Admin user already exists: ${adminEmail}`);
        await mongoose.disconnect();
        return;
    }

    const passwordHash = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS);

    await User.create({
        email: adminEmail,
        passwordHash,
        role: 'admin',
        isEmailVerified: true,
    });

    console.log(`✅ Admin user created successfully!`);
    console.log(`   Email:    ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log(
        `\n⚠️  IMPORTANT: Change the admin password after first login!\n`,
    );

    await mongoose.disconnect();
}

seedAdmin().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
