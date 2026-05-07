import { Controller, Post, UploadedFile, UploadedFiles, UseInterceptors, BadRequestException, Get, Param, Res } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from '@/common/services/file-upload.service';
import { Response } from 'express';

@Controller('api/upload')
export class UploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(@UploadedFile() file?: any) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    return this.fileUploadService.uploadFile(file);
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadMultiple(@UploadedFiles() files?: any[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }
    return this.fileUploadService.uploadMultiple(files);
  }

  @Get('images/:filename')
  async getImage(@Param('filename') filename: string, @Res() res: Response) {
    try {
      const { stream, contentType } = await this.fileUploadService.getFileStream(filename);
      res.set({
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000',
      });
      stream.pipe(res);
    } catch (error) {
      res.status(404).send('Image not found');
    }
  }
}
