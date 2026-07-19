import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ImageKit from 'imagekit';

@Injectable()
export class UploadsService {
  private readonly kit: ImageKit | null;
  private readonly folder: string;
  private readonly publicKey: string;

  constructor(private readonly config: ConfigService) {
    const publicKey = this.config.get<string>('imagekit.publicKey') ?? '';
    const privateKey = this.config.get<string>('imagekit.privateKey') ?? '';
    const urlEndpoint = this.config.get<string>('imagekit.urlEndpoint') ?? '';
    this.folder = this.config.get<string>('imagekit.folder') ?? 'rush-zone';
    this.publicKey = publicKey;

    if (publicKey && privateKey) {
      this.kit = new ImageKit({
        publicKey,
        privateKey,
        // urlEndpoint optional for auth; use placeholder if missing
        urlEndpoint: urlEndpoint || 'https://ik.imagekit.io/rushzone',
      });
    } else {
      this.kit = null;
    }
  }

  get isConfigured() {
    return !!this.kit;
  }

  /** Client-side ImageKit upload auth (public key safe to expose) */
  getClientAuth() {
    if (!this.kit) {
      throw new ServiceUnavailableException('ImageKit is not configured');
    }
    const auth = this.kit.getAuthenticationParameters();
    return {
      ...auth,
      publicKey: this.publicKey,
      folder: `/${this.folder}`,
    };
  }

  async uploadBuffer(
    buffer: Buffer,
    fileName: string,
    mimeType?: string,
  ) {
    if (!this.kit) {
      throw new ServiceUnavailableException('ImageKit is not configured');
    }
    if (!buffer?.length) {
      throw new BadRequestException('Empty file');
    }

    const result = await this.kit.upload({
      file: buffer,
      fileName,
      folder: `/${this.folder}`,
      useUniqueFileName: true,
      ...(mimeType ? { tags: [mimeType] } : {}),
    });

    return {
      url: result.url,
      fileId: result.fileId,
      name: result.name,
      thumbnailUrl: result.thumbnailUrl,
      width: result.width,
      height: result.height,
    };
  }
}
