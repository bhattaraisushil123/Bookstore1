export function can(user, action, resource) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (action === 'users:read' || action === 'users:update' || action === 'users:delete') {
    return resource?.id === user.id;
  }
  return false;
}
