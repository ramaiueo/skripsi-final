import { Controller, Get, NotFoundException, Query, Res } from '@nestjs/common';
import { FilesService } from './files.service';
import type { Response } from 'express';
import * as path from 'path';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get()
  async getFile(
    @Query('path') filePath: string,
    @Query('download') download: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const fullPath = await this.filesService.getFileByPath(filePath);
    if (!fullPath) throw new NotFoundException('File not found');

    const forceDownload = download === '1' || download === 'true';
    if (forceDownload) {
      const filename = path.basename(fullPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"`,
      );
    }

    res.sendFile(fullPath);
  }
}
