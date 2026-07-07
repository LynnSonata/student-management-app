require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const connectDB = require('./db'); 

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students'); 

const app = express();

connectDB();

app.use(helmet()); 
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: { error: "Too many requests, please try again later." }
});
app.use('/api/', limiter); 

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes); 

console.log("Checking API Key:", process.env.EXTERNAL_API_KEY ? "Loaded" : "Not Loaded");

app.get('/api/nasa', async (req, res) => {
    try {
        const apiKey = process.env.EXTERNAL_API_KEY; 
        if (!apiKey) return res.status(500).json({ error: "API key missing" });

        const response = await axios.get(`https://api.nasa.gov/planetary/apod`, {
            params: { api_key: apiKey }
        });
        
        res.json(response.data);
    } catch (err) {
        console.error("NASA API Error:", err.message);
        res.status(500).json({ error: "Failed to fetch from NASA" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});