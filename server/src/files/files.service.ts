import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';

function normalizeUploadRelativePath(dbPath: string): string {
  return dbPath
    .replace(/\\/g, '/')
    .trim()
    .replace(/^\.\//, '')
    .replace(/^uploads\//i, '');
}

@Injectable()
export class FilesService {
  private readonly uploadsRoot = path.join(process.cwd(), 'uploads');

  async getFileByPath(dbPath: string): Promise<string | null> {
    if (!dbPath?.trim()) {
      return null;
    }

    const relativePath = normalizeUploadRelativePath(dbPath);
    const resolvedPath = path.resolve(this.uploadsRoot, relativePath);

    // Ensure it stays inside uploads/
    const uploadsRootResolved = path.resolve(this.uploadsRoot);
    if (
      !resolvedPath.startsWith(uploadsRootResolved + path.sep) &&
      resolvedPath !== uploadsRootResolved
    ) {
      return null;
    }

    try {
      await fs.access(resolvedPath);
      return resolvedPath;
    } catch {
      return null;
    }
  }
}
