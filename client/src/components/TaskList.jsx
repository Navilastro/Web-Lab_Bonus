import { Link } from 'react-router-dom';

function formatDueDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export default function TaskList({
  tasks,
  loading,
  showCourse = true,
  onStatusChange,
  onDeleteTask,
}) {
  if (loading) {
    return <p className="muted">Loading tasks...</p>;
  }

  if (tasks.length === 0) {
    return <p className="muted">No tasks match the current filter.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => {
        const due = formatDueDate(task.dueDate);
        return (
          <li key={task.id} className="task-item">
            <div className="task-main">
              <div className="task-title">{task.title}</div>
              <div className="task-meta">
                {showCourse && task.course && (
                  <Link to={`/courses/${task.course.id}`} className="badge">
                    {task.course.code}
                  </Link>
                )}
                {due && <span className="muted">Due: {due}</span>}
              </div>
            </div>

            <div className="task-actions">
              <select
                aria-label={`Status for ${task.title}`}
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value)}
              >
                <option value="todo">todo</option>
                <option value="doing">doing</option>
                <option value="done">done</option>
              </select>
              <button
                type="button"
                className="btn-danger"
                onClick={() => onDeleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
