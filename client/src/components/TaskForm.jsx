import { useState } from 'react';

export default function TaskForm({
  courses = [],
  fixedCourseId = '',
  onCreateTask,
}) {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedCourse = fixedCourseId || course || (courses[0]?.id ?? '');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title,
        course: selectedCourse,
        status,
        ...(dueDate ? { dueDate } : {}),
      };
      const created = await onCreateTask(payload);
      if (created) {
        setTitle('');
        setStatus('todo');
        setDueDate('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const disabledNoCourse = !fixedCourseId && courses.length === 0;

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="New task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={submitting}
        required
      />

      {!fixedCourseId && (
        <select
          aria-label="Course"
          value={selectedCourse}
          onChange={(e) => setCourse(e.target.value)}
          disabled={submitting || disabledNoCourse}
        >
          {courses.length === 0 ? (
            <option value="">Create a course first</option>
          ) : (
            courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))
          )}
        </select>
      )}

      <select
        aria-label="Status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        disabled={submitting}
      >
        <option value="todo">todo</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>

      <input
        type="date"
        aria-label="Due date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        disabled={submitting}
      />

      <button type="submit" disabled={submitting || disabledNoCourse}>
        {submitting ? 'Creating...' : 'Add Task'}
      </button>
    </form>
  );
}
