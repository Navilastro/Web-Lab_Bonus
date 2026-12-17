import { Link, Route, Routes } from 'react-router-dom';
import TasksPage from './pages/TasksPage.jsx';

function CoursePlaceholder() {
  return (
    <section className="panel">
      <h2>Course Details</h2>
      <p className="muted">Course page coming in the next commit.</p>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section className="panel">
      <h2>Page Not Found</h2>
      <p>
        <Link to="/">Return to Tasks</Link>
      </p>
    </section>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <Link to="/" className="brand">
          Study Tracker
        </Link>
        <nav className="nav-links">
          <Link to="/">Tasks</Link>
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/courses/:id" element={<CoursePlaceholder />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}
