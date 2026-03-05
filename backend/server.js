require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

// In-memory array to store todos
let todos = [];
let currentId = 1;

// GET all todos
app.get('/api/todos', (req, res) => {
    res.json(todos);
});

// POST a new todo
app.post('/api/todos', (req, res) => {
    const { title, description, deadline } = req.body;
    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    const newTodo = {
        id: currentId++,
        title,
        description: description || '',
        completed: false,
        deadline: deadline || null, // expects ISO date string
        createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// PUT update a todo (mark complete, change deadline, etc)
app.put('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const { title, description, completed, deadline } = req.body;

    const todoIndex = todos.findIndex((t) => t.id === parseInt(id));

    if (todoIndex === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    todos[todoIndex] = {
        ...todos[todoIndex],
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(completed !== undefined && { completed }),
        ...(deadline !== undefined && { deadline }),
    };

    res.json(todos[todoIndex]);
});

// DELETE a todo
app.delete('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const todoIndex = todos.findIndex((t) => t.id === parseInt(id));

    if (todoIndex === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    const deletedTodo = todos.splice(todoIndex, 1);
    res.json(deletedTodo[0]);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
