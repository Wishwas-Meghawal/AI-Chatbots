const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

const { connectDB, getDbStatus } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { aiProvider } = require('./services/aiProvider');

// Route files
const authRoutes = require('./routes/authRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const chatRoutes = require('./routes/chatRoutes');
const aiRoutes = require('./routes/aiRoutes');
const Bot = require('./models/Bot');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
const { listBots } = require('./controllers/aiController');
const { initChatSocket } = require('./sockets/chat.socket');

// Initialize express app and HTTP server
const app = express();
const server = http.createServer(app);

// Connect to Database
connectDB().then(() => {
  Bot.seedDefaultBots().catch((err) => console.warn('[Bot Seed] Skipped:', err.message));
});

// CORS setup
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// Cookie parser middleware (lightweight native parser)
app.use((req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      req.cookies[key] = decodeURIComponent(val);
    });
  }
  next();
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP Request Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Socket.io setup (Initialized for real-time chat architecture)
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Socket.io Handshake Authentication Middleware (Day 8 - Section 4.6)
io.use(async (socket, next) => {
  try {
    const rawToken =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization;

    if (!rawToken) {
      const err = new Error('Authentication error: Token required in auth.token handshake');
      err.data = { code: 'NO_TOKEN' };
      return next(err);
    }

    const token = rawToken.startsWith('Bearer ') ? rawToken.slice(7) : rawToken;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      const err = new Error('Authentication error: User not found');
      err.data = { code: 'USER_NOT_FOUND' };
      return next(err);
    }

    // Attach authenticated user to socket
    socket.user = user;
    next();
  } catch (err) {
    const authErr = new Error(`Authentication error: ${err.message}`);
    authErr.data = { code: 'INVALID_TOKEN' };
    return next(authErr);
  }
});

// Register Day 8 Real-time Chat Socket handlers
initChatSocket(io);

// Attach io to req object so controllers can emit events if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Root API Welcome Route
app.get('/', (req, res) => {
  res.json({
    name: 'Multi-Bot AI Chat Platform API',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      conversations: '/api/conversations',
      chat: '/api/chat',
    },
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
    aiProvider: {
      active: aiProvider.name,
      configured: true,
    },
  });
});

// Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ai', aiRoutes);
app.get('/api/bots', listBots);

// 404 Route Not Found handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found`,
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}

module.exports = { app, server, io };
