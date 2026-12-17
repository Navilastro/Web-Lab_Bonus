import { useCallback, useEffect, useState } from 'react';
import { createCourse, deleteCourse, getCourses } from '../api/courses.js';
import { createTask, deleteTask, getTasks, updateTask } from '../api/tasks.js';
import CoursePanel from '../components/CoursePanel.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

const PAGE_LIMIT = 5;

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  const [tasksPage, setTasksPage] = useState({
    items: [],
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
  });
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);

  const loadCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const data = await getCourses();
      setCourses(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const data = await getTasks({
        status: statusFilter || undefined,
        course: courseFilter || undefined,
        page,
        limit: PAGE_LIMIT,
      });
      setTasksPage(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingTasks(false);
    }
  }, [statusFilter, courseFilter, page]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreateCourse(payload) {
    setError(null);
    try {
      const created = await createCourse(payload);
      setCourses((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err);
      return null;
    }
  }

  async function handleDeleteCourse(courseId) {
    setError(null);
    try {
      await deleteCourse(courseId);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      if (courseFilter === courseId) {
        setCourseFilter('');
        setPage(1);
      }
    } catch (err) {
      setError(err);
    }
  }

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

  const totalPages = Math.max(1, Math.ceil(tasksPage.total / tasksPage.limit));

  return (
    <>
      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      <CoursePanel
        courses={courses}
        loading={loadingCourses}
        onCreateCourse={handleCreateCourse}
        onDeleteCourse={handleDeleteCourse}
      />

      <section className="panel">
        <h2>Tasks</h2>

        <TaskForm courses={courses} onCreateTask={handleCreateTask} />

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

          <label>
            Course:{' '}
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <TaskList
          tasks={tasksPage.items}
          loading={loadingTasks}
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
    </>
  );
}
