import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// ✅ Enable CORS
app.use(cors({
    origin: "*",
    methods: ["GET", "POST"]
}));

app.use(express.json());

// 🔐 API Key from .env
const API_KEY = process.env.GEMINI_API_KEY;

// ✅ Health check
app.get("/", (req, res) => {
    res.send("✅ Sanchay Saathi AI Backend Running");
});

// 🤖 AI Route
app.post("/ask-ai", async (req, res) => {
    try {
        if (!API_KEY) {
            return res.status(500).json({
                error: "API key missing in .env"
            });
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        // ❌ Handle API errors properly
        if (!response.ok) {
            return res.status(400).json({
                error: data.error?.message || "AI request failed"
            });
        }

        res.json(data);

    } catch (err) {
        console.error("❌ Server Error:", err.message);

        res.status(500).json({
            error: "Server error",
            details: err.message
        });
    }
});

// 🚀 Start server
app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
});