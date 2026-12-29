import axios from 'axios';

const key = 'planner.demo.v1';

function sampleData() {
  const now = new Date();
  const tasks = [
    ['Review binary search', 'Algorithms', 0],
    ['Sketch a database schema', 'Databases', 1],
    ['Practice integration by parts', 'Calculus', 3],
    ['Read about HTTP caching', 'Networks', 0]
  ].map(([title, subject, days], i) => ({
    _id: String(i), title, subject, isCompleted: i === 3,
    dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 17).toISOString()
  }));
  return {
    tasks,
    notes: [{ _id: '1', subject: 'Algorithms', title: 'Binary search', isPinned: true,
      content: '## Finding a value\nStart with a **sorted** list. Compare the target with the middle element and discard the half that cannot contain it.',
      updatedAt: now.toISOString(), createdAt: now.toISOString() }],
    flashcards: [
      { _id: '1', subject: 'Databases', front: 'What is a primary key?', back: 'A field or group of fields that uniquely identifies a row.' },
      { _id: '2', subject: 'Networks', front: 'What does DNS do?', back: 'It maps domain names to records such as IP addresses.' }
    ],
    quizzes: [{ _id: '1', title: 'Search fundamentals', subject: 'Algorithms', questions: [
      { questionText: 'Which search halves the remaining sorted range?', options: ['Linear', 'Binary', 'Depth-first', 'Breadth-first'], correctOptionIndex: 1 },
      { questionText: 'How many elements remain after halving 64 items three times?', options: ['8', '16', '32', '4'], correctOptionIndex: 0 }
    ] }]
  };
}

async function request(method, path, body) {
  const [, resource, id] = path.split('/');
  const db = JSON.parse(localStorage.getItem(key)) || sampleData();
  const rows = db[resource];
  if (!Array.isArray(rows)) throw new Error('Unknown demo collection');
  const updatedAt = new Date().toISOString();
  let data = rows;
  if (method === 'post') {
    data = { isCompleted: false, isPinned: false, ...body, _id: crypto.randomUUID(), createdAt: updatedAt, updatedAt };
    rows.unshift(data);
  } else if (id) {
    const index = rows.findIndex(row => row._id === id);
    if (index < 0) throw new Error('Item no longer exists');
    if (method === 'delete') {
      [data] = rows.splice(index, 1);
    } else {
      const row = rows[index];
      const changes = resource === 'tasks' ? { isCompleted: !row.isCompleted } : body;
      data = { ...row, ...changes, updatedAt };
      rows[index] = data;
    }
  }
  localStorage.setItem(key, JSON.stringify(db));
  return { data };
}

const api = process.env.REACT_APP_DEMO === 'true'
  ? Object.fromEntries(['get', 'post', 'put', 'delete'].map(method => [method, request.bind(null, method)]))
  : axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

export default api;
