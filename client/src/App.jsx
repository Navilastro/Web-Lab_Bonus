import { Link, Route, Routes } from 'react-router-dom';
import CoursePage from './pages/CoursePage.jsx';
import TasksPage from './pages/TasksPage.jsx';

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
          <Route path="/courses/:id" element={<CoursePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}
