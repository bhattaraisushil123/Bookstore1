import { unauthorized } from '../utils/http-error.js';

export function createAuthenticate(tokenService) {
  return function authenticate(req, res, next) {
    const header = req.get('authorization');
    if (!header?.startsWith('Bearer ')) {
      return next(unauthorized('Missing bearer token'));
    }

    try {
      req.user = tokenService.verifyAccessToken(header.slice(7));
      next();
    } catch (err) {
      next(err);
    }
  };
}
