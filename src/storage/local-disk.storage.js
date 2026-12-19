import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { badRequest, notFound } from '../utils/http-error.js';

const SAFE_KEY = /^[\w-]+(\/[\w.-]+)*$/;

export class LocalDiskStorage {
  constructor({ dir, publicBaseUrl }) {
    this.root = path.resolve(dir);
    this.publicBaseUrl = publicBaseUrl;
  }

  #pathFor(key) {
    const full = path.resolve(this.root, key);
    if (!SAFE_KEY.test(key) || key.includes('..') || !full.startsWith(this.root + path.sep)) {
      throw badRequest('Invalid storage key');
    }
    return full;
  }

  async put(key, buffer) {
    const file = this.#pathFor(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, buffer);
    return this.urlFor(key);
  }

  async delete(key) {
    await rm(this.#pathFor(key), { force: true });
  }

  urlFor(key) {
    return `${this.publicBaseUrl}/uploads/${key}`;
  }

  async createPresignedUpload() {
    throw notFound('Direct uploads require STORAGE_DRIVER=s3');
  }
}
