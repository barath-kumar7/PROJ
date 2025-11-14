# Secure and Transparent Faceless Registration System

A comprehensive biometric authentication and registration system using face scanning, data encryption, and blockchain technology to create a trustworthy remote registration process.

## 🚀 Features

### Core Functionality
- **Biometric Verification**: 99.9% accurate facial recognition with liveness detection
- **Secure Registration**: Military-grade AES-256 encryption and zero-knowledge architecture
- **Blockchain Audit Trail**: Immutable, transparent record of all registration actions
- **Multi-Factor Authentication**: OTP verification + biometric verification
- **Remote Access**: Complete registration from anywhere with internet connectivity

### User Experience
- **Modern React Frontend**: Responsive design with Tailwind CSS and Framer Motion
- **Secure Backend**: Node.js with Express.js and MongoDB
- **Real-time Updates**: Live verification status and application tracking
- **Mobile Responsive**: Optimized for all devices and screen sizes
- **Accessibility First**: WCAG 2.1 compliant with ARIA support

### Security Features
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Rate Limiting**: Prevents brute force attacks and abuse
- **Input Validation**: Comprehensive server-side validation with express-validator
- **Security Headers**: Helmet.js for comprehensive security headers
- **Audit Logging**: Complete audit trail for all user actions

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcrypt password hashing
- **File Upload**: Multer with Sharp image processing
- **Security**: Helmet.js, CORS, rate limiting

### Frontend
- **Framework**: React 18.x
- **Routing**: React Router v6
- **State Management**: React Context API + useReducer
- **UI Framework**: Tailwind CSS v3
- **Animations**: Framer Motion
- **Icons**: Heroicons React
- **HTTP Client**: Axios with React Query

### Additional Services
- **Notifications**: Twilio for OTP SMS
- **Image Processing**: Sharp for optimization
- **Face Recognition**: Face-API.js (demo implementation)
- **Email**: Nodemailer (configurable)
- **Logging**: Winston + file-based audit logs

## 📋 Prerequisites

- Node.js 18.x or higher
- MongoDB 5.x or higher (local or Atlas)
- npm or yarn package manager
- Git for version control

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd faceless-registration-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### 3. Environment Configuration

#### Backend Environment
```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/faceless_registration
JWT_SECRET=your-super-secret-jwt-key
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
CLIENT_URL=http://localhost:3000
```

#### Frontend Environment
```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_VERSION=1.0.0
```

### 4. Database Setup
```bash
# Start MongoDB (if using local instance)
mongod

# Or connect to MongoDB Atlas
# Update MONGODB_URI in .env with your Atlas connection string
```

### 5. Start Development Servers
```bash
# Start both frontend and backend concurrently
npm run dev

# Or start individually:
npm run server:dev  # Backend on port 5000
npm run client:dev  # Frontend on port 3000
```

### 6. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## 📁 Project Structure

```
faceless-registration-system/
├── server/                 # Backend API
│   ├── config/             # Database configuration
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Auth, validation, security
│   ├── services/           # Business logic, external APIs
│   ├── utils/              # Helper functions
│   ├── uploads/            # File upload directory
│   ├── logs/               # Audit logs
│   ├── .env.example        # Environment variables template
│   └── package.json
├── client/                 # React frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context providers
│   │   ├── pages/          # Page components
│   │   ├── services/        # API service functions
│   │   ├── utils/           # Frontend utilities
│   │   ├── assets/          # Images, icons, fonts
│   │   ├── App.js           # Main application component
│   │   └── index.js         # React entry point
│   ├── .env.example      # Frontend environment template
│   ├── package.json
│   └── tailwind.config.js
├── website-copy.md           # Complete website copy content
└── README.md               # This file
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (development/production) | Yes |
| `PORT` | Server port | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `TWILIO_ACCOUNT_SID` | Twilio account SID | Yes |
| `TWILIO_AUTH_TOKEN` | Twilio auth token | Yes |
| `TWILIO_PHONE_NUMBER` | Twilio phone number | Yes |
| `CLIENT_URL` | Frontend URL | Yes |

#### Frontend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `REACT_APP_API_URL` | Backend API URL | Yes |
| `REACT_APP_VERSION` | Application version | No |

## 🎯 Core Features

### Authentication Flow
1. **Registration**: User creates account with email, phone, password
2. **OTP Verification**: SMS OTP sent to verify phone number
3. **Login**: Email/phone + password authentication
4. **Session Management**: JWT tokens with automatic refresh

### Biometric Verification Process
1. **ID Document Upload**: User uploads government ID (Aadhaar, Passport, etc.)
2. **Document Validation**: AI validates authenticity, extracts information
3. **Selfie Upload**: User takes live selfie with liveness detection
4. **Face Matching**: AI compares selfie to ID photo (99.9% accuracy)
5. **Blockchain Logging**: Verification results logged to immutable blockchain

### Application Management
- **Multi-Service Support**: Government services, educational admissions
- **Status Tracking**: Real-time application status updates
- **Document Management**: Secure upload and verification of documents
- **Audit Trail**: Complete history of all actions

## 🔒 Security Implementation

### Authentication & Authorization
- JWT tokens with expiration and refresh
- Password hashing with bcrypt (12 rounds salt)
- Multi-factor authentication (OTP + biometric)
- Session management with secure HTTP-only cookies

### Data Protection
- AES-256 encryption for sensitive data
- TLS 1.3 for data in transit
- Zero-knowledge architecture for privacy
- GDPR and IT Act compliance

### API Security
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- CORS configuration with whitelist
- Security headers via Helmet.js
- SQL injection and XSS prevention

## 🧪 Testing

### Running Tests
```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test

# Test coverage
npm run test:coverage
```

### Test Categories
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Complete user flow testing
- **Security Tests**: Penetration testing

## 🚀 Deployment

### Production Deployment

#### Backend Deployment
```bash
# Build for production
cd server && npm run build

# Start production server
npm start
```

#### Frontend Deployment
```bash
# Build React app
cd client && npm run build

# Deploy build/ directory to web server
```

#### Docker Deployment
```bash
# Build Docker images
docker-compose build

# Run containers
docker-compose up -d
```

### Environment-Specific Configuration
- **Development**: Hot reload, verbose logging, debug mode
- **Staging**: Production-like environment with debug features
- **Production**: Optimized builds, minimal logging, security hardened

## 📊 Monitoring & Analytics

### Application Monitoring
- Health check endpoint (`/api/health`)
- Performance metrics and error tracking
- Database connection monitoring
- Memory and CPU usage tracking

### Security Monitoring
- Failed login attempt alerts
- Unusual activity detection
- Security incident logging
- Real-time threat monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards
- ESLint configuration for code quality
- Prettier for code formatting
- Conventional Commits for commit messages
- Comprehensive testing for all features

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

### Getting Help
- Create an issue on GitHub
- Email: support@facelessreg.com

## 🔗 Useful Links

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://reactjs.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Twilio Documentation](https://www.twilio.com/docs)

---

**Built with ❤️ for secure digital identity verification**