// The one place where errors become JSON responses.
import { ApiError } from '../utils/ApiError.js';

const UNIQUE_VIOLATION = '23505'; // PostgreSQL error code

export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Express knows this is an error handler because it has four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message, fields: error.fields });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request body is too large' });
  }
  if (error.code === UNIQUE_VIOLATION) {
    return res.status(409).json({ error: 'This record already exists' });
  }

  // Details go to the server log only; the user must not see internals.
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server' });
}
