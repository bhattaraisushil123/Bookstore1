
import { conflict, notFound, unauthorized } from '../utils/http-error.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { paginate, parsePagination, sortItems } from '../utils/query.js';

const SORTABLE_FIELDS = ['firstName', 'lastName', 'email', 'createdAt'];

export const ROLES = ['customer', 'admin'];

const withDefaults = (profile) => ({
  ...profile,
  phone: profile.phone ?? null,
  dateOfBirth: profile.dateOfBirth ?? null,
  address: profile.address ?? null,
  githubId: profile.githubId ?? null,
  avatar: profile.avatar ?? null,
});

export const toPublicUser = ({ passwordHash, ...user }) => user;

export class UsersService {
  constructor(
    usersRepository,
    { hash = hashPassword, verify = verifyPassword } = {}
  ) {
    this.users = usersRepository;
    this.hash = hash;
    this.verify = verify;
  }

  async list(query = {}) {
    let items = await this.users.findAll();

    if (typeof query.q === 'string' && query.q.trim()) {
      const needle = query.q.trim().toLowerCase();

      items = items.filter((u) =>
        `${u.firstName} ${u.lastName} ${u.email}`
          .toLowerCase()
          .includes(needle)
      );
    }

    if (typeof query.role === 'string') {
      items = items.filter((u) => u.role === query.role);
    }

    items = sortItems(items, query.sort ?? 'lastName', SORTABLE_FIELDS);

    const page = paginate(items, parsePagination(query));

    return {
      ...page,
      data: page.data.map(toPublicUser),
    };
  }

  async getById(id) {
    const user = await this.users.findById(id);

    if (!user) {
      throw notFound(`User ${id} does not exist`);
    }

    return toPublicUser(user);
  }

  async create(data, { role = 'customer' } = {}) {
    await this.#assertEmailAvailable(data.email);

    const { password, ...profile } = data;
    const passwordHash = await this.hash(password);

    const user = await this.users.create({
      ...withDefaults(profile),
      role,
      passwordHash,
    });

    return toPublicUser(user);
  }

  async update(id, changes) {
    await this.getById(id);

    if (changes.email) {
      await this.#assertEmailAvailable(changes.email, id);
    }

    return toPublicUser(
      await this.users.update(id, changes)
    );
  }

  async remove(id) {
    await this.getById(id);
    await this.users.delete(id);
  }

  async verifyCredentials(email, password) {
    const user = await this.users.findByEmail(email.toLowerCase());

    if (!user || !user.passwordHash) {
      throw unauthorized('Invalid email or password');
    }

    const valid = await this.verify(password, user.passwordHash);

    if (!valid) {
      throw unauthorized('Invalid email or password');
    }

    return toPublicUser(user);
  }

  async findOrCreateFromGithub(profile) {
    let user = await this.users.findByGithubId(profile.githubId);

    if (user) {
      return toPublicUser(user);
    }

    const email = profile.email.toLowerCase();

    user = await this.users.findByEmail(email);

    if (user) {
      user = await this.users.update(user.id, {
        githubId: profile.githubId,
        avatarUrl: profile.avatarUrl ?? user.avatarUrl ?? null,
      });

      return toPublicUser(user);
    }

    user = await this.users.create({
      ...withDefaults({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email,
        phone: null,
        dateOfBirth: null,
        address: null,
      }),
      githubId: profile.githubId,
      avatarUrl: profile.avatarUrl ?? null,
      role: 'customer',
      passwordHash: null,
    });

    return toPublicUser(user);
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await this.users.findById(userId);

    if (!user) {
      throw notFound(`User ${userId} does not exist`);
    }

    if (!user.passwordHash) {
      throw unauthorized('This account does not have a password');
    }

    const valid = await this.verify(
      currentPassword,
      user.passwordHash
    );

    if (!valid) {
      throw unauthorized('Current password is incorrect');
    }

    const passwordHash = await this.hash(newPassword);

    await this.users.update(userId, { passwordHash });
  }

  async changeRole(id, role) {
    await this.getById(id);

    if (!ROLES.includes(role)) {
      throw conflict('Invalid user role');
    }

    return toPublicUser(
      await this.users.update(id, { role })
    );
  }

  async setAvatar(id, avatar) {
    await this.getById(id);
    return toPublicUser(
      await this.users.update(id, { avatar })
    );
  }

  async #assertEmailAvailable(email, exceptId) {
    const existing = await this.users.findByEmail(email.toLowerCase());

    if (existing && existing.id !== exceptId) {
      throw conflict(`Email ${email} is already registered`);
    }
  }
}
