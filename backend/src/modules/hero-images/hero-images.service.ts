import { Injectable } from '@nestjs/common';
import { HeroImagesRepository } from './hero-images.repository';
import { CreateHeroImageDto, UpdateHeroImageDto } from './dto/hero-image.dto';
import { HeroImage } from './entities/hero-image.entity';

@Injectable()
export class HeroImagesService {
  constructor(private readonly heroImagesRepository: HeroImagesRepository) {}

  private normalizeImageUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    const port = process.env.PORT || '3001';
    const publicBase = (process.env.PUBLIC_URL || process.env.API_BASE_URL || `http://localhost:${port}`).replace(
      /\/$/,
      '',
    );
    return url.replace(/^http:\/\/localhost:3001\b/, publicBase);
  }

  private withCacheBuster(url: string, version?: unknown): string {
    if (!url) return url;
    if (url.includes('?')) return url;
    if (!version) return url;
    const v =
      version instanceof Date
        ? version.getTime()
        : typeof version === 'string' || typeof version === 'number'
          ? String(version)
          : undefined;
    if (!v) return url;
    return `${url}?v=${encodeURIComponent(v)}`;
  }

  private normalizeOptionalImageUrl(url?: string | null): string | null | undefined {
    if (url === undefined) return undefined;
    if (!url?.trim()) return null;
    return this.normalizeImageUrl(url) || url;
  }

  async create(createHeroImageDto: CreateHeroImageDto): Promise<HeroImage> {
    const normalized: CreateHeroImageDto = {
      ...createHeroImageDto,
      imageUrl: this.normalizeImageUrl(createHeroImageDto.imageUrl) || createHeroImageDto.imageUrl,
      mobileImageUrl: this.normalizeOptionalImageUrl(createHeroImageDto.mobileImageUrl),
    };
    return this.heroImagesRepository.create(normalized);
  }

  async findAll(): Promise<HeroImage[]> {
    const rows = await this.heroImagesRepository.findAll();
    return rows.map((row) => ({
      ...row,
      imageUrl: this.withCacheBuster(
        this.normalizeImageUrl(row.imageUrl) || row.imageUrl,
        row.updatedAt,
      ),
      mobileImageUrl: row.mobileImageUrl
        ? this.withCacheBuster(
            this.normalizeImageUrl(row.mobileImageUrl) || row.mobileImageUrl,
            row.updatedAt,
          )
        : row.mobileImageUrl,
    }));
  }

  async findById(id: string): Promise<HeroImage | null> {
    const row = await this.heroImagesRepository.findById(id);
    if (!row) return null;
    return {
      ...row,
      imageUrl: this.withCacheBuster(
        this.normalizeImageUrl(row.imageUrl) || row.imageUrl,
        row.updatedAt,
      ),
      mobileImageUrl: row.mobileImageUrl
        ? this.withCacheBuster(
            this.normalizeImageUrl(row.mobileImageUrl) || row.mobileImageUrl,
            row.updatedAt,
          )
        : row.mobileImageUrl,
    };
  }

  async update(id: string, updateHeroImageDto: UpdateHeroImageDto): Promise<HeroImage | null> {
    const normalized: UpdateHeroImageDto = {
      ...updateHeroImageDto,
      ...(updateHeroImageDto.imageUrl
        ? { imageUrl: this.normalizeImageUrl(updateHeroImageDto.imageUrl) || updateHeroImageDto.imageUrl }
        : {}),
      ...(updateHeroImageDto.mobileImageUrl !== undefined
        ? { mobileImageUrl: this.normalizeOptionalImageUrl(updateHeroImageDto.mobileImageUrl) }
        : {}),
    };
    return this.heroImagesRepository.update(id, normalized);
  }

  async delete(id: string): Promise<HeroImage | null> {
    return this.heroImagesRepository.delete(id);
  }

  async getActive(): Promise<HeroImage[]> {
    const rows = await this.heroImagesRepository.findActive();
    return rows.map((row) => ({
      ...row,
      imageUrl: this.withCacheBuster(
        this.normalizeImageUrl(row.imageUrl) || row.imageUrl,
        row.updatedAt,
      ),
      mobileImageUrl: row.mobileImageUrl
        ? this.withCacheBuster(
            this.normalizeImageUrl(row.mobileImageUrl) || row.mobileImageUrl,
            row.updatedAt,
          )
        : row.mobileImageUrl,
    }));
  }
}
