import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import * as crypto from 'crypto';
import sharp from 'sharp';

@Injectable()
export class FileUploadService {
  private s3Client: S3Client;

  constructor() {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId =
      process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
      process.env.CLOUDFLARE_ACCESS_KEY_ID;
    const secretAccessKey =
      process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
      process.env.CLOUDFLARE_SECRET_ACCESS_KEY;

    if (!accountId || !accessKeyId || !secretAccessKey) {
      console.warn('Cloudflare R2 credentials not found in environment');
    }

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKeyId || '',
        secretAccessKey: secretAccessKey || '',
      },
    });
  }

  /**
   * Generate unique filename
   */
  private generateFilename(
    originalName: string,
    format: string
  ): string {
    const ext =
      format || originalName.split('.').pop() || 'jpg';
    return `${Date.now()}_${crypto.randomUUID()}.${ext}`;
  }

  /**
   * Upload single file to Cloudflare R2
   */
  async uploadFile(file: any): Promise<{
    filename: string;
    cdnUrl: string;
    url: string;
  }> {
    if (!file || !file.buffer) {
      throw new Error('Invalid file provided');
    }

    try {
      // Optimize image with Sharp (convert to WebP for smaller size)
      let optimizedBuffer = file.buffer;
      let format = 'jpg';

      // Check if it's an image
      if (file.mimetype.startsWith('image/')) {
        try {
          const metadata = await sharp(
            file.buffer
          ).metadata();
          if (
            metadata.hasAlpha ||
            file.mimetype === 'image/png'
          ) {
            // Keep PNG as PNG if has transparency
            format = 'png';
            optimizedBuffer = await sharp(file.buffer)
              .png({ quality: 80 })
              .toBuffer();
          } else {
            // Convert to WebP for better compression
            format = 'webp';
            optimizedBuffer = await sharp(file.buffer)
              .webp({ quality: 80 })
              .toBuffer();
          }
        } catch (err) {
          console.log(
            'Could not optimize image, uploading original:',
            err
          );
          format =
            file.originalname.split('.').pop() || 'jpg';
        }
      }

      // Generate filename
      const filename = this.generateFilename(
        file.originalname,
        format
      );

      // Get bucket name
      const bucket =
        process.env.CLOUDFLARE_R2_BUCKET_NAME ||
        process.env.CLOUDFLARE_R2_BUCKET ||
        'ecommerce-images';

      console.log('R2 Config:', {
        bucket,
        accountId: process.env.CLOUDFLARE_ACCOUNT_ID?.substring(0, 10) + '...',
        hasAccessKey: !!process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      });
      console.log('Uploading to bucket:', bucket);
      console.log('Filename:', filename);

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: filename,
        Body: optimizedBuffer,
        ContentType: `image/${format}`,
      });

      await this.s3Client.send(command);

      // Generate CDN URL
      const cdnType =
        process.env.CDN_TYPE ||
        process.env.NEXT_PUBLIC_CDN_TYPE ||
        'local';

      const port = process.env.PORT || '3001';
      const publicBase =
        (process.env.PUBLIC_URL || process.env.API_BASE_URL || `http://localhost:${port}`)
          .replace(/\/$/, '');

      // If you don't have a public R2 domain (r2.dev / custom domain),
      // return a stable API proxy URL that streams from R2.
      const proxyBase = `${publicBase}/api/upload/images`;

      const r2PublicBase = (
        process.env.CLOUDFLARE_CDN_URL ||
        process.env.CDN_URL ||
        process.env.NEXT_PUBLIC_CDN_URL ||
        ''
      ).replace(/\/$/, '');

      const cdnBase =
        cdnType === 'proxy' ? proxyBase :
        cdnType === 'r2'
          ? (r2PublicBase || proxyBase)
          : proxyBase;

      const cdnUrl = `${cdnBase}/${filename}`;

      console.log('✅ Upload successful:', cdnUrl);

      return {
        filename,
        cdnUrl,
        url: cdnUrl, // For backward compatibility
      };
    } catch (error) {
      console.error('❌ File upload error:', error);
      throw new Error(
        `Failed to upload file: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Upload multiple files to Cloudflare R2
   */
  async uploadMultiple(files: any[]): Promise<
    { filename: string; cdnUrl: string; url: string }[]
  > {
    return Promise.all(
      files.map((file) => this.uploadFile(file))
    );
  }

  async getFileStream(filename: string): Promise<{ stream: any; contentType: string }> {
    const bucket =
      process.env.CLOUDFLARE_R2_BUCKET_NAME ||
      process.env.CLOUDFLARE_R2_BUCKET ||
      'ecommerce-images';

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: filename,
    });

    try {
      const response = await this.s3Client.send(command);
      return {
        stream: response.Body,
        contentType: response.ContentType || 'image/jpeg',
      };
    } catch (error) {
      throw new Error(`File not found: ${filename}`);
    }
  }
}
