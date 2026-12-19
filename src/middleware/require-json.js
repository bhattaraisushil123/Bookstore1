
import { unsupportedMediaType } from '../utils/http-error.js';

const METHODS_REQUIRING_JSON = new Set(['POST', 'PUT', 'PATCH']);

export function requireJson(req, res, next) {
  if (!METHODS_REQUIRING_JSON.has(req.method)) {
    return next();
  }

  const contentLength = Number(req.get('content-length') ?? 0);
  const hasChunkedBody = Boolean(req.get('transfer-encoding'));

  // No body: allow requests such as POST /auth/refresh.
  if (contentLength === 0 && !hasChunkedBody) {
    return next();
  }

  if (!req.is(['application/json', 'multipart/form-data'])) {
    return next(
      unsupportedMediaType('Content-Type must be application/json')
    );
  }

  return next();
}
