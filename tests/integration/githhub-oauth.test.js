import request from 'supertest';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { buildTestApp } from '../helpers.js';

function fakeGithubFetch({
  id = 4242,
  login = 'sita-dev',
  name = 'Sita Gurung',
  email = 'sita@example.com',
  verified = true,
} = {}) {
  return vi.fn(async (url, options) => {
    const json = (body, status = 200) => ({
      ok: status < 400,
      status,
      json: async () => body,
    });

    if (
      url ===
      'https://github.com/login/oauth/access_token'
    ) {
      const body = JSON.parse(options.body);

      if (
        body.code !== 'good-code' ||
        !body.code_verifier
      ) {
        return json({
          error: 'bad_verification_code',
        });
      }

      return json({
        access_token: 'gho_fake',
        token_type: 'bearer',
      });
    }

    if (url === 'https://api.github.com/user') {
      return json({ id, login, name });
    }

    if (url === 'https://api.github.com/user/emails') {
      return json([
        {
          email,
          primary: true,
          verified,
        },
      ]);
    }

    throw new Error(`Unexpected URL ${url}`);
  });
}

const GITHUB = {
  clientId: 'test-client-id',
  clientSecret: 'test-client-secret',
  callbackUrl:
    'http://localhost:3000/api/v1/auth/github/callback',
};

async function startLogin(agent) {
  const res = await agent.get('/api/v1/auth/github');

  return {
    res,
    url: new URL(res.headers.location),
  };
}

describe('Login with GitHub', () => {
  let app;
  let container;
  let fetch;

  beforeEach(async () => {
    fetch = fakeGithubFetch();

    ({ app, container } = await buildTestApp({
      github: GITHUB,
      fetch,
    }));
  });

  it('redirects to GitHub with state and PKCE challenge', async () => {
    const { res, url } = await startLogin(
      request.agent(app)
    );

    expect(res.status).toBe(302);

    expect(
      url.origin + url.pathname
    ).toBe(
      'https://github.com/login/oauth/authorize'
    );

    expect(
      url.searchParams.get('client_id')
    ).toBe('test-client-id');

    expect(
      url.searchParams.get('state')
    ).toMatch(/^[\w-]{20,}$/);

    expect(
      url.searchParams.get('code_challenge_method')
    ).toBe('S256');

    expect(
      url.searchParams.get('code_challenge')
    ).toMatch(/^[\w-]{43}$/);

    expect(res.headers.location).not.toContain(
      'test-client-secret'
    );

    const cookie = res.headers['set-cookie'][0];

    expect(cookie).toMatch(/^oauth_github=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });

  it('creates a user after a valid GitHub callback', async () => {
    const agent = request.agent(app);

    const { url } = await startLogin(agent);

    const state = url.searchParams.get('state');

    const res = await agent.get(
      `/api/v1/auth/github/callback?code=good-code&state=${state}`
    );

    expect(res.status).toBe(200);

    expect(res.body.data.user).toMatchObject({
      email: 'sita@example.com',
      firstName: 'Sita',
      lastName: 'Gurung',
      githubId: '4242',
      role: 'customer',
    });

    expect(
      res.body.data.accessToken
    ).toEqual(expect.any(String));

    expect(
      res.headers['set-cookie'].some(
        (c) => c.startsWith('refresh_token=')
      )
    ).toBe(true);

    const tokenCall = fetch.mock.calls.find(
      ([u]) => u.includes('access_token')
    );

    expect(
      JSON.parse(tokenCall[1].body).code_verifier
    ).toEqual(expect.any(String));
  });

  it('rejects an incorrect state', async () => {
    const agent = request.agent(app);

    await startLogin(agent);

    const res = await agent.get(
      '/api/v1/auth/github/callback?code=good-code&state=attacker-state'
    );

    expect(res.status).toBe(401);

    expect(res.body.detail).toBe('Invalid OAuth state');
  });

  it('rejects a missing state cookie', async () => {
    const res = await request(app).get(
      '/api/v1/auth/github/callback?code=good-code&state=anything'
    );

    expect(res.status).toBe(401);
  });

  it('rejects a bad GitHub authorization code', async () => {
    const agent = request.agent(app);

    const { url } = await startLogin(agent);

    const state = url.searchParams.get('state');

    const res = await agent.get(
      `/api/v1/auth/github/callback?code=bad-code&state=${state}`
    );

    expect(res.status).toBe(401);

    expect(res.body.detail).toMatch(
      /GitHub login failed/
    );
  });

  it('links an existing account using its verified email', async () => {
    const existing = await container.usersService.create({
      firstName: 'Sita',
      lastName: 'G',
      email: 'sita@example.com',
      password: 'Secret123',
    });

    const agent = request.agent(app);

    const { url } = await startLogin(agent);

    const state = url.searchParams.get('state');

    const res = await agent.get(
      `/api/v1/auth/github/callback?code=good-code&state=${state}`
    );

    expect(res.body.data.user.id).toBe(existing.id);

    expect(
      res.body.data.user.githubId
    ).toBe('4242');
  });

  it('refuses accounts without a verified email', async () => {
    ({ app } = await buildTestApp({
      github: GITHUB,
      fetch: fakeGithubFetch({
        verified: false,
      }),
    }));

    const agent = request.agent(app);

    const { url } = await startLogin(agent);

    const state = url.searchParams.get('state');

    const res = await agent.get(
      `/api/v1/auth/github/callback?code=good-code&state=${state}`
    );

    expect(res.status).toBe(401);
  });

  it('OAuth-only users cannot log in with a password', async () => {
    const agent = request.agent(app);

    const { url } = await startLogin(agent);

    const state = url.searchParams.get('state');

    await agent.get(
      `/api/v1/auth/github/callback?code=good-code&state=${state}`
    );

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'sita@example.com',
        password: 'anything1',
      });

    expect(res.status).toBe(401);
  });

  it('returns 404 when GitHub login is not configured', async () => {
    ({ app } = await buildTestApp({
      github: {
        clientId: '',
        clientSecret: '',
      },
    }));

    const res = await request(app).get(
      '/api/v1/auth/github'
    );

    expect(res.status).toBe(404);
  });
});