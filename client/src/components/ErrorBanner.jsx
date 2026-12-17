export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;

  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-header">
        <strong>{error.message}</strong>
        {onDismiss && (
          <button type="button" className="btn-link" onClick={onDismiss}>
            Dismiss
          </button>
        )}
      </div>
      {Array.isArray(error.details) && error.details.length > 0 && (
        <ul className="error-details">
          {error.details.map((item, idx) => (
            <li key={`${item.field}-${idx}`}>
              {item.field}: {item.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
