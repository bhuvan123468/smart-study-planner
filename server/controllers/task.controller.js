const Task = require('../models/Task');

// GET all tasks for logged in user
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving tasks', error: err.message });
  }
};

// POST a new task linked to logged in user
const createTask = async (req, res) => {
  try {
    const { title, subject, notes, dueDate } = req.body;
    
    if (!title || !subject) {
      return res.status(400).json({ message: 'Title and Subject are required' });
    }

    const newTask = new Task({
      title,
      subject,
      notes: notes || '',
      dueDate: dueDate || null,
      user: req.user.id
    });

    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (err) {
    res.status(500).json({ message: 'Error creating task', error: err.message });
  }
};

// PUT (toggle completion status) a user's task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }

    task.isCompleted = !task.isCompleted;
    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: 'Error updating task', error: err.message });
  }
};

// DELETE a user's task
const deleteTask = async (req, res) => {
  try {
    const result = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    
    if (!result) {
      return res.status(404).json({ message: 'Task not found or unauthorized' });
    }
    
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting task', error: err.message });
  }
};

// Export all the functions so our routes can use them
module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};