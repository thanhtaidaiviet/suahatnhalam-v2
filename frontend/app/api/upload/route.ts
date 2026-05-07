import { NextRequest, NextResponse } from 'next/server';

/**
 * Upload endpoint for Cloudflare R2
 * Supports both Cloudflare API Token and S3-compatible access
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const bucketName = process.env.CLOUDFLARE_R2_BUCKET;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL;

    if (!accountId || !bucketName || !apiToken) {
      return NextResponse.json(
        {
          error: 'Missing required environment variables',
          missing: [
            !accountId && 'CLOUDFLARE_ACCOUNT_ID',
            !bucketName && 'CLOUDFLARE_R2_BUCKET',
            !apiToken && 'CLOUDFLARE_API_TOKEN',
          ].filter(Boolean),
        },
        { status: 500 }
      );
    }

    const buffer = await file.arrayBuffer();
    const filename = generateFilename(file);

    // Use Cloudflare API endpoint (most reliable with Bearer token)
    const apiUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${filename}`;

    console.log('Uploading to:', apiUrl);

    const uploadResponse = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
      body: buffer,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('R2 Upload Error:', {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
        body: errorText.substring(0, 300),
      });

      return NextResponse.json(
        {
          error: 'Failed to upload to Cloudflare R2',
          status: uploadResponse.status,
          details: errorText.substring(0, 200),
        },
        { status: 500 }
      );
    }

    // Build CDN URL
    const fileUrl = cdnUrl
      ? `${cdnUrl}/${filename}`
      : `https://${bucketName}.r2.cloudflarestorage.com/${filename}`;

    console.log('Upload successful:', fileUrl);

    return NextResponse.json(
      {
        success: true,
        url: fileUrl,
        filename,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      {
        error: 'Failed to upload file',
        details:
          error instanceof Error ?
            error.message
          : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Generate a unique filename for the upload
 */
function generateFilename(file: File): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const ext = file.name.substring(file.name.lastIndexOf('.'));
  const name = file.name
    .substring(
      0,
      file.name.lastIndexOf(ext === '' ? '' : ext)
    )
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .substring(0, 50);

  return `${timestamp}_${random}_${name}${ext}`;
}
