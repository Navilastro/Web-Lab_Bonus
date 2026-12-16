import HttpError from './HttpError.js';

function mapError(err) {
  if (err instanceof HttpError) {
    return {
      status: err.status,
      message: err.message,
      details: err.details,
    };
  }

  if (err?.name === 'ValidationError') {
    const details = Object.entries(err.errors || {}).map(([field, item]) => ({
      field,
      message: item.message,
    }));
    return { status: 400, message: 'Validation failed', details };
  }

  if (err?.name === 'CastError') {
    return { status: 400, message: 'Invalid id' };
  }

  if (err?.code === 11000) {
    return { status: 409, message: 'Duplicate value' };
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return { status: 400, message: 'Invalid JSON' };
  }

  return null;
}

export default function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const mapped = mapError(err);
  if (!mapped) {
    console.error(err);
    return res.status(500).json({
      error: { status: 500, message: 'Internal server error' },
    });
  }

  const payload = {
    status: mapped.status,
    message: mapped.message,
  };
  if (mapped.details !== undefined) {
    payload.details = mapped.details;
  }

  return res.status(mapped.status).json({ error: payload });
}
