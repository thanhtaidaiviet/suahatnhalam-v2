/**
 * Image Optimization Service
 *
 * Utilities for image optimization, resizing, and format conversion
 *
 * Installation:
 * npm install sharp
 *
 * Features:
 * - Resize images
 * - Convert formats (JPEG, WebP, AVIF)
 * - Optimize quality
 * - Generate thumbnails
 * - Extract metadata
 */

import sharp from 'sharp';

interface ImageDimensions {
  width?: number;
  height?: number;
}

interface OptimizedImage {
  buffer: Buffer;
  format: string;
  width: number;
  height: number;
  size: number;
}

interface ThumbnailOptions {
  sizes: number[];
  format?: 'webp' | 'jpeg' | 'png';
  quality?: number;
}

export class ImageOptimizationService {
  /**
   * Optimize single image
   * Converts to WebP format with specified quality
   */
  async optimizeImage(
    buffer: Buffer,
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      format?: 'webp' | 'jpeg' | 'png' | 'avif';
    } = {}
  ): Promise<OptimizedImage> {
    const {
      maxWidth = 1920,
      maxHeight = 1920,
      quality = 80,
      format = 'webp',
    } = options;

    let pipeline = sharp(buffer).rotate(); // Auto-rotate based on EXIF

    // Resize if needed (maintains aspect ratio)
    pipeline = pipeline.resize(maxWidth, maxHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    });

    // Convert format with optimization
    let optimizedBuffer: Buffer;
    let outputFormat: string;

    switch (format) {
      case 'jpeg':
        optimizedBuffer = await pipeline
          .jpeg({ quality, progressive: true })
          .toBuffer();
        outputFormat = 'jpeg';
        break;
      case 'png':
        optimizedBuffer = await pipeline.png({ quality }).toBuffer();
        outputFormat = 'png';
        break;
      case 'avif':
        optimizedBuffer = await pipeline
          .avif({ quality, effort: 6 })
          .toBuffer();
        outputFormat = 'avif';
        break;
      case 'webp':
      default:
        optimizedBuffer = await pipeline
          .webp({ quality, effort: 6 })
          .toBuffer();
        outputFormat = 'webp';
    }

    // Get final dimensions
    const metadata = await sharp(optimizedBuffer).metadata();

    return {
      buffer: optimizedBuffer,
      format: outputFormat,
      width: metadata.width || 0,
      height: metadata.height || 0,
      size: optimizedBuffer.length,
    };
  }

  /**
   * Generate thumbnails of different sizes
   */
  async generateThumbnails(
    buffer: Buffer,
    options: ThumbnailOptions = { sizes: [200, 400, 800] }
  ): Promise<Array<OptimizedImage>> {
    const { sizes, format = 'webp', quality = 80 } = options;

    const thumbnails = await Promise.all(
      sizes.map((size) =>
        this.optimizeImage(buffer, {
          maxWidth: size,
          maxHeight: size,
          quality,
          format: format as any,
        })
      )
    );

    return thumbnails;
  }

  /**
   * Create responsive image sources
   * Generates multiple sizes for srcSet
   */
  async generateResponsiveSources(
    buffer: Buffer,
    options: {
      sizes?: number[];
      quality?: number;
    } = {}
  ): Promise<Map<number, Buffer>> {
    const { sizes = [640, 1024, 1920], quality = 80 } = options;
    const sources = new Map<number, Buffer>();

    for (const size of sizes) {
      const optimized = await this.optimizeImage(buffer, {
        maxWidth: size,
        maxHeight: size,
        quality,
        format: 'webp',
      });
      sources.set(size, optimized.buffer);
    }

    return sources;
  }

  /**
   * Extract image metadata
   */
  async getImageMetadata(buffer: Buffer) {
    try {
      const metadata = await sharp(buffer).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        space: metadata.space,
        hasAlpha: metadata.hasAlpha,
        isProgressive: metadata.isProgressive,
        pages: metadata.pages,
        density: metadata.density,
        hasProfile: metadata.hasProfile,
        exif: metadata.exif,
      };
    } catch (error) {
      console.error('Error extracting metadata:', error);
      return null;
    }
  }

  /**
   * Validate image file
   */
  async validateImage(buffer: Buffer): Promise<boolean> {
    try {
      const metadata = await sharp(buffer).metadata();
      // Check if image is valid and has dimensions
      return !!(metadata.width && metadata.height);
    } catch {
      return false;
    }
  }

  /**
   * Create thumbnail with text overlay (for product cards)
   */
  async createProductThumbnail(
    buffer: Buffer,
    size: number = 200
  ): Promise<Buffer> {
    return await sharp(buffer)
      .resize(size, size, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: 80 })
      .toBuffer();
  }

  /**
   * Create product image with watermark (optional)
   */
  async addWatermark(
    imageBuffer: Buffer,
    watermarkBuffer: Buffer,
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' = 'bottom-right'
  ): Promise<Buffer> {
    const positionMap = {
      'bottom-right': { gravity: 'southeast' },
      'bottom-left': { gravity: 'southwest' },
      'top-right': { gravity: 'northeast' },
      'top-left': { gravity: 'northwest' },
    };

    return await sharp(imageBuffer)
      .composite([
        {
          input: watermarkBuffer,
          gravity: positionMap[position].gravity as any,
        },
      ])
      .toBuffer();
  }

  /**
   * Compress image with minimal quality loss
   */
  async compressImage(
    buffer: Buffer,
    targetSize: number = 500 * 1024 // 500KB default
  ): Promise<Buffer> {
    let quality = 85;
    let compressed = await this.optimizeImage(buffer, { quality }).then(
      (img) => img.buffer
    );

    // Iteratively reduce quality until target size is met
    while (compressed.length > targetSize && quality > 20) {
      quality -= 5;
      compressed = await this.optimizeImage(buffer, { quality }).then(
        (img) => img.buffer
      );
    }

    return compressed;
  }
}

export const imageOptimizationService = new ImageOptimizationService();
export default ImageOptimizationService;
