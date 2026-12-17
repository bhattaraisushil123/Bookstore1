
const env = process.env;

export const config = {
  env: env.NODE_ENV ?? 'development',
  nodeEnv: env.NODE_ENV ?? 'development',
  isTest: env.NODE_ENV === 'test',

  port: Number(env.PORT ?? 3000),
  host: env.HOST ?? '127.0.0.1',
  bodyLimit: env.BODY_LIMIT ?? '100kb',

  admin: {
    firstName: env.ADMIN_FIRST_NAME ?? 'Admin',
    lastName: env.ADMIN_LAST_NAME ?? 'User',
    email: env.ADMIN_EMAIL ?? 'admin@example.com',
    password: env.ADMIN_PASSWORD ?? 'Admin12345',
  },
};
