import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic'; // Prevent Next.js from caching this route

const DATA_DIR = path.join(process.cwd(), 'data');
const BANNER_FILE = path.join(DATA_DIR, 'banner.json');

const DEFAULT_BANNER = {
  cdnUrl: '',
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BANNER_FILE)) {
    fs.writeFileSync(BANNER_FILE, JSON.stringify(DEFAULT_BANNER, null, 2));
  }
}

export async function GET() {
  try {
    ensureDataFile();
    const data = fs.readFileSync(BANNER_FILE, 'utf-8');
    const display = JSON.parse(data);
    return NextResponse.json(display);
  } catch (error) {
    return NextResponse.json(DEFAULT_BANNER);
  }
}

export async function PUT(request: NextRequest) {
  try {
    ensureDataFile();
    const body = await request.json();
    
    // Just save the specific expected fields
    const updated = {
      cdnUrl: body.cdnUrl || '',
      updatedAt: new Date().toISOString()
    };
    
    fs.writeFileSync(BANNER_FILE, JSON.stringify(updated, null, 2));
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating banner:', error);
    return NextResponse.json(
      { error: 'Failed to update banner content' },
      { status: 500 }
    );
  }
}
