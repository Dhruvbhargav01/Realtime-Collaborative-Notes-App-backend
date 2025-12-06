// backend/server.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const noteRoutes = require('./routes/noteRoutes');
const registerNoteSocket = require('./socket/noteSocket');

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://realtime-collaborative-notes-app-frontend.onrender.com"
  ],
  credentials: true,
  methods: "GET,POST,PUT,DELETE",
  allowedHeaders: "Content-Type,Authorization"
}));

app.use('/api/notes', noteRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB(process.env.MONGO_URI);
  const httpServer = createServer(app);
  
  const io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:5173",
        "https://realtime-collaborative-notes-app-frontend.onrender.com"
      ],
      methods: ["GET", "POST"]
    }
  });

  registerNoteSocket(io);

  httpServer.listen(PORT, () => {
    console.log('Server running on port', PORT);
  });
}

start().catch(err => {
  console.error('Failed to start server', err);
  process.exit(1);
});
