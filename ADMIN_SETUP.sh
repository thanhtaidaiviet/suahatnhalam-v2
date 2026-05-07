#!/bin/bash

# Admin Dashboard Quick Start Script
# This script helps you quickly get started with the admin dashboard

set -e

echo "🚀 Admin Dashboard Quick Start"
echo "================================"
echo ""

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: Please run this script from the frontend directory"
  echo "   cd frontend && bash ../ADMIN_SETUP.sh"
  exit 1
fi

echo "📦 Installing dependencies (if needed)..."
npm install 2>/dev/null || true

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Make sure your .env.local has Cloudflare credentials:"
echo "   - CLOUDFLARE_API_TOKEN"
echo "   - CLOUDFLARE_ACCOUNT_ID"
echo "   - CLOUDFLARE_R2_BUCKET"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Open your browser:"
echo "   http://localhost:3000/admin/login"
echo ""
echo "4. Login with:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📚 Documentation:"
echo "   - Admin Dashboard: ADMIN_DASHBOARD_README.md"
echo "   - API Integration: FRONTEND_API_INTEGRATION.md"
echo ""
echo "🎉 You're all set! Happy admin-ing!"
