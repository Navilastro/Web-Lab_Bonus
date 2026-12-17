import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteCourse, getCourse } from '../api/courses.js';
import { createTask, deleteTask, getTasks, updateTask } from '../api/tasks.js';
import ErrorBanner from '../components/ErrorBanner.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

const PAGE_LIMIT = 10;

export default function CoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);

  const [tasksPage, setTasksPage] = useState({
    items: [],
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
  });
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);

  const loadCourse = useCallback(async () => {
    setLoadingCourse(true);
    try {
      const data = await getCourse(id);
      setCourse(data);
    } catch (err) {
      setCourse(null);
      setError(err);
    } finally {
      setLoadingCourse(false);
    }
  }, [id]);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const data = await getTasks({
        course: id,
        status: statusFilter || undefined,
        page,
        limit: PAGE_LIMIT,
      });
      setTasksPage(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingTasks(false);
    }
  }, [id, statusFilter, page]);

  useEffect(() => {
    setPage(1);
    setStatusFilter('');
    setError(null);
    loadCourse();
  }, [loadCourse]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreateTask(payload) {
    setError(null);
    try {
      const created = await createTask(payload);
      if (page !== 1) {
        setPage(1);
      } else {
        await loadTasks();
      }
      return created;
    } catch (err) {
      setError(err);
      return null;
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setError(null);
    try {
      const updated = await updateTask(taskId, { status: nextStatus });
      setTasksPage((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === taskId ? updated : item)),
      }));
      if (statusFilter && updated.status !== statusFilter) {
        await loadTasks();
      }
    } catch (err) {
      setError(err);
    }
  }

  async function handleDeleteTask(taskId) {
    setError(null);
    try {
      await deleteTask(taskId);
      if (tasksPage.items.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadTasks();
      }
    } catch (err) {
      setError(err);
    }
  }

  async function handleDeleteCourse() {
    setError(null);
    try {
      await deleteCourse(id);
      navigate('/');
    } catch (err) {
      setError(err);
    }
  }

  const totalPages = Math.max(1, Math.ceil(tasksPage.total / tasksPage.limit));

  return (
    <>
      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      <section className="panel">
        <p>
          <Link to="/">← Back to all tasks</Link>
        </p>

        {loadingCourse ? (
          <p className="muted">Loading course...</p>
        ) : !course ? (
          <p className="muted">Course could not be loaded.</p>
        ) : (
          <div className="course-item">
            <div>
              <span className="course-code">{course.code}</span>{' '}
              <strong>{course.name}</strong>
            </div>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDeleteCourse}
            >
              Delete Course
            </button>
          </div>
        )}
      </section>

      {course && (
        <section className="panel">
          <h2>Tasks for {course.code}</h2>

          <TaskForm fixedCourseId={id} onCreateTask={handleCreateTask} />

          <div className="filters-bar">
            <label>
              Status:{' '}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All</option>
                <option value="todo">todo</option>
                <option value="doing">doing</option>
                <option value="done">done</option>
              </select>
            </label>
          </div>

          <TaskList
            tasks={tasksPage.items}
            loading={loadingTasks}
            showCourse={false}
            onStatusChange={handleStatusChange}
            onDeleteTask={handleDeleteTask}
          />

          <div className="pagination">
            <button
              type="button"
              disabled={page <= 1 || loadingTasks}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              Previous
            </button>
            <span className="muted">
              Page {page} of {totalPages} ({tasksPage.total} total)
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loadingTasks}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </section>
      )}
    </>
  );
}
