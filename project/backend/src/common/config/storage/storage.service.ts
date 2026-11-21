import { BadRequestException, Injectable } from '@nestjs/common';
import path from 'path';
import { Exception } from 'src/common/messages/messages.response';
import { EnvConfigService } from '../env/env-config.service';
import { promises } from 'fs';
import { randomUUID } from 'crypto';

@Injectable()
export class StorageService {
  constructor(private envConfig: EnvConfigService) {}
  // upload media
  //store as folder like <year> <month>

  async uploadMedia(
    file: Express.Multer.File,
    folderName?: string,
    createdAt?: Date,
  ): Promise<string> {
    try {
      if (!file) throw new BadRequestException(Exception.FILE_MISSING);
      if (!file.buffer)
        throw new BadRequestException(Exception.FILE_BUFFER_MISSING);

      const folder =
        (folderName ?? 'general').replace(/[^a-zA-Z0-9_-]/g, '') || 'general';

      //if createdAt is null, create new Date by system timestamp
      if (!createdAt) createdAt = new Date();
      const year = createdAt.getFullYear();
      const month = String(createdAt.getMonth() + 1).padStart(2, '0');

      //storing as path: /uploads/2026/11
      const relativeDir = path.join(folder, String(year), month);
      const absoluteDir = path.join(this.envConfig.uploadDir, relativeDir);

      await promises.mkdir(absoluteDir, { recursive: true });

      const fileName = randomUUID.toString();
      const absulutePath = path.join(absoluteDir, fileName);

      await promises.writeFile(absulutePath, file.buffer);

      const relativePath = path.posix.join(
        this.envConfig.uploadUrlPrefix,
        folder,
        String(year),
        month,
        fileName,
      );
      return `${this.envConfig.publicBaseUrl}${relativePath}`;
    } catch (err) {
      console.log('storage service failed:', err);
      throw err;
    }
  }

  //when delete, the input will get the url of media => split and take the relative/absolute path in storage
  async deleteMedia(url: string): Promise<boolean> {
    try {
      if (!url) throw new BadRequestException(Exception.URL_MISSING);

      const uploadDir = path.resolve(this.envConfig.uploadDir);
      const prefix = this.envConfig.uploadUrlPrefix.replace(/\/$/, '');

      let pathname = url;
      if (/^https?:\/\//i.test(url)) {
        try {
          pathname = new URL(url).pathname;
        } catch {
          pathname = url;
        }
      }

      const withoutPrefix = pathname.startsWith(prefix)
        ? pathname.slice(prefix.length)
        : pathname;

      const cleanRelative = withoutPrefix.replace(/^\/+/, '');
      const targetPath = path.resolve(uploadDir, cleanRelative);

      const isInside =
        targetPath === uploadDir || targetPath.startsWith(uploadDir + path.sep);

      if (!isInside) {
        throw new BadRequestException(Exception.BAD_REQUEST);
      }

      await promises.unlink(targetPath);

      return true;
    } catch (err) {
      console.log('storage service failed: ', err);
      throw err;
    }
  }
}
