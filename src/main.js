const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post('/moods', async (req, res) => {
    const { mood, mood_level } = req.body; // Expecting 'mood' from App.vue

    try {
        const prompt = `The user says: "${mood}". Give a supportive 1-sentence reply.`;
        const result = await model.generateContent(prompt);
        const aiResponse = result.response.text();

        // Columns: mood_text, ai_response, mood_level
        const query = "INSERT INTO moods (mood_text, ai_response, mood_level) VALUES (?, ?, ?)";
        db.query(query, [mood, aiResponse, mood_level], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ ai_response: aiResponse });
        });
    } catch (error) {
        res.json({ ai_response: "I'm here for you! Keep tracking your progress." });
    }
});

app.get('/moods', (req, res) => {
    db.query("SELECT * FROM moods ORDER BY created_at DESC", (err, data) => {
        if (err) return res.status(500).json(err);
        res.json(data);
    });
});

app.listen(process.env.PORT || 3000, () => console.log("Server Live! 🚀"));