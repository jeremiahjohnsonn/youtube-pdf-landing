require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const http = require('http');

// Import routes
const builderRoutes = require('./routes/builder');
const templateRoutes = require('./routes/templates');
const projectRoutes = require('./routes/projects');
const deployRoutes = require('./routes/deploy');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 4000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", "ws:", "wss:"],
      frameSrc: ["'self'", "https:"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Session management
app.use(session({
  secret: process.env.SESSION_SECRET || 'instantpage-pro-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Logging
app.use(morgan('combined'));

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// Make Socket.IO available to routes
app.set('io', io);

// API Routes
app.use('/api/builder', builderRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/deploy', deployRoutes);

// Serve main dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Serve builder page
app.get('/builder', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/builder.html'));
});

// Serve preview page
app.get('/preview/:projectId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/preview.html'));
});

// Socket.IO for live updates
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('join-project', (projectId) => {
    socket.join(projectId);
    console.log(`📁 Client joined project: ${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
server.listen(PORT, () => {
  console.log('');
  console.log('🚀 ═══════════════════════════════════════════════════');
  console.log('   INSTANTPAGE PRO - AI Landing Page Builder');
  console.log('   ═══════════════════════════════════════════════════');
  console.log(`   🌍 Server running on: http://localhost:${PORT}`);
  console.log(`   📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   🔌 WebSocket: Enabled`);
  console.log('   ═══════════════════════════════════════════════════');
  console.log('');
});

module.exports = { app, server, io };
