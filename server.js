// ============================================
// To-Do List Application - Server File
// ============================================
// This file creates the Express server and handles all API requests

// Import required packages
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

// Initialize Express application
const app = express();
const PORT = 3003; // Port number where server will run

// ============================================
// MIDDLEWARE SETUP
// ============================================
// Middleware are functions that run between receiving a request and sending a response

// CORS (Cross-Origin Resource Sharing) - Allows frontend to communicate with backend
app.use(cors());

// body-parser - Parses incoming JSON data so we can use it in our code
app.use(bodyParser.json());

// Serve static files (HTML, CSS, JS) from 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Reads tasks from tasks.json file
 * @returns {Array} - Array of task objects
 */
function loadTasks() {
    try {
        // Read the file synchronously
        const data = fs.readFileSync(path.join(__dirname, 'tasks.json'), 'utf8');
        // Parse JSON data and return as JavaScript array
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or has errors, return empty array
        console.error('Error loading tasks:', error);
        return [];
    }
}

/**
 * Saves tasks to tasks.json file
 * @param {Array} tasks - Array of task objects to save
 */
function saveTasks(tasks) {
    try {
        // Convert JavaScript array to JSON string with nice formatting (2 spaces)
        const data = JSON.stringify(tasks, null, 2);
        // Write to file synchronously
        fs.writeFileSync(path.join(__dirname, 'tasks.json'), data, 'utf8');
    } catch (error) {
        console.error('Error saving tasks:', error);
    }
}

// ============================================
// API ROUTES
// ============================================

/**
 * GET /api/tasks
 * Returns all tasks from the database
 */
app.get('/api/tasks', (req, res) => {
    console.log('GET request received - fetching all tasks');

    // Load tasks from file
    const tasks = loadTasks();

    // Ensure all tasks have the completed field (backward compatibility)
    const normalizedTasks = tasks.map(task => ({
        ...task,
        completed: typeof task.completed === 'boolean' ? task.completed : false
    }));

    // Send tasks back to frontend with 200 (OK) status
    res.json(normalizedTasks);
});

/**
 * POST /api/tasks
 * Adds a new task to the database
 * Expects: { "text": "Task description here" }
 */
app.post('/api/tasks', (req, res) => {
    console.log('POST request received - adding new task');

    // Get the task text from request body
    const { text } = req.body;

    // Validate that text exists and is not empty
    if (!text || text.trim() === '') {
        return res.status(400).json({ error: 'Task text is required' });
    }

    // Load existing tasks
    const tasks = loadTasks();

    // Check for duplicate tasks (case-insensitive)
    const isDuplicate = tasks.some(task =>
        task.text.toLowerCase() === text.trim().toLowerCase()
    );

    if (isDuplicate) {
        console.log('Duplicate task detected:', text);
        return res.status(409).json({ error: 'Task already exists' });
    }

    // Create new task object
    const newTask = {
        id: Date.now(), // Use timestamp as unique ID
        text: text.trim(), // Remove extra spaces
        completed: false, // Task completion status
        createdAt: new Date().toISOString() // Store creation time
    };

    // Add new task to beginning of array
    tasks.unshift(newTask);

    // Save updated tasks to file
    saveTasks(tasks);

    console.log('Task added:', newTask);

    // Send back the newly created task with 201 (Created) status
    res.status(201).json(newTask);
});

/**
 * PUT /api/tasks/:id
 * Toggles the completed status of a task
 * :id is a route parameter (the task ID)
 */
app.put('/api/tasks/:id', (req, res) => {
    console.log('PUT request received - toggling task completion');

    // Get the ID from URL parameter
    const taskId = parseInt(req.params.id);

    // Load existing tasks
    const tasks = loadTasks();

    // Find the task to be updated
    const taskIndex = tasks.findIndex(task => task.id === taskId);

    // If task doesn't exist, return 404 error
    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }

    // Toggle the completed status
    const task = tasks[taskIndex];

    // Ensure completed field exists (for backward compatibility)
    if (typeof task.completed !== 'boolean') {
        task.completed = false;
    }

    task.completed = !task.completed;

    // Save updated tasks to file
    saveTasks(tasks);

    console.log('Task completion toggled:', task);

    // Send back the updated task
    res.json(task);
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task by its ID
 * :id is a route parameter (the task ID)
 */
app.delete('/api/tasks/:id', (req, res) => {
    console.log('DELETE request received - deleting task');

    // Get the ID from URL parameter
    const taskId = parseInt(req.params.id);

    // Load existing tasks
    const tasks = loadTasks();

    // Find the task to be deleted
    const taskToDelete = tasks.find(task => task.id === taskId);

    // If task doesn't exist, return 404 error
    if (!taskToDelete) {
        return res.status(404).json({ error: 'Task not found' });
    }

    // Filter out the task with the given ID
    const updatedTasks = tasks.filter(task => task.id !== taskId);

    // Save updated tasks to file
    saveTasks(updatedTasks);

    console.log('Task deleted:', taskToDelete);

    // Send back success message
    res.json({ message: 'Task deleted successfully', task: taskToDelete });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`===================================`);
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Press Ctrl+C to stop the server`);
    console.log(`===================================`);
});
