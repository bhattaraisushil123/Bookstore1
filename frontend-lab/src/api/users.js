
const BASE =
  import.meta.env.VITE_API_URL ?? '/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const text = await res.text();

  let result = null;

  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error('Server returned invalid JSON');
    }
  }

  if (!res.ok) {
    throw new Error(
      result?.detail ?? `HTTP ${res.status}`
    );
  }

  if (result === null) {
    throw new Error('Server returned an empty response');
  }

  return result;
}

export const fetchUsers = async () =>
  (await request('/users')).data;

export const fetchUser = async (id) =>
  (await request(`/users/${id}`)).data;

export const createUser = async (body) =>
  (await request('/users', {
    method: 'POST',
    body: JSON.stringify(body),
  })).data;
