import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto, UpdateProductDto, FilterProductsDto } from './dto/product.dto';

@Injectable()
export class ProductsRepository {
  constructor(@InjectRepository(Product) private productsRepo: Repository<Product>) {}

  private isLikelyBrokenText(value: string): boolean {
    const text = value.trim();
    if (!text) return false;

    // Common mojibake/replacement patterns seen in previously imported Vietnamese text.
    return (
      text.includes('�') ||
      text.includes('???') ||
      /(?:Ã.|á»|Ä.|Æ.)/.test(text)
    );
  }

  private isUuid(value: string): boolean {
    // Accept only RFC4122 v1-v5 UUIDs (TypeORM will pass through to Postgres uuid type)
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private normalizeImages(input: unknown, fallbackAlt?: string): Array<{ url: string; alt?: string }> {
    const out: Array<{ url: string; alt?: string }> = [];
    const normalizedFallbackAlt = typeof fallbackAlt === 'string' ? fallbackAlt.trim() : '';

    const walk = (v: unknown) => {
      if (Array.isArray(v)) {
        for (const item of v) walk(item);
        return;
      }

      if (typeof v === 'string') {
        const url = v.trim();
        if (url) out.push({ url });
        return;
      }

      if (v && typeof v === 'object') {
        const maybeUrl = (v as any).url ?? (v as any).cdnUrl ?? (v as any).src;
        const maybeAlt = (v as any).alt;
        if (typeof maybeUrl === 'string' && maybeUrl.trim()) {
          const normalizedAlt =
            typeof maybeAlt === 'string' && maybeAlt.trim() && !this.isLikelyBrokenText(maybeAlt)
              ? maybeAlt.trim()
              : normalizedFallbackAlt || undefined;

          out.push({
            url: maybeUrl.trim(),
            ...(normalizedAlt ? { alt: normalizedAlt } : {}),
          });
        }
      }
    };

    walk(input);
    return out;
  }

  private normalizeProductMediaShape(product: any) {
    // Normalize `images` first
    product.images = this.normalizeImages(product.images, product?.name);

    // Backward compatibility:
    // - some older payloads used a single `image` string field
    // - some UI code still expects `image` to exist
    const legacyImage = typeof product.image === 'string' ? product.image.trim() : '';
    if (product.images.length === 0 && legacyImage) {
      product.images = [{ url: legacyImage, ...(product?.name ? { alt: product.name } : {}) }];
    }

    // More backward compatibility:
    // Some older Mongo payloads stored image fields inside `attributes`
    // (or used other naming conventions).
    if (product.images.length === 0 && product?.attributes && typeof product.attributes === 'object') {
      const attrs = product.attributes as Record<string, unknown>;
      const candidates = [
        attrs.image,
        attrs.imageUrl,
        attrs.thumbnail,
        attrs.thumbnailUrl,
        attrs.mainImage,
        attrs.coverImage,
        attrs.coverImageUrl,
      ];
      const normalizedFromAttrs = this.normalizeImages(candidates, product?.name);
      if (normalizedFromAttrs.length > 0) {
        product.images = normalizedFromAttrs;
      }
    }

    // Always expose `image` as first image url when available.
    // Prefer omitting the field over returning an empty string.
    const resolved = product.images[0]?.url || legacyImage;
    if (resolved) product.image = resolved;
    else delete product.image;
    return product;
  }

  private generateSlug(text: string): string {
    return text
      .toString()
      .normalize('NFD') // remove diacritics
      .replace(/[\u0300-\u036f]/g, '') // remove diacritics
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-') // replace spaces with -
      .replace(/[^\w-]+/g, '') // remove all non-word chars
      .replace(/--+/g, '-'); // replace multiple - with single -
  }

  async create(createDto: CreateProductDto): Promise<Product> {
    const slug = this.generateSlug(createDto.name) + '-' + Date.now().toString().slice(-4);
    const product = this.productsRepo.create();
    const images = this.normalizeImages((createDto as any).images, createDto.name);
    Object.assign(product, createDto, { slug, images });
    return this.productsRepo.save(product);
  }

  async findById(idOrSlug: string): Promise<Product> {
    const product = this.isUuid(idOrSlug)
      ? (await this.productsRepo.findOne({ where: { id: idOrSlug, isActive: true } })) ??
        (await this.productsRepo.findOne({ where: { slug: idOrSlug, isActive: true } }))
      : await this.productsRepo.findOne({ where: { slug: idOrSlug, isActive: true } });

    if (!product) throw new NotFoundException('Product not found');
    this.normalizeProductMediaShape(product as any);
    return product;
  }

  async findBySku(sku: string): Promise<Product | null> {
    return this.productsRepo.findOne({ where: { sku } });
  }

  async findAll(filters: FilterProductsDto = {}) {
    const { skip = 0, limit = 20, categoryId, minPrice, maxPrice, sortBy } = filters;

    const qb = this.productsRepo
      .createQueryBuilder('p')
      .where('p.isActive = true')
      .skip(skip)
      .take(limit);

    if (categoryId) qb.andWhere('p.categoryId = :categoryId', { categoryId });
    if (minPrice != null) qb.andWhere('p.price >= :minPrice', { minPrice });
    if (maxPrice != null) qb.andWhere('p.price <= :maxPrice', { maxPrice });

    if (sortBy === 'price_low') qb.orderBy('p.price', 'ASC');
    else if (sortBy === 'price_high') qb.orderBy('p.price', 'DESC');
    else if (sortBy === 'rating') qb.orderBy('p.rating', 'DESC');
    else qb.orderBy('p.createdAt', 'DESC');

    const [data, total] = await qb.getManyAndCount();
    for (const p of data as any[]) this.normalizeProductMediaShape(p);
    return { data, total, skip, limit };
  }

  async search(query: string, skip = 0, limit = 20) {
    const q = `%${query}%`;
    const qb = this.productsRepo
      .createQueryBuilder('p')
      .where('p.isActive = true')
      .andWhere('(p.name ILIKE :q OR p.description ILIKE :q)', { q })
      .orderBy('p.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    for (const p of data as any[]) this.normalizeProductMediaShape(p);
    return { data, total, skip, limit };
  }

  async update(id: string, updateDto: UpdateProductDto): Promise<Product> {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    const patch: any = { ...updateDto };
    if ('images' in patch) {
      patch.images = this.normalizeImages(patch.images, patch.name ?? product.name);
    }
    Object.assign(product, patch);
    return this.productsRepo.save(product);
  }

  async delete(id: string): Promise<void> {
    const result = await this.productsRepo.delete({ id });
    if (!result.affected) throw new NotFoundException('Product not found');
  }

  async reduceStock(id: string, quantity: number): Promise<Product> {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    if (product.stock < quantity) throw new BadRequestException('Insufficient stock');

    product.stock = product.stock - quantity;
    return this.productsRepo.save(product);
  }

  async findByCategory(categoryId: string, skip = 0, limit = 20) {
    const qb = this.productsRepo
      .createQueryBuilder('p')
      .where('p.isActive = true')
      .andWhere('p.categoryId = :categoryId', { categoryId })
      .orderBy('p.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    for (const p of data as any[]) this.normalizeProductMediaShape(p);
    return { data, total, skip, limit };
  }
}
