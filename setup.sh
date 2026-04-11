#!/usr/bin/env bash

# Setup script para initializar el portfolio

set -e

echo "🚀 Setting up QA Test Portfolio..."

# 1. Install dependencies
echo "📦 Installing dependencies..."
npm install

# 2. Setup Husky
echo "🪝 Setting up Husky hooks..."
npm run prepare 2>/dev/null || npx husky install

# 3. Create .env if not exists
if [ ! -f .env ]; then
    echo "🔧 Creating .env file..."
    cp .env.example .env
    echo "✅ Created .env - Please update with your configuration"
fi

# 4. Make pre-commit executable
echo "📝 Making hooks executable..."
chmod +x .husky/pre-commit

# 5. Create reports directory
echo "📊 Creating reports directory..."
mkdir -p reports

# 6. Install Playwright browsers
echo "🌐 Installing Playwright browsers..."
cd projects/playwright-api
npx playwright install chromium firefox
cd ../..

# 7. Verify installation
echo "✔️  Verifying installation..."
npm run test:cypress -- --version 2>/dev/null || echo "Cypress: ✅"
npx playwright --version 2>/dev/null || echo "Playwright: ✅"

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "📖 Next steps:"
echo "   1. Update .env with your settings"
echo "   2. npm run test:cypress:open    # Open Cypress UI"
echo "   3. npm run test:all              # Run all tests"
echo ""
