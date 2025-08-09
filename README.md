# CalmHaven - PTSD Support Platform

## Overview
CalmHaven is a comprehensive PTSD support platform designed to provide immediate assistance, resources, and guidance for individuals experiencing Post-Traumatic Stress Disorder (PTSD). The platform features an AI-powered chatbot using Google's Gemini API, educational content, success stories, and interactive tools to support mental health recovery.

## 🚀 Features

### 🤖 AI-Powered Chatbot
- **Trauma-Informed Responses**: Specialized AI trained for PTSD and trauma support
- **Crisis Detection**: Automatic detection of crisis situations with immediate resource provision
- **Rate Limiting**: Built-in protection against API abuse
- **Real-time Support**: Instant responses to user concerns and questions

### 📚 Educational Resources
- **PTSD Information**: Comprehensive guides on understanding PTSD
- **Coping Strategies**: Practical techniques for managing symptoms
- **Professional Directory**: Access to mental health professionals
- **Success Stories**: Inspirational recovery journeys

### 📋 Interactive Tools
- **To-Do Lists**: Personalized activity tracking for recovery
- **Progress Monitoring**: Track mental health improvements
- **Survey System**: Assessment tools for symptom tracking

### 🔐 User Management
- **Secure Authentication**: JWT-based user authentication
- **Profile Management**: Personalized user experiences
- **Data Privacy**: Secure handling of sensitive information

## 🛠️ Technology Stack

### Backend
- **Node.js & Express.js**: Robust server framework
- **MongoDB**: NoSQL database for user data and content
- **Google Gemini AI**: Advanced AI for trauma-informed responses
- **JWT**: Secure authentication
- **Helmet**: Security middleware
- **Rate Limiting**: API protection
- **Compression**: Performance optimization

### Frontend
- **React.js**: Modern UI framework
- **React Router**: Client-side routing
- **CSS3**: Responsive design
- **Fetch API**: HTTP client

## 📁 Project Structure

```
CalmHaven/
├── Backend/
│   ├── config/
│   │   ├── index.js          # Centralized configuration
│   │   └── database.js       # Database connection management
│   ├── services/
│   │   └── chatService.js    # AI chat service
│   ├── Controllers/
│   │   ├── chatController.js # Chat endpoint controller
│   │   ├── authController.js # Authentication controller
│   │   └── todoController.js # Todo management
│   ├── Models/
│   │   ├── User.js          # User data model
│   │   ├── Todo.js          # Todo data model
│   │   └── Survey.js        # Survey data model
│   ├── Routes/
│   │   └── routes.js        # API route definitions
│   ├── Middleware/
│   │   └── authMiddleware.js # JWT authentication
│   └── server.js            # Main server file
├── Frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/
│   │   │   └── api.js       # API service layer
│   │   └── assets/          # Static assets
│   └── public/              # Public files
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud)
- Google Gemini API key

### Backend Setup
```bash
cd Backend
npm install
```

Create a `.env` file in the Backend directory:
```env
PORT=8080
MONGODB_URL=mongodb://localhost:27017/calmhaven
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

Start the backend:
```bash
npm start
```

### Frontend Setup
```bash
cd Frontend
npm install
```

Start the frontend:
```bash
npm start
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
- `PORT`: Server port (default: 8080)
- `MONGODB_URL`: MongoDB connection string
- `GEMINI_API_KEY`: Google Gemini API key
- `JWT_SECRET`: JWT signing secret
- `NODE_ENV`: Environment (development/production)
- `CORS_ORIGIN`: Allowed CORS origins
- `RATE_LIMIT_WINDOW_MS`: Rate limiting window
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window
- `CHAT_MAX_MESSAGE_LENGTH`: Maximum chat message length
- `CHAT_RATE_LIMIT_PER_MINUTE`: Chat requests per minute

#### Frontend (.env)
- `REACT_APP_API_URL`: Backend API URL

## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API abuse protection
- **JWT Authentication**: Secure user sessions
- **Input Validation**: XSS and injection protection
- **Error Handling**: Secure error responses

## 🤖 AI Chatbot Features

### Trauma-Informed Design
- **Safety First**: Emphasis on user safety and trust
- **Crisis Detection**: Automatic identification of crisis situations
- **Professional Boundaries**: Clear distinction between support and therapy
- **Cultural Sensitivity**: Inclusive and respectful responses

### Technical Features
- **Rate Limiting**: Prevents API abuse
- **Error Handling**: Graceful failure management
- **Response Cleaning**: Removes AI artifacts
- **Crisis Resources**: Automatic crisis hotline provision

## 📊 API Endpoints

### Chat
- `POST /api/chat` - Send message to AI chatbot

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Todos
- `POST /api/todos/generate` - Generate weekly todos
- `GET /api/todos` - Get user todos
- `PATCH /api/todos/:id` - Update todo

### Health
- `GET /health` - Server health check

## 🧪 Testing

### Backend Testing
```bash
cd Backend
npm test
```

### Frontend Testing
```bash
cd Frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
1. Set environment variables
2. Install dependencies: `npm install`
3. Start server: `npm start`

### Frontend Deployment
1. Build: `npm run build`
2. Deploy build folder to web server

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Crisis Support

If you or someone you know is in crisis:
- **National Crisis Hotline**: 988
- **Crisis Text Line**: Text HOME to 741741
- **Emergency Services**: 911

## 📞 Support

For technical support or questions about the platform, please contact the development team.

---

**Note**: This platform is designed to provide support and resources, not professional medical treatment. Always consult with qualified mental health professionals for diagnosis and treatment.
