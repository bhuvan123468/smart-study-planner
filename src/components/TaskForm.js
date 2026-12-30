import { Plus } from 'lucide-react';
import React, { useState } from 'react';

function TaskForm({ onAddTask }) {
  const [formData, setFormData] = useState({ title: '', subject: '', notes: '', dueDate: '' });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddTask(formData); // Send data up to Dashboard.js
    setFormData({ title: '', subject: '', notes: '', dueDate: '' }); // Clear the form
  };

  return (
    <div className="glass-panel p-4 mb-4">
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="task-title" className="form-label text-secondary small fw-bold">Task title</label>
          <input id="task-title" type="text"
            name="title"
            className="form-control"
            placeholder="e.g. Read Chapter 4"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="task-subject" className="form-label text-secondary small fw-bold">Subject</label>
          <input id="task-subject" type="text"
            name="subject"
            className="form-control"
            placeholder="e.g. History"
            value={formData.subject}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="task-dueDate" className="form-label text-secondary small fw-bold">Due date</label>
          <input id="task-dueDate" type="date"
            name="dueDate"
            className="form-control"
            value={formData.dueDate}
            onChange={handleInputChange}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="task-notes" className="form-label text-secondary small fw-bold">Notes</label>
          <textarea id="task-notes" name="notes"
            className="form-control"
            placeholder="e.g. Key terms are on pages 88-92"
            value={formData.notes}
            onChange={handleInputChange}
            rows="2"
          ></textarea>
        </div>

        <button type="submit" className="btn btn-primary-custom w-100 fw-bold mt-2">
          <Plus /> Add task
        </button>
      </form>
    </div>
  );
}

export default TaskForm;