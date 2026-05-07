import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HeroImage } from './entities/hero-image.entity';
import { CreateHeroImageDto, UpdateHeroImageDto } from './dto/hero-image.dto';

@Injectable()
export class HeroImagesRepository {
  constructor(@InjectRepository(HeroImage) private heroImagesRepo: Repository<HeroImage>) {}

  async create(createHeroImageDto: CreateHeroImageDto): Promise<HeroImage> {
    const heroImage = this.heroImagesRepo.create();
    Object.assign(heroImage, createHeroImageDto);
    return this.heroImagesRepo.save(heroImage);
  }

  async findAll(): Promise<HeroImage[]> {
    return this.heroImagesRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findActive(): Promise<HeroImage[]> {
    return this.heroImagesRepo.find({ where: { isActive: true }, order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<HeroImage | null> {
    return this.heroImagesRepo.findOne({ where: { id } });
  }

  async update(id: string, updateHeroImageDto: UpdateHeroImageDto): Promise<HeroImage | null> {
    const heroImage = await this.heroImagesRepo.findOne({ where: { id } });
    if (!heroImage) return null;
    Object.assign(heroImage, updateHeroImageDto);
    return this.heroImagesRepo.save(heroImage);
  }

  async delete(id: string): Promise<HeroImage | null> {
    const heroImage = await this.heroImagesRepo.findOne({ where: { id } });
    if (!heroImage) return null;
    await this.heroImagesRepo.delete({ id });
    return heroImage;
  }
}
