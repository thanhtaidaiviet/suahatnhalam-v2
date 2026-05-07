import { NextRequest, NextResponse } from 'next/server';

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

    // Validations (redundant with client side but good for security)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPG, PNG, WEBP are allowed.' },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 5MB.' },
        { status: 400 }
      );
    }

    // Forward the formData to the backend upload endpoint
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    
    const backendResponse = await fetch(`${backendUrl}/api/upload/single`, {
      method: 'POST',
      body: formData,
    });

    if (!backendResponse.ok) {
        throw new Error('Failed to upload image via backend');
    }

    const data = await backendResponse.json();
    
    // Extract cdnUrl from the backend answer
    return NextResponse.json({
        cdnUrl: data.url || data.cdnUrl
    });
  } catch (error) {
    console.error('Upload banner error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}
