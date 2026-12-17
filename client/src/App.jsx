import { Link, Route, Routes } from 'react-router-dom';

function PlaceholderPage({ title }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <p className="muted">Page implementation coming in the next commits.</p>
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
          <Route path="/" element={<PlaceholderPage title="All Tasks" />} />
          <Route path="/courses/:id" element={<PlaceholderPage title="Course Details" />} />
          <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
        </Routes>
      </main>
    </div>
  );
}
