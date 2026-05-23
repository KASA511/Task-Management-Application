import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Fetch initial tasks
  useEffect(() => {
    axios.get('http://localhost:5000/api/tasks')
      .then(res => setTasks(res.data))
      .catch(err => console.error(err));

    // Listen for WebSockets live updates
    socket.on('taskCreated', (newTask) => {
      setTasks((prev) => [...prev, newTask]);
    });

    return () => socket.off('taskCreated');
  }, []);

  const createTask = (e) => {
    e.preventDefault();
    axios.post('http://localhost:5000/api/tasks', { title, description })
      .then(() => {
        setTitle('');
        setDescription('');
      });
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h2>📋 Task Management Dashboard</h2>
      
      {/* Task Creation Form */}
      <form onSubmit={createTask} style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="text" placeholder="Task Title" value={title} 
          onChange={(e) => setTitle(e.target.value)} required 
          style={{ padding: '8px' }}
        />
        <textarea 
          placeholder="Description" value={description} 
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '8px' }}
        />
        <button type="submit" style={{ padding: '10px', background: '#007BFF', color: '#fff', border: 'none', cursor: 'pointer' }}>
          Add Task
        </button>
      </form>

      {/* Task List Rendering */}
      <h3>Active Tasks</h3>
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {tasks.map(task => (
          <li key={task._id} style={{ background: '#f4f4f4', padding: '10px', marginBottom: '10px', borderRadius: '4px' }}>
            <strong>{task.title}</strong>
            <p style={{ margin: '5px 0 0 0', color: '#555' }}>{task.description}</p>
            <span style={{ fontSize: '12px', background: '#e0e0e0', padding: '2px 6px', borderRadius: '3px' }}>{task.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;