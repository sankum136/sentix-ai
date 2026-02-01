const express = require("express");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();
const JWT_SECRET = "your_super_secret_key_123"; // In production, move this to .env

// POST: Register
router.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log("📝 Registering user:", email);
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log("⚠️ User already exists:", email);
            return res.status(400).json({ error: "User already exists" });
        }

        const user = new User({ email, password });
        await user.save();
        console.log("✅ User registered:", email);
        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        console.error("❌ Register Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// POST: Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log("🔑 Login attempt:", email);
        const user = await User.findOne({ email });
        if (!user) {
            console.log("⚠️ User not found:", email);
            return res.status(400).json({ error: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log("⚠️ Password mismatch for:", email);
            return res.status(400).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
        console.log("✅ Login successful:", email);
        res.json({ token, email: user.email });
    } catch (err) {
        console.error("❌ Login Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET: All Users (Exclude Admin)
router.get("/users", async (req, res) => {
    try {
        const users = await User.find({ email: { $ne: "admin@example.com" } }, "email createdAt");
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// DELETE: User
router.delete("/users/:id", async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete user" });
    }
});

// POST: Change Password (Admin only in concept)
router.post("/users/:id/change-password", async (req, res) => {
    try {
        const { newPassword } = req.body;
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        user.password = newPassword;
        await user.save();
        res.json({ message: "Password updated successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to change password" });
    }
});

module.exports = router;


