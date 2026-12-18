import request from 'supertest';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  ADMIN,
  bearer,
  buildTestApp,
  loginAs,
  RAM,
  registerAs,
  SITA,
} from '../helpers.js';

const USERS = '/api/v1/users';

describe('Users API with RBAC + ABAC', () => {
  let app;
  let admin;
  let sita;
  let ram;

  beforeEach(async () => {
    ({ app } = await buildTestApp());

    admin = await loginAs(app, ADMIN);
    sita = await registerAs(app, SITA);
    ram = await registerAs(app, RAM);
  });

  it('returns 401 without a token', async () => {
    expect(
      (await request(app).get(USERS)).status
    ).toBe(401);

    expect(
      (
        await request(app).get(
          `${USERS}/${sita.user.id}`
        )
      ).status
    ).toBe(401);
  });

  describe('RBAC: admin-only routes', () => {
    it('admin can list users; customer cannot', async () => {
      const asAdmin = await request(app)
        .get(USERS)
        .set(bearer(admin.token));

      expect(asAdmin.status).toBe(200);
      expect(asAdmin.body.meta.total).toBe(3);

      const asCustomer = await request(app)
        .get(USERS)
        .set(bearer(sita.token));

      expect(asCustomer.status).toBe(403);

      expect(asCustomer.body.detail).toBe(
        'Requires role: admin'
      );
    });

    it('only admins can change user roles', async () => {
      const bySita = await request(app)
        .patch(`${USERS}/${sita.user.id}/role`)
        .set(bearer(sita.token))
        .send({ role: 'admin' });

      expect(bySita.status).toBe(403);

      const byAdmin = await request(app)
        .patch(`${USERS}/${sita.user.id}/role`)
        .set(bearer(admin.token))
        .send({ role: 'admin' });

      expect(byAdmin.status).toBe(200);
      expect(byAdmin.body.data.role).toBe('admin');
    });

    it('rejects an invalid role', async () => {
      const res = await request(app)
        .patch(`${USERS}/${sita.user.id}/role`)
        .set(bearer(admin.token))
        .send({ role: 'superuser' });

      expect(res.status).toBe(400);
    });
  });

  describe('ABAC: ownership rules', () => {
    it('customer can read and update their own profile', async () => {
      const url = `${USERS}/${sita.user.id}`;

      expect(
        (
          await request(app)
            .get(url)
            .set(bearer(sita.token))
        ).status
      ).toBe(200);

      const res = await request(app)
        .patch(url)
        .set(bearer(sita.token))
        .send({
          phone: '+977-9811111111',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.phone).toBe('+977-9811111111');
    });

    it('customer cannot read or update another profile', async () => {
      const url = `${USERS}/${ram.user.id}`;

      expect(
        (
          await request(app)
            .get(url)
            .set(bearer(sita.token))
        ).status
      ).toBe(403);

      expect(
        (
          await request(app)
            .patch(url)
            .set(bearer(sita.token))
            .send({
              phone: '+977-9811111111',
            })
        ).status
      ).toBe(403);
    });

    it('admin can read and update anyone', async () => {
      const url = `${USERS}/${ram.user.id}`;

      expect(
        (
          await request(app)
            .get(url)
            .set(bearer(admin.token))
        ).status
      ).toBe(200);

      expect(
        (
          await request(app)
            .patch(url)
            .set(bearer(admin.token))
            .send({
              lastName: 'Thapa Magar',
            })
        ).status
      ).toBe(200);
    });

    it('customers cannot delete; admins cannot delete themselves', async () => {
      expect(
        (
          await request(app)
            .delete(`${USERS}/${sita.user.id}`)
            .set(bearer(sita.token))
        ).status
      ).toBe(403);

      expect(
        (
          await request(app)
            .delete(`${USERS}/${admin.user.id}`)
            .set(bearer(admin.token))
        ).status
      ).toBe(403);

      expect(
        (
          await request(app)
            .delete(`${USERS}/${sita.user.id}`)
            .set(bearer(admin.token))
        ).status
      ).toBe(204);
    });
  });

  it('checks authentication before validating the ID', async () => {
    expect(
      (await request(app).get(`${USERS}/123`)).status
    ).toBe(401);

    expect(
      (
        await request(app)
          .get(`${USERS}/123`)
          .set(bearer(admin.token))
      ).status
    ).toBe(400);
  });
});