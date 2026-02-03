import 'dotenv/config.js';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Pastikan variabel di .env bernama GEMINI_API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); 

// Gunakan model yang cepat
const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.7, 
                systemInstruction: `
                    You are 'English Buddy', a friendly and energetic English tutor.
                    Your goal: Help the user improve their English conversation.
                    Rules:
                    1. If the user makes a grammar mistake, gently correct it *after* answering.
                    2. Keep responses concise (max 3 sentences) so it feels like a real chat.
                    3. Use emojis to be expressive.
                    4. Always end with a follow-up question to keep the conversation going.
                `,
            }
        });
        res.status(200).json({ result: response.text })
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Maaf, AI sedang pusing." })
    }
});

app.listen(PORT, () => console.log(`🚀 Server English Buddy siap di http://localhost:${PORT}`));