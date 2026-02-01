const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const sentimentRoute = require("./sentimentRoute");
const authRoute = require("./authRoute");

const app = express();
app.use(cors());
app.use(express.json());

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB Connected");
    })
    .catch((err) => {
        console.error("❌ MongoDB Connection Error:", err.message);
    });

app.use("/api/sentiment", sentimentRoute);
app.use("/api/auth", authRoute);

app.get("/", (req, res) => {
    res.send("Backend running");
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
