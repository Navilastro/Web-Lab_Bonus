import { Router } from 'express';
import mongoose from 'mongoose';
import Task, { TASK_STATUSES } from '../models/Task.js';
import Course from '../models/Course.js';
import HttpError from '../middleware/HttpError.js';

const router = Router();

function parsePositiveInt(value, fallback, fieldName, max = Infinity) {
  if (value === undefined) {
    return fallback;
  }
  const str = String(value).trim();
  const num = Number(str);
  if (!str || !Number.isInteger(num) || num < 1 || num > max) {
    throw new HttpError(400, `Invalid ${fieldName} query parameter`);
  }
  return num;
}

router.get('/', async (req, res) => {
  const { status, course } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (typeof status !== 'string' || !TASK_STATUSES.includes(status)) {
      throw new HttpError(400, 'Invalid status query parameter');
    }
    filter.status = status;
  }

  if (course !== undefined) {
    if (typeof course !== 'string' || !mongoose.isValidObjectId(course)) {
      throw new HttpError(400, 'Invalid course query parameter');
    }
    filter.course = course;
  }

  const page = parsePositiveInt(req.query.page, 1, 'page');
  const limit = parsePositiveInt(req.query.limit, 10, 'limit', 50);

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('course', 'name code'),
    Task.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total });
});

router.get('/:id', async (req, res) => {
  const task = await Task.findById(req.params.id).populate('course', 'name code');
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.json(task);
});

router.post('/', async (req, res) => {
  const { title, course, status, dueDate } = req.body ?? {};

  if (course !== undefined && course !== null && course !== '') {
    const courseExists = await Course.exists({ _id: course });
    if (!courseExists) {
      throw new HttpError(404, 'Course not found');
    }
  }

  const task = await Task.create({ title, course, status, dueDate });
  await task.populate('course', 'name code');
  res.status(201).json(task);
});

router.patch('/:id', async (req, res) => {
  const { title, status, dueDate } = req.body ?? {};
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (status !== undefined) updates.status = status;
  if (dueDate !== undefined) updates.dueDate = dueDate;

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('course', 'name code');

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }

  res.json(task);
});

router.delete('/:id', async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.status(204).end();
});

export default router;
