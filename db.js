const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            family: 4, 
            serverSelectionTimeoutMS: 5000, 
            tls: true
        });
        console.log('MongoDB Connected Successfully...');
    } catch (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1); 
    }
};

module.exports = connectDB;