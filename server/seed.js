import mongoose from 'mongoose';
import config from './config.js';
import Course from './models/Course.js';
import Task from './models/Task.js';

const COURSES = [
  { name: 'Web Programming', code: 'WEB101' },
  { name: 'Database Systems', code: 'DB201' },
  { name: 'Operating Systems', code: 'OS301' },
];

const TASKS = [
  {
    title: 'Build Express REST API routers',
    courseCode: 'WEB101',
    status: 'done',
    dueDate: '2026-12-10',
  },
  {
    title: 'Configure React Router pages',
    courseCode: 'WEB101',
    status: 'doing',
    dueDate: '2026-12-14',
  },
  {
    title: 'Write nginx reverse proxy config',
    courseCode: 'WEB101',
    status: 'todo',
    dueDate: '2026-12-17',
  },
  {
    title: 'Design Mongoose schemas and indexes',
    courseCode: 'DB201',
    status: 'done',
    dueDate: '2026-12-09',
  },
  {
    title: 'Implement pagination with skip and limit',
    courseCode: 'DB201',
    status: 'doing',
    dueDate: '2026-12-15',
  },
  {
    title: 'Review container networking basics',
    courseCode: 'OS301',
    status: 'todo',
    dueDate: '2026-12-16',
  },
  {
    title: 'Test non-root Docker user permissions',
    courseCode: 'OS301',
    status: 'todo',
  },
];

async function seed() {
  await mongoose.connect(config.mongoUri);

  try {
    const courseByCode = new Map();
    let createdCourses = 0;

    for (const item of COURSES) {
      let course = await Course.findOne({ code: item.code });
      if (!course) {
        course = await Course.create(item);
        createdCourses += 1;
      }
      courseByCode.set(course.code, course);
    }

    let createdTasks = 0;
    for (const item of TASKS) {
      const course = courseByCode.get(item.courseCode);
      if (!course) continue;

      const exists = await Task.exists({ title: item.title, course: course._id });
      if (!exists) {
        await Task.create({
          title: item.title,
          course: course._id,
          status: item.status,
          dueDate: item.dueDate ? new Date(item.dueDate) : undefined,
        });
        createdTasks += 1;
      }
    }

    console.log(
      `Seed complete: ${createdCourses} new course(s), ${createdTasks} new task(s).`
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
