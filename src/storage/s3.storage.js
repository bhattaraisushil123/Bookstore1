import { badRequest, notFound } from '../utils/http-error.js';

export class S3Storage {
  constructor({ region, bucket, endpoint, publicUrl, accessKeyId, secretAccessKey }) {
    this.region = region;
    this.bucket = bucket;
    this.endpoint = endpoint;
    this.publicUrl = publicUrl;
    this.accessKeyId = accessKeyId;
    this.secretAccessKey = secretAccessKey;
  }

  async put() {
    throw badRequest('S3 storage upload is not configured');
  }

  async get() {
    throw notFound('Stored file does not exist');
  }

  async delete() {}

  urlFor(key) {
    if (this.publicUrl) return `${this.publicUrl.replace(/\/$/, '')}/${key}`;
    if (this.endpoint) return `${this.endpoint.replace(/\/$/, '')}/${this.bucket}/${key}`;
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }

  async createPresignedUpload() {
    throw notFound('S3 direct uploads are not configured');
  }
}
