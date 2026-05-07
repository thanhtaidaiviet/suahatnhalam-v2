import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HeroImage } from './entities/hero-image.entity';
import { HeroImagesController } from './hero-images.controller';
import { HeroImagesService } from './hero-images.service';
import { HeroImagesRepository } from './hero-images.repository';
import { UploadModule } from '@/api/upload/upload.module';

@Module({
  imports: [TypeOrmModule.forFeature([HeroImage]), UploadModule],
  controllers: [HeroImagesController],
  providers: [HeroImagesService, HeroImagesRepository],
  exports: [HeroImagesService],
})
export class HeroImagesModule {}
