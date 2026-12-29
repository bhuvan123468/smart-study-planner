jest.mock('axios', () => ({}));

test('demo persists task completion and deletion across reads', async () => {
  process.env.REACT_APP_DEMO = 'true';
  const api = require('./api').default;
  const { data: [task] } = await api.get('/tasks');
  await api.put('/tasks/' + task._id, {});
  expect((await api.get('/tasks')).data[0].isCompleted).toBe(true);
  await api.delete('/tasks/' + task._id);
  expect((await api.get('/tasks')).data.some(row => row._id === task._id)).toBe(false);
});
