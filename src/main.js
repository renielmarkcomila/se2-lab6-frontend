const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Cloud Database Connection using your Railway credentials
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

db.connect(err => {
    if (err) console.error("❌ Database Connection Failed:", err);
    else console.log("✅ Connected to Railway Cloud!");
});

// Gemini AI Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Main Mood Route
app.post('/moods', async (req, res) => {
    // SYNC: Pull journal_entry to match your frontend code
    const { journal_entry, mood_level } = req.body; 

    try {
        console.log("Saving reflection for Reniel...");
        
        // Use journal_entry as the prompt for Gemini
        const prompt = `The user feels a ${mood_level}/10 and says: "${journal_entry}". Give a supportive 1-sentence reply.`;
        const result = await model.generateContent(prompt);
        const aiResponse = result.response.text();

        // Save to Database columns: mood_text, ai_response, mood_level
        const query = "INSERT INTO moods (mood_text, ai_response, mood_level) VALUES (?, ?, ?)";
        db.query(query, [journal_entry, aiResponse, mood_level], (err) => {
            if (err) {
                console.error("❌ DB Save Error:", err);
                return res.status(500).json({ error: "DB Error" });
            }
            res.json({ ai_response: aiResponse });
        });

    } catch (error) {
        console.error("❌ AI API Error:", error);
        res.status(500).json({ error: "Gemini API failed" });
    }
});

app.get('/moods', (req, res) => {
    db.query("SELECT * FROM moods ORDER BY created_at DESC", (err, data) => {
        if (err) return res.status(500).json(err);
        res.json(data);
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server live on port ${PORT}`));