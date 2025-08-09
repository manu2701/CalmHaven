require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const compression = require('compression');

const config = require('./config');
const database = require('./config/database');
const routes = require('./Routes/routes');

class Server {
    constructor() {
        this.app = express();
        this.port = config.PORT;
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    setupMiddleware() {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'"],
                    imgSrc: ["'self'", "data:", "https:"],
                },
            },
        }));

        // CORS configuration
        this.app.use(cors({
            origin: [
                "http://localhost:3001",
                "http://localhost:3000",
                "http://localhost:3002",
                "http://127.0.0.1:3001",
                "http://127.0.0.1:3000",
                "http://127.0.0.1:3002"
            ],
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
            allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
        }));

        // Compression
        this.app.use(compression());

        // Body parsing
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // Rate limiting
        const limiter = rateLimit({
            windowMs: config.RATE_LIMIT_WINDOW_MS,
            max: config.RATE_LIMIT_MAX_REQUESTS,
            message: {
                error: 'Too many requests from this IP, please try again later.',
            },
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.app.use('/api/', limiter);

        // Request logging
        this.app.use((req, res, next) => {
            console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
            next();
        });
    }

    setupRoutes() {
        // Health check endpoint
        this.app.get('/health', (req, res) => {
            res.json({ 
                status: 'OK', 
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                environment: config.NODE_ENV
            });
        });

        // API routes
        this.app.use('/api', routes);

        // 404 handler
        this.app.use('*', (req, res) => {
            res.status(404).json({ error: 'Route not found' });
        });
    }

    setupErrorHandling() {
        // Global error handler
        this.app.use((err, req, res, next) => {
            console.error('Global error handler:', err);
            
            // Don't leak error details in production
            const error = config.NODE_ENV === 'production' 
                ? { message: 'Internal server error' }
                : { message: err.message, stack: err.stack };
            
            res.status(err.status || 500).json({ error: error.message });
        });

        // Graceful shutdown
        process.on('SIGTERM', () => this.gracefulShutdown());
        process.on('SIGINT', () => this.gracefulShutdown());
    }

    async gracefulShutdown() {
        console.log('Received shutdown signal, gracefully closing server...');
        
        try {
            await database.gracefulShutdown();
            process.exit(0);
        } catch (error) {
            console.error('Error during graceful shutdown:', error);
            process.exit(1);
        }
    }

    async start() {
        // Start HTTP server immediately
        try {
            this.app.listen(this.port, () => {
                console.log(`🚀 Server is running on port ${this.port}`);
                console.log(`📊 Environment: ${config.NODE_ENV}`);
                console.log(`🔗 Health check: http://localhost:${this.port}/health`);
            });
        } catch (error) {
            console.error('Failed to start server:', error);
        }

        // Connect to database asynchronously (non-blocking)
        database.connect().then(() => {
            console.log('Database connected (async)');
        }).catch((dbError) => {
            console.warn('Database connection failed (async). Continuing to serve non-DB features:', dbError.message);
        });
    }
}

// Start the server
const server = new Server();
server.start();