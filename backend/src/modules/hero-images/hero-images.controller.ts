import { Controller, Get, Post, Body, Param, Put, Delete, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { HeroImagesService } from './hero-images.service';
import { CreateHeroImageDto, UpdateHeroImageDto } from './dto/hero-image.dto';
import { FileUploadService } from '@/common/services/file-upload.service';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

@Controller('api/hero-images')
export class HeroImagesController {
  constructor(
    private readonly heroImagesService: HeroImagesService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  @Post()
  create(@Body() createHeroImageDto: CreateHeroImageDto) {
    return this.heroImagesService.create(createHeroImageDto);
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
          cb(new Error(`File type ${file.mimetype} is not allowed`), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async uploadWithFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    try {
      const uploadData: any = await this.fileUploadService.uploadFile(file as any);
      const imageUrl =
        uploadData?.cdnUrl || uploadData?.url || uploadData?.data?.cdnUrl;

      // Create hero image with CDN URL
      const createDto: CreateHeroImageDto = {
        title: body.title,
        titleColor: body.titleColor,
        imageUrl,
        mobileImageUrl: body.mobileImageUrl,
        description: body.description,
        descriptionColor: body.descriptionColor,
        isActive: body.isActive === 'true' || body.isActive === true,
      };

      return this.heroImagesService.create(createDto);
    } catch (error) {
      throw new Error(`File upload failed: ${error}`);
    }
  }

  @Get()
  findAll() {
    return this.heroImagesService.findAll();
  }

  @Get('active')
  getActive() {
    return this.heroImagesService.getActive();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.heroImagesService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateHeroImageDto: UpdateHeroImageDto) {
    return this.heroImagesService.update(id, updateHeroImageDto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.heroImagesService.delete(id);
  }
}
