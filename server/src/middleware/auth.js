// Protects routes: the request must carry "Authorization: Bearer <token>".
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in');

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.userId = Number(payload.sub);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again');
  }
  next();
}
