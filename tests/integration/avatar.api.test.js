import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '../../src/app.js';
import { buildTestApp, bearer, registerAs, RAM, SITA } from '../helpers.js';
import { MemoryStorage } from '../fakes/memory.storage.js';
import { makeImage } from '../fakes/images.js';

describe('Avatar API', () => {
  it('uploads an avatar for the current user', async () => {
    const { app, container } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const image = await makeImage({ width: 1200, height: 800, format: 'jpeg' });

    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token))
      .attach('avatar', image, { filename: 'avatar.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(200);
    expect(res.body.data.avatar.thumb).toContain('thumb.webp');
    expect(container.storage.files.size).toBe(3);
  });

  it('returns 401 when uploading without a token', async () => {
    const { app, admin } = await buildTestApp();
    const res = await request(app).post(`/api/v1/users/${admin.id}/avatar`);
    expect(res.status).toBe(401);
  });

  it('rejects a customer uploading another user avatar', async () => {
    const { app } = await buildTestApp();
    const sita = await registerAs(app, SITA);
    const ram = await registerAs(app, RAM);
    const image = await makeImage({ format: 'jpeg' });

    const res = await request(app)
      .post(`/api/v1/users/${ram.user.id}/avatar`)
      .set(bearer(sita.token))
      .attach('avatar', image, { filename: 'avatar.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(403);
  });

  it('removes the current user avatar', async () => {
    const storage = new MemoryStorage();
    const { app } = await buildTestApp({ storage });
    const sita = await registerAs(app, SITA);
    await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token))
      .attach('avatar', await makeImage({ format: 'jpeg' }), {
        filename: 'avatar.jpg',
        contentType: 'image/jpeg',
      });

    const res = await request(app)
      .delete(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token));

    expect(res.status).toBe(200);
    expect(res.body.data.avatar).toBeNull();
    expect(storage.files.size).toBe(0);
  });

  it('removing a missing avatar succeeds', async () => {
    const { app } = await buildTestApp();
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .delete(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token));
    expect(res.status).toBe(200);
  });

  it('creates a presigned direct-upload response', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar/presign`)
      .set(bearer(sita.token))
      .send({ contentType: 'image/png', size: 12345 });

    expect(res.status).toBe(201);
    expect(res.body.data.method).toBe('PUT');
    expect(res.body.data.key).toMatch(/^incoming\//);
  });

  it('rejects unsupported direct-upload content types', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar/presign`)
      .set(bearer(sita.token))
      .send({ contentType: 'text/plain', size: 100 });
    expect(res.status).toBe(415);
  });

  it('rejects direct uploads over the configured size', async () => {
    const { app } = await buildTestApp({
      storage: new MemoryStorage(),
      uploads: { maxBytes: 100 },
    });
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar/presign`)
      .set(bearer(sita.token))
      .send({ contentType: 'image/png', size: 101 });
    expect(res.status).toBe(413);
  });

  it('completes an owned direct upload', async () => {
    const storage = new MemoryStorage();
    const { app } = await buildTestApp({ storage });
    const sita = await registerAs(app, SITA);
    const key = `incoming/${sita.user.id}/test.png`;
    storage.files.set(key, {
      buffer: await makeImage({ format: 'png' }),
      contentType: 'image/png',
    });

    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar/complete`)
      .set(bearer(sita.token))
      .send({ key });

    expect(res.status).toBe(200);
    expect(res.body.data.avatar.medium).toBeDefined();
    expect(storage.files.has(key)).toBe(false);
  });

  it('refuses to complete another user direct-upload key', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const ram = await registerAs(app, RAM);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar/complete`)
      .set(bearer(sita.token))
      .send({ key: `incoming/${ram.user.id}/test.png` });
    expect(res.status).toBe(403);
  });

  it('rejects invalid image bytes', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token))
      .attach('avatar', Buffer.from('not an image'), {
        filename: 'avatar.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(400);
  });

  it('rejects SVG avatars', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token))
      .attach('avatar', svg, { filename: 'avatar.svg', contentType: 'image/svg+xml' });
    expect(res.status).toBe(415);
  });

  it('requires the avatar multipart field', async () => {
    const { app } = await buildTestApp({ storage: new MemoryStorage() });
    const sita = await registerAs(app, SITA);
    const res = await request(app)
      .post(`/api/v1/users/${sita.user.id}/avatar`)
      .set(bearer(sita.token))
      .field('other', 'value');
    expect(res.status).toBe(400);
  });

  it('serves locally stored avatars and rejects dotfiles', async () => {
    const { app } = await buildTestApp({
      uploads: { localDir: 'uploads', publicBaseUrl: 'http://localhost:3000' },
    });
    const res = await request(app).get('/uploads/.env');
    expect(res.status).toBe(404);
  });
});
