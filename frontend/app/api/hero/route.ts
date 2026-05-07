import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const HERO_FILE = path.join(DATA_DIR, 'hero.json');

// Default hero content
const DEFAULT_HERO = {
  title: 'Welcome to Our Store',
  subtitle: 'Discover amazing products',
  backgroundImage: '',
  cta: 'Shop Now',
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(HERO_FILE)) {
    fs.writeFileSync(HERO_FILE, JSON.stringify(DEFAULT_HERO, null, 2));
  }
}

// Get hero content
export async function GET() {
  try {
    ensureDataFile();
    const data = fs.readFileSync(HERO_FILE, 'utf-8');
    const hero = JSON.parse(data);
    return NextResponse.json(hero);
  } catch (error) {
    console.error('Error reading hero:', error);
    return NextResponse.json(DEFAULT_HERO);
  }
}

// Update hero content
export async function PUT(request: NextRequest) {
  try {
    ensureDataFile();
    const body = await request.json();
    
    const data = fs.readFileSync(HERO_FILE, 'utf-8');
    const hero = JSON.parse(data);
    
    const updated = {
      ...hero,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    fs.writeFileSync(HERO_FILE, JSON.stringify(updated, null, 2));
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating hero:', error);
    return NextResponse.json(
      { error: 'Failed to update hero content' },
      { status: 500 }
    );
  }
}
