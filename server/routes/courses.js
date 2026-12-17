import { Router } from 'express';
import Course from '../models/Course.js';
import Task from '../models/Task.js';
import HttpError from '../middleware/HttpError.js';

const router = Router();

router.get('/', async (_req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
});

router.get('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }
  res.json(course);
});

router.post('/', async (req, res) => {
  const { name, code } = req.body ?? {};
  const course = await Course.create({ name, code });
  res.status(201).json(course);
});

router.patch('/:id', async (req, res) => {
  const { name, code } = req.body ?? {};
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (code !== undefined) updates.code = code;

  const course = await Course.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }
  res.json(course);
});

router.delete('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }

  const hasTasks = await Task.exists({ course: course._id });
  if (hasTasks) {
    throw new HttpError(409, 'Cannot delete a course that still has tasks');
  }

  await course.deleteOne();
  res.status(204).end();
});

export default router;
