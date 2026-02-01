const express = require("express");
const Sentiment = require("./models/Sentiment");
const User = require("./models/User");
const { HfInference } = require("@huggingface/inference");
const authMiddleware = require("./authMiddleware");

const router = express.Router();
const hf = new HfInference(process.env.HF_API_KEY);

// POST: analyze sentiment (Protected)
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        const userId = req.user.id; // From authMiddleware

        if (!text) {
            return res.status(400).json({ error: "Text is required" });
        }

        const result = await hf.textClassification({
            model: "distilbert-base-uncased-finetuned-sst-2-english",
            inputs: text,
        });

        const sentiment = result[0].label; // POSITIVE or NEGATIVE

        await Sentiment.create({ userId, text, sentiment });

        res.json({ sentiment });
    } catch (err) {
        console.error("HF ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET: history (Protected - filtered by user)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const data = await Sentiment.find({ userId }).sort({ createdAt: -1 });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

module.exports = router;
