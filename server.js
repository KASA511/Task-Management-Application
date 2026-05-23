const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with CORS handling
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST", "PUT", "DELETE"] }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🚀 MongoDB Connected Successfully"))
  .catch(err => console.error("❌ DB Connection Error:", err));

// Inline Models
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' }
});
const Task = mongoose.model('Task', TaskSchema);

// WebSockets Connection
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);
  socket.on('disconnect', () => console.log('🔌 User disconnected'));
});

// --- REST API Endpoints ---

// Placeholder Register Route (Production should hash passwords using bcrypt)
app.post('/api/auth/register', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ message: "User registered!", user });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// Get All Tasks
app.get('/api/tasks', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// Create Task & Broadcast Update
app.post('/api/tasks', async (req, res) => {
  const newTask = await Task.create(req.body);
  io.emit('taskCreated', newTask); // Real-time emit
  res.status(201).json(newTask);
});

// Update Task Status & Broadcast Update
app.put('/api/tasks/:id', async (req, res) => {
  const updatedTask = await Task.findByIdAndUpdate(req.id, req.body, { new: true });
  io.emit('taskUpdated', updatedTask); // Real-time emit
  res.json(updatedTask);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🔥 Server running on port ${PORT}`));