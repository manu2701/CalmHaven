const mongoose = require('mongoose');
const config = require('./index');

class Database {
    constructor() {
        this.isConnected = false;
        this.connection = null;
    }

    async connect() {
        try {
            if (this.isConnected) {
                console.log('Database already connected');
                return this.connection;
            }

            console.log('Attempting to connect to MongoDB at:', config.MONGODB_URL);
            
            const connectionOptions = {
                useNewUrlParser: true,
                useUnifiedTopology: true,
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            };

            this.connection = await mongoose.connect(config.MONGODB_URL, connectionOptions);
            
            // Set up connection event handlers
            mongoose.connection.on('connected', () => {
                console.log('MongoDB connected successfully');
                this.isConnected = true;
            });

            mongoose.connection.on('error', (err) => {
                console.error('MongoDB connection error:', err);
                this.isConnected = false;
            });

            mongoose.connection.on('disconnected', () => {
                console.log('MongoDB disconnected');
                this.isConnected = false;
            });

            // Graceful shutdown
            process.on('SIGINT', this.gracefulShutdown.bind(this));
            process.on('SIGTERM', this.gracefulShutdown.bind(this));

            // Log database collections
            const collections = await this.connection.connection.db.listCollections().toArray();
            console.log('Available collections:', collections.map(c => c.name));
            
            console.log(`MongoDB Connected: ${this.connection.connection.host}`);
            
            // Create indexes for User model
            await this.createIndexes();
            
            return this.connection;
            
        } catch (error) {
            console.error(`MongoDB Connection Error: ${error.message}`);
            // Don't exit process, let the application handle the error
            throw error;
        }
    }

    async createIndexes() {
        try {
            const User = require('../Models/User');
            await User.collection.createIndex({ username: 1 }, { unique: true });
            await User.collection.createIndex({ email: 1 }, { unique: true });
            console.log('Database indexes created successfully');
        } catch (error) {
            console.error('Error creating indexes:', error.message);
        }
    }

    async gracefulShutdown() {
        try {
            if (this.connection) {
                await mongoose.connection.close();
                console.log('MongoDB connection closed through app termination');
                process.exit(0);
            }
        } catch (error) {
            console.error('Error during graceful shutdown:', error);
            process.exit(1);
        }
    }

    getConnection() {
        return this.connection;
    }

    isConnected() {
        return this.isConnected;
    }
}

// Export singleton instance
module.exports = new Database(); 