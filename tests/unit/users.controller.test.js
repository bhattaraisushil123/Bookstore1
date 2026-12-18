
import { beforeEach, describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { UsersController } from '../../src/controllers/users.controller.js';

// Simple fake function to record calls
function createSpy(implementation = () => {}) {
  const calls = [];

  const fn = (...args) => {
    calls.push(args);
    return implementation(...args);
  };

  fn.calls = calls;
  fn.setImplementation = (newImplementation) => {
    implementation = newImplementation;
  };

  return fn;
}

// Fake Express response
function fakeRes() {
  const res = {};

  res.status = createSpy(() => res);
  res.location = createSpy(() => res);
  res.json = createSpy(() => res);
  res.end = createSpy(() => res);

  return res;
}

describe('UsersController', () => {
  let service;
  let controller;

  beforeEach(() => {
    service = {
      list: createSpy(),
      getById: createSpy(),
      create: createSpy(),
      update: createSpy(),
      remove: createSpy(),
    };

    controller = new UsersController(service);
  });

  it('create → 201 + Location + the created user', async () => {
    service.create.setImplementation(async () => ({
      id: 'u1',
      firstName: 'Sita'
    }));

    const req = {
      body: { firstName: 'Sita' },
      baseUrl: '/api/v1/users'
    };

    const res = fakeRes();

    await controller.create(req, res);

    assert.deepEqual(service.create.calls[0], [
      { firstName: 'Sita' }
    ]);

    assert.deepEqual(res.status.calls[0], [201]);

    assert.deepEqual(res.location.calls[0], [
      '/api/v1/users/u1'
    ]);

    assert.deepEqual(res.json.calls[0], [
      { data: { id: 'u1', firstName: 'Sita' } }
    ]);
  });

  it('getById passes the route param to the service', async () => {
    service.getById.setImplementation(async () => ({
      id: 'u1'
    }));

    const res = fakeRes();

    await controller.getById(
      { params: { id: 'u1' } },
      res
    );

    assert.deepEqual(service.getById.calls[0], ['u1']);

    assert.deepEqual(res.json.calls[0], [
      { data: { id: 'u1' } }
    ]);
  });

  it('remove → 204 with no body', async () => {
    const res = fakeRes();

    await controller.remove(
      { params: { id: 'u1' } },
      res
    );

    assert.deepEqual(service.remove.calls[0], ['u1']);

    assert.deepEqual(res.status.calls[0], [204]);

    assert.equal(res.end.calls.length, 1);
  });

  it('lets service errors propagate', async () => {
    service.getById.setImplementation(async () => {
      throw Object.assign(new Error('nope'), { status: 404 });
    });

    await assert.rejects(
      controller.getById(
        { params: { id: 'x' } },
        fakeRes()
      ),
      { status: 404 }
    );
  });

  it('works even when a method is passed around as a plain function', async () => {
    service.list.setImplementation(async () => ({
      data: [],
      meta: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 1
      }
    }));

    const { list } = controller;

    const res = fakeRes();

    await list(
      { query: {}, originalUrl: '/api/v1/users' },
      res
    );

    assert.equal(res.json.calls.length, 1);
  });
});
