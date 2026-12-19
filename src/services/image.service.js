import sharp from 'sharp';
import { badRequest, HttpError } from '../utils/http-error.js';

const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'avif']);
const MAX_PIXELS = 40_000_000;

export const AVATAR_VARIANTS = [
  { name: 'thumb', size: 64 },
  { name: 'small', size: 256 },
  { name: 'medium', size: 512 },
];

export class ImageService {
  async inspect(buffer) {
    let meta;
    try {
      meta = await sharp(buffer, { limitInputPixels: MAX_PIXELS }).metadata();
    } catch {
      throw badRequest('The uploaded file is not a valid image');
    }
    if (!ALLOWED_FORMATS.has(meta.format)) {
      throw new HttpError(
        415,
        'Unsupported Media Type',
        `Image format "${meta.format}" is not allowed`
      );
    }
    if (meta.width * meta.height > MAX_PIXELS) {
      throw badRequest('Image dimensions are too large');
    }
    return meta;
  }

  async createAvatarVariants(buffer) {
    await this.inspect(buffer);
    return Promise.all(
      AVATAR_VARIANTS.map(async ({ name, size }) => ({
        name,
        size,
        contentType: 'image/webp',
        buffer: await sharp(buffer, { limitInputPixels: MAX_PIXELS })
          .rotate()
          .resize(size, size, { fit: 'cover', position: 'attention' })
          .webp({ quality: 80 })
          .toBuffer(),
      }))
    );
  }
}
