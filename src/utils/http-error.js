
export class HttpError extends Error {
  constructor(status, title, detail) {
    super(detail);
    this.name = 'HttpError';
    this.status = status;
    this.title = title;
    this.detail = detail;
  }
}

export const badRequest = (detail = 'Bad request') =>
  new HttpError(400, 'Bad Request', detail);

export const unauthorized = (detail = 'Authentication required') =>
  new HttpError(401, 'Unauthorized', detail);

export const forbidden = (detail = 'You are not allowed to perform this action') =>
  new HttpError(403, 'Forbidden', detail);

export const notFound = (detail = 'Resource not found') =>
  new HttpError(404, 'Not Found', detail);

export const conflict = (detail = 'Resource already exists') =>
  new HttpError(409, 'Conflict', detail);

export const unsupportedMediaType = (detail = 'Unsupported media type') =>
  new HttpError(415, 'Unsupported Media Type', detail);
