const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const config = {
    // Server Configuration
    PORT: process.env.PORT || 8080,
    NODE_ENV: process.env.NODE_ENV || 'development',
    
    // Database Configuration
    MONGODB_URL: process.env.MONGODB_URL || 'mongodb://localhost:27017/calmhaven',
    
    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-123',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
    
    // Gemini AI Configuration
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || 'AIzaSyBF8I2Kh2lGZ5eb8poS2Ei6qgo-8kU-SAY',
    GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    
    // CORS Configuration
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3001',
    
    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
    
    // Chat Configuration
    CHAT_MAX_MESSAGE_LENGTH: process.env.CHAT_MAX_MESSAGE_LENGTH || 1000,
    CHAT_RATE_LIMIT_PER_MINUTE: process.env.CHAT_RATE_LIMIT_PER_MINUTE || 10,
};

// Validation
const requiredEnvVars = ['GEMINI_API_KEY'];
for (const envVar of requiredEnvVars) {
    if (!config[envVar]) {
        console.warn(`Warning: ${envVar} is not set. Using default value.`);
    }
}

module.exports = config;
