/**
 * R2 Upload Service
 *
 * Handles image uploads to Cloudflare R2 with optimization
 *
 * Installation:
 * npm install @aws-sdk/client-s3
 *
 * Environment variables (.env):
 * CLOUDFLARE_ACCOUNT_ID=your_account_id
 * CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key
 * CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_key
 * CLOUDFLARE_R2_BUCKET_NAME=ecommerce-images
 * CLOUDFLARE_CDN_URL=https://cdn.yourdomain.com
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import * as crypto from 'crypto';
import type { PutObjectCommandInput } from '@aws-sdk/client-s3';

interface UploadOptions {
  folder?: string; // e.g., 'products', 'hero'
  public?: boolean;
  metadata?: Record<string, string>;
  contentType?: string;
}

interface UploadResult {
  key: string;
  url: string;
  cdnUrl: string;
  size: number;
  contentType: string;
  uploadedAt: string;
}

export class R2UploadService {
  private s3Client: S3Client;
  private bucketName: string;
  private cdnUrl: string;

  constructor() {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
    this.bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || 'ecommerce-images';
    this.cdnUrl = process.env.CLOUDFLARE_CDN_URL || '';

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error('Missing Cloudflare R2 credentials in environment variables');
    }

    this.s3Client = new S3Client({
      region: 'auto',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    });
  }

  /**
   * Upload a single file to R2
   */
  async uploadFile(
    buffer: Buffer,
    originalFileName: string,
    options: UploadOptions = {}
  ): Promise<UploadResult> {
    const {
      folder = 'uploads',
      metadata = {},
      contentType = 'image/jpeg',
    } = options;

    // Generate unique filename
    const ext = originalFileName.split('.').pop();
    const uniqueId = crypto.randomUUID();
    const fileName = `${uniqueId}.${ext}`;
    const key = `${folder}/${fileName}`;

    const params: PutObjectCommandInput = {
      Bucket: this.bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      Metadata: {
        'original-filename': originalFileName,
        'upload-date': new Date().toISOString(),
        ...metadata,
      },
      // Cache settings
      CacheControl: 'public, max-age=31536000, immutable', // 1 year for versioned assets
    };

    try {
      const command = new PutObjectCommand(params);
      await this.s3Client.send(command);

      const size = buffer.length;
      const r2Url = `https://${this.bucketName}.r2.cloudflarestorage.com/${key}`;
      const cdnUrl = this.cdnUrl ? `${this.cdnUrl}/${key}` : r2Url;

      return {
        key,
        url: r2Url,
        cdnUrl,
        size,
        contentType,
        uploadedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('R2 upload error:', error);
      throw new Error(`Failed to upload to R2: ${error}`);
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultiple(
    files: Array<{ buffer: Buffer; originalName: string }>,
    folder: string = 'uploads'
  ): Promise<UploadResult[]> {
    const results = await Promise.all(
      files.map((file) =>
        this.uploadFile(file.buffer, file.originalName, { folder })
      )
    );
    return results;
  }

  /**
   * Delete a file from R2
   */
  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });
      await this.s3Client.send(command);
    } catch (error) {
      console.error('R2 delete error:', error);
      throw new Error(`Failed to delete from R2: ${error}`);
    }
  }

  /**
   * List files in folder
   */
  async listFiles(folder: string, maxKeys: number = 100) {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: folder,
        MaxKeys: maxKeys,
      });
      const response = await this.s3Client.send(command);
      return response.Contents || [];
    } catch (error) {
      console.error('R2 list error:', error);
      throw new Error(`Failed to list R2 files: ${error}`);
    }
  }

  /**
   * Get CDN URL for a key
   */
  getCdnUrl(key: string): string {
    if (!this.cdnUrl) {
      return `https://${this.bucketName}.r2.cloudflarestorage.com/${key}`;
    }
    return `${this.cdnUrl}/${key}`;
  }

  /**
   * Get optimized CDN URL with parameters
   */
  getOptimizedCdnUrl(
    key: string,
    options: {
      quality?: number;
      format?: 'webp' | 'avif' | 'jpg' | 'png';
      width?: number;
    } = {}
  ): string {
    const { quality = 80, format = 'auto', width } = options;
    const baseUrl = this.getCdnUrl(key);
    const params = new URLSearchParams({
      q: quality.toString(),
      f: format,
      ...(width && { w: width.toString() }),
    });

    return `${baseUrl}?${params.toString()}`;
  }
}

export const r2UploadService = new R2UploadService();
export default R2UploadService;
