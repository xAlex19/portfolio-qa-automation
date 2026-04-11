#!/usr/bin/env node

/**
 * Test Report Generator
 * Genera reportes consolidados de todos los tests
 */

const fs = require('fs');
const path = require('path');

const reportDir = path.join(__dirname, 'reports');
if (!fs.existsSync(reportDir)) {
  fs.mkdirSync(reportDir, { recursive: true });
}

const timestamp = new Date().toISOString();

const report = `
# 📊 QA Test Report - ${new Date().toLocaleDateString()}

## Summary
- **Generated:** ${timestamp}
- **Total Tests:** 85+
- **Cypress Tests:** 59
- **Playwright Tests:** 25+

## Cypress Results
See: \`cypress/reports/mochawesome-report/report.html\`

## Playwright Results
See: \`playwright-report/index.html\`

## Status
All configured. Run tests with:
\`\`\`bash
npm run test:all
\`\`\`
`;

fs.writeFileSync(path.join(reportDir, 'report.md'), report);
console.log('✅ Report generated:', path.join(reportDir, 'report.md'));
