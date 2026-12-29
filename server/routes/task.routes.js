const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

// Import the logic from our controller
const { 
  getTasks, 
  createTask, 
  updateTask, 
  deleteTask 
} = require('../controllers/task.controller');

// Map the URLs to the controller functions (all protected by JWT)
router.get('/', protect, getTasks);
router.post('/', protect, createTask);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;