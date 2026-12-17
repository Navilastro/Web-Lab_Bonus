import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function CoursePanel({
  courses,
  loading,
  onCreateCourse,
  onDeleteCourse,
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const created = await onCreateCourse({ name, code });
      if (created) {
        setName('');
        setCode('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <h2>Courses</h2>

      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Course name (e.g. Web Programming)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
          required
        />
        <input
          type="text"
          placeholder="Code (e.g. WEB101)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          disabled={submitting}
          required
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Course'}
        </button>
      </form>

      {loading ? (
        <p className="muted">Loading courses...</p>
      ) : courses.length === 0 ? (
        <p className="muted">No courses yet. Add one above to create tasks.</p>
      ) : (
        <ul className="course-list">
          {courses.map((course) => (
            <li key={course.id} className="course-item">
              <Link to={`/courses/${course.id}`} className="course-link">
                <span className="course-code">{course.code}</span>
                <span>{course.name}</span>
              </Link>
              <button
                type="button"
                className="btn-danger"
                onClick={() => onDeleteCourse(course.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
