const router = require('express').Router();
const Task = require('../models/Task');

const FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];
// Copy only allowed fields, so a client can never set "user"
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const owned = (req) => ({ _id: req.params.id, user: req.userId });
const found = (res, task) =>
  task ? res.json(task) : res.status(404).json({ message: 'Task not found' });
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/', wrap(async (req, res) => {
  const { search, status, priority, order } = req.query;
  const filter = { user: req.userId };

  if (typeof search === 'string' && search.trim()) {
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: safe, $options: 'i' };
  }
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof priority === 'string' && priority) filter.priority = priority;

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const direction = order === 'desc' ? -1 : 1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ dueDate: direction, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({ tasks, total, page, pages: Math.ceil(total / limit) });
}));

router.get('/stats', wrap(async (req, res) => {
  const rows = await Task.aggregate([
    { $match: { user: new Task.base.Types.ObjectId(req.userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const counts = { todo: 0, 'in-progress': 0, done: 0 };
  rows.forEach((r) => { counts[r._id] = r.count; });
  res.json(counts);
}));

router.post('/', wrap(async (req, res) => {
  res.status(201).json(await Task.create({ ...pick(req.body), user: req.userId }));
}));

router.get('/:id', wrap(async (req, res) => {
  found(res, await Task.findOne(owned(req)));
}));

router.patch('/:id', wrap(async (req, res) => {
  found(res, await Task.findOneAndUpdate(owned(req), pick(req.body), { new: true, runValidators: true }));
}));

router.delete('/:id', wrap(async (req, res) => {
  found(res, await Task.findOneAndDelete(owned(req)));
}));

module.exports = router;