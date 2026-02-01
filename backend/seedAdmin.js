const mongoose = require("mongoose");
const User = require("./models/User");
require("dotenv").config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const adminEmail = "admin@example.com";
        const adminPassword = "admin123";

        console.log("🔍 Checking for existing admin...");
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log("⚠️ Admin user already exists");
        } else {
            console.log("🌱 Creating new admin user...");
            const admin = new User({
                email: adminEmail,
                password: adminPassword,
            });
            await admin.save();
            console.log("🚀 Admin user created successfully!");
            console.log(`Email: ${adminEmail}`);
            console.log(`Password: ${adminPassword}`);
        }

        await mongoose.disconnect();
        console.log("👋 Disconnected from MongoDB");

    } catch (err) {
        console.error("❌ Error seeding admin:", err.message);
        process.exit(1);
    }
};

seedAdmin();
